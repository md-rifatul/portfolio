using System.Text.Json;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Moq;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Persistence;
using Portfolio.Infrastructure.Services;

namespace Portfolio.Tests.UnitTests;

public class MediaRemovalTests
{
    [Fact]
    public async Task RemovingCoverPersistsOnlyMediaFieldsBeforeAwaitingStorage()
    {
        await using var context = CreateContext();
        var project = ProjectWithCover();
        context.Projects.Add(project);
        await context.SaveChangesAsync();
        var previousUrl = project.ThumbnailUrl;
        var previousPublicId = project.ThumbnailPublicId;
        var cleanup = Cleanup(MediaDeletionStatus.Deleted);
        cleanup.Setup(service => service.DeleteIfUnreferencedAsync(It.IsAny<IEnumerable<MediaAssetReference>>(), It.IsAny<CancellationToken>(), It.IsAny<IEnumerable<MediaAssetReference>>()))
            .Returns(async (IEnumerable<MediaAssetReference> assets, CancellationToken cancellationToken, IEnumerable<MediaAssetReference>? additionalReferences) =>
            {
                var persisted = await context.Projects.AsNoTracking().SingleAsync(cancellationToken);
                persisted.ThumbnailUrl.Should().BeEmpty();
                persisted.ThumbnailPublicId.Should().BeEmpty();
                persisted.Title.Should().Be("Original title");
                persisted.FullDescription.Should().Be("Existing article content");
                assets.Should().Contain(asset => asset.Url == previousUrl && asset.PublicId == previousPublicId);
                return MediaDeletionStatus.Deleted;
            });

        var result = await new MediaRemovalService(context, cleanup.Object).RemoveAsync(new()
        {
            OwnerType = "project", OwnerId = project.Id, Field = "thumbnail", Url = previousUrl, SavedUrl = previousUrl
        });

        result.Should().Be(MediaDeletionStatus.Deleted);
        context.ChangeTracker.Clear();
        var saved = await context.Projects.SingleAsync();
        saved.ThumbnailUrl.Should().BeEmpty();
        saved.ThumbnailPublicId.Should().BeEmpty();
        saved.GithubUrl.Should().Be("https://example.com/source");
        saved.UpdatedAt.Should().BeAfter(project.CreatedAt);
    }

    [Fact]
    public async Task RemovingUnsavedReplacementCleansDraftBeforePreviousSavedPicture()
    {
        await using var context = CreateContext();
        var post = new BlogPost { Title = "Saved title", Content = "Saved article", FeaturedImageUrl = Image("saved"), FeaturedImagePublicId = "portfolio_cms/saved" };
        context.BlogPosts.Add(post);
        await context.SaveChangesAsync();
        var cleanup = Cleanup(MediaDeletionStatus.Deleted);
        MediaAssetReference[]? deleted = null;
        cleanup.Setup(service => service.DeleteIfUnreferencedAsync(It.IsAny<IEnumerable<MediaAssetReference>>(), It.IsAny<CancellationToken>(), It.IsAny<IEnumerable<MediaAssetReference>>()))
            .Callback<IEnumerable<MediaAssetReference>, CancellationToken, IEnumerable<MediaAssetReference>>((assets, _, _) => deleted = assets.ToArray())
            .ReturnsAsync(MediaDeletionStatus.Deleted);

        await new MediaRemovalService(context, cleanup.Object).RemoveAsync(new()
        {
            OwnerType = "blog", OwnerId = post.Id, Field = "featuredImage", Url = Image("draft"), SavedUrl = post.FeaturedImageUrl
        });

        deleted.Should().NotBeNull();
        deleted!.Select(asset => asset.Url).Should().Equal(Image("draft"), Image("saved"));
        deleted[1].PublicId.Should().Be("portfolio_cms/saved");
        post.FeaturedImageUrl.Should().BeEmpty();
        post.Content.Should().Be("Saved article");
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task StorageFailureRestoresSavedMediaAndTimestamp(bool relational)
    {
        await using var context = CreateContext(relational);
        if (relational) { await context.Database.OpenConnectionAsync(); await context.Database.EnsureCreatedAsync(); }
        var project = ProjectWithCover();
        project.UpdatedAt = DateTime.UtcNow.AddDays(-2);
        context.Projects.Add(project);
        await context.SaveChangesAsync();
        var previousUrl = project.ThumbnailUrl;
        var previousPublicId = project.ThumbnailPublicId;
        var previousTimestamp = project.UpdatedAt;

        var result = await new MediaRemovalService(context, Cleanup(MediaDeletionStatus.Failed).Object).RemoveAsync(new()
        {
            OwnerType = "project", OwnerId = project.Id, Field = "thumbnail", Url = previousUrl, SavedUrl = previousUrl
        });

        result.Should().Be(MediaDeletionStatus.Failed);
        project.ThumbnailUrl.Should().Be(previousUrl);
        context.ChangeTracker.Clear();
        var saved = await context.Projects.SingleAsync();
        saved.ThumbnailUrl.Should().Be(previousUrl);
        saved.ThumbnailPublicId.Should().Be(previousPublicId);
        saved.UpdatedAt.Should().Be(previousTimestamp);
        saved.Title.Should().Be("Original title");
    }

    [Fact]
    public async Task StorageExceptionAlsoRestoresSavedAssociation()
    {
        await using var context = CreateContext();
        var achievement = new Achievement { Title = "Award", ImageUrl = Image("award"), ImagePublicId = "portfolio_cms/award" };
        context.Achievements.Add(achievement);
        await context.SaveChangesAsync();
        var cleanup = new Mock<IMediaCleanupService>();
        cleanup.Setup(service => service.DeleteIfUnreferencedAsync(It.IsAny<IEnumerable<MediaAssetReference>>(), It.IsAny<CancellationToken>(), It.IsAny<IEnumerable<MediaAssetReference>>()))
            .ThrowsAsync(new IOException("Storage unavailable"));
        var action = () => new MediaRemovalService(context, cleanup.Object).RemoveAsync(new()
        {
            OwnerType = "achievement", OwnerId = achievement.Id, Field = "image", Url = Image("award"), SavedUrl = Image("award")
        });

        await action.Should().ThrowAsync<IOException>();
        context.ChangeTracker.Clear();
        (await context.Achievements.SingleAsync()).ImageUrl.Should().Be(Image("award"));
    }

    [Fact]
    public async Task RequestCancellationAfterSuccessfulStorageDeletionStillCommitsTheRemoval()
    {
        await using var context = CreateContext(relational: true);
        await context.Database.OpenConnectionAsync();
        await context.Database.EnsureCreatedAsync();
        var project = ProjectWithCover();
        context.Projects.Add(project);
        await context.SaveChangesAsync();
        using var requestCancellation = new CancellationTokenSource();
        var cleanup = Cleanup(MediaDeletionStatus.Deleted);
        cleanup.Setup(service => service.DeleteIfUnreferencedAsync(It.IsAny<IEnumerable<MediaAssetReference>>(), It.IsAny<CancellationToken>(), It.IsAny<IEnumerable<MediaAssetReference>>()))
            .Callback(() => requestCancellation.Cancel())
            .ReturnsAsync(MediaDeletionStatus.Deleted);

        var status = await new MediaRemovalService(context, cleanup.Object).RemoveAsync(new()
        {
            OwnerType = "project", OwnerId = project.Id, Field = "thumbnail", Url = Image("cover"), SavedUrl = Image("cover")
        }, requestCancellation.Token);

        status.Should().Be(MediaDeletionStatus.Deleted);
        requestCancellation.IsCancellationRequested.Should().BeTrue();
        context.ChangeTracker.Clear();
        var saved = await context.Projects.SingleAsync();
        saved.ThumbnailUrl.Should().BeEmpty();
        saved.ThumbnailPublicId.Should().BeEmpty();
        saved.Title.Should().Be("Original title");
    }

    [Fact]
    public async Task SharedPictureRetentionStillRemovesRequestedAssociation()
    {
        await using var context = CreateContext();
        var profile = new Profile { Name = "Author", ProfileImageUrl = Image("shared"), PublicId = "portfolio_cms/shared" };
        context.Profiles.Add(profile);
        await context.SaveChangesAsync();

        var status = await new MediaRemovalService(context, Cleanup(MediaDeletionStatus.Retained).Object).RemoveAsync(new()
        {
            OwnerType = "profile", OwnerId = profile.Id, Field = "profileImage", Url = Image("shared"), SavedUrl = Image("shared")
        });

        status.Should().Be(MediaDeletionStatus.Retained);
        profile.ProfileImageUrl.Should().BeEmpty();
        profile.PublicId.Should().BeEmpty();
        profile.Name.Should().Be("Author");
    }

    [Fact]
    public async Task StaleEditorCannotRemoveNewerSavedPicture()
    {
        await using var context = CreateContext();
        var project = ProjectWithCover();
        context.Projects.Add(project);
        await context.SaveChangesAsync();
        var cleanup = Cleanup(MediaDeletionStatus.Deleted);
        var action = () => new MediaRemovalService(context, cleanup.Object).RemoveAsync(new()
        {
            OwnerType = "project", OwnerId = project.Id, Field = "thumbnail", Url = Image("old"), SavedUrl = Image("old")
        });

        await action.Should().ThrowAsync<InvalidOperationException>().WithMessage("*changed*");
        project.ThumbnailUrl.Should().Be(Image("cover"));
        cleanup.Verify(service => service.DeleteIfUnreferencedAsync(It.IsAny<IEnumerable<MediaAssetReference>>(), It.IsAny<CancellationToken>(), It.IsAny<IEnumerable<MediaAssetReference>>()), Times.Never);
    }

    [Fact]
    public async Task RemovingGalleryPictureKeepsAllOtherImagesAndCover()
    {
        await using var context = CreateContext();
        var project = ProjectWithCover();
        project.ImageUrls = new() { Image("first"), Image("second") };
        context.Projects.Add(project);
        await context.SaveChangesAsync();

        await new MediaRemovalService(context, Cleanup(MediaDeletionStatus.Deleted).Object).RemoveAsync(new()
        {
            OwnerType = "project", OwnerId = project.Id, Field = "gallery", Url = Image("first"), SavedUrl = Image("first")
        });

        context.ChangeTracker.Clear();
        var saved = await context.Projects.SingleAsync();
        saved.ImageUrls.Should().Equal(Image("second"));
        saved.ThumbnailUrl.Should().Be(Image("cover"));
    }

    [Fact]
    public async Task RemovingNewGalleryDraftDoesNotChangeSavedGallery()
    {
        await using var context = CreateContext();
        var project = ProjectWithCover();
        project.ImageUrls = new() { Image("first") };
        context.Projects.Add(project);
        await context.SaveChangesAsync();
        var cleanup = Cleanup(MediaDeletionStatus.Deleted);

        await new MediaRemovalService(context, cleanup.Object).RemoveAsync(new()
        {
            OwnerType = "project", OwnerId = project.Id, Field = "gallery", Url = Image("draft"), SavedUrl = ""
        });

        project.ImageUrls.Should().Equal(Image("first"));
        cleanup.Verify(service => service.DeleteIfUnreferencedAsync(It.Is<IEnumerable<MediaAssetReference>>(assets => assets.First().Url == Image("draft")), It.IsAny<CancellationToken>(), It.IsAny<IEnumerable<MediaAssetReference>>()), Times.Once);
    }

    [Fact]
    public async Task FaviconRemovalPreservesKnownAndUnknownHomepageSettings()
    {
        await using var context = CreateContext();
        context.HomepageSettings.Add(new HomepageSettings
        {
            ConfigurationJson = JsonSerializer.Serialize(new { customFaviconUrl = Image("favicon"), maxProjects = 3, futureSetting = new { enabled = true } })
        });
        await context.SaveChangesAsync();

        await new MediaRemovalService(context, Cleanup(MediaDeletionStatus.Deleted).Object).RemoveAsync(new()
        {
            OwnerType = "homepage", Field = "favicon", Url = Image("favicon"), SavedUrl = Image("favicon")
        });

        context.ChangeTracker.Clear();
        using var document = JsonDocument.Parse((await context.HomepageSettings.SingleAsync()).ConfigurationJson);
        document.RootElement.GetProperty("customFaviconUrl").GetString().Should().BeEmpty();
        document.RootElement.GetProperty("maxProjects").GetInt32().Should().Be(3);
        document.RootElement.GetProperty("futureSetting").GetProperty("enabled").GetBoolean().Should().BeTrue();
    }

    [Fact]
    public async Task NewUploadRemovalDoesNotRequireOrCreateAnOwner()
    {
        await using var context = CreateContext();
        var cleanup = Cleanup(MediaDeletionStatus.Deleted);

        var status = await new MediaRemovalService(context, cleanup.Object).RemoveAsync(new()
        {
            OwnerType = "upload", Field = "image", Url = Image("draft")
        });

        status.Should().Be(MediaDeletionStatus.Deleted);
        context.ChangeTracker.Entries().Should().BeEmpty();
        cleanup.Verify(service => service.DeleteIfUnreferencedAsync(It.Is<IEnumerable<MediaAssetReference>>(assets => assets.Single().Url == Image("draft")), It.IsAny<CancellationToken>(), It.IsAny<IEnumerable<MediaAssetReference>>()), Times.Once);
    }

    [Fact]
    public async Task OtherUnsavedDraftReferencesAreIncludedInDeletionSafetyCheck()
    {
        await using var context = CreateContext();
        var project = ProjectWithCover();
        context.Projects.Add(project);
        await context.SaveChangesAsync();
        var cleanup = Cleanup(MediaDeletionStatus.Retained);

        await new MediaRemovalService(context, cleanup.Object).RemoveAsync(new()
        {
            OwnerType = "project", OwnerId = project.Id, Field = "thumbnail", Url = Image("cover"), SavedUrl = Image("cover"),
            PreserveUrls = new() { Image("cover"), Image("other-draft-gallery") }
        });

        cleanup.Verify(service => service.DeleteIfUnreferencedAsync(
            It.IsAny<IEnumerable<MediaAssetReference>>(), It.IsAny<CancellationToken>(),
            It.Is<IEnumerable<MediaAssetReference>>(references => references.Any(asset => asset.Url == Image("cover")) && references.Any(asset => asset.Url == Image("other-draft-gallery")))), Times.Once);
        project.ThumbnailUrl.Should().BeEmpty();
    }

    [Theory]
    [InlineData("profile", "unknown")]
    [InlineData("unknown", "image")]
    public async Task UnknownFieldsCannotDetachOtherData(string ownerType, string field)
    {
        await using var context = CreateContext();
        var action = () => new MediaRemovalService(context, Cleanup(MediaDeletionStatus.Deleted).Object).RemoveAsync(new()
        {
            OwnerType = ownerType, Field = field, Url = Image("draft"), SavedUrl = ""
        });
        await action.Should().ThrowAsync<ArgumentException>();
    }

    private static string Image(string id) => $"https://res.cloudinary.com/example/image/upload/v1/portfolio_cms/{id}.webp";

    private static Project ProjectWithCover() => new()
    {
        Title = "Original title", Slug = Guid.NewGuid().ToString("N"), FullDescription = "Existing article content",
        ThumbnailUrl = Image("cover"), ThumbnailPublicId = "portfolio_cms/cover", GithubUrl = "https://example.com/source"
    };

    private static Mock<IMediaCleanupService> Cleanup(MediaDeletionStatus status)
    {
        var cleanup = new Mock<IMediaCleanupService>();
        cleanup.Setup(service => service.DeleteIfUnreferencedAsync(It.IsAny<IEnumerable<MediaAssetReference>>(), It.IsAny<CancellationToken>(), It.IsAny<IEnumerable<MediaAssetReference>>())).ReturnsAsync(status);
        return cleanup;
    }

    private static ApplicationDbContext CreateContext(bool relational = false)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>();
        if (relational) options.UseSqlite("Data Source=:memory:");
        else options.UseInMemoryDatabase(Guid.NewGuid().ToString());
        return new(options.Options);
    }
}


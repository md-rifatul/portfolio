using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Persistence;
using Portfolio.Infrastructure.Services;

namespace Portfolio.Tests.UnitTests;

public class MediaCleanupTests
{
    [Fact]
    public async Task ProjectUpdateReplacesAndClearsDatabaseContentAndRemovesOnlyUnreferencedMedia()
    {
        await using var context = CreateContext();
        var previousPublicId = Guid.NewGuid().ToString("N");
        var oldThumbnail = $"/uploads/{previousPublicId}.webp";
        var project = new Project
        {
            Title = "Existing title",
            Slug = "existing-title",
            ShortDescription = "Existing summary",
            FullDescription = "Existing details",
            ThumbnailUrl = oldThumbnail,
            ThumbnailPublicId = previousPublicId + ".webp",
            ImageUrls = new List<string> { oldThumbnail }
        };
        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var storage = CreateStorage();
        var cleanup = CreateCleanup(context, storage.Object);
        var service = new ProjectService(context, cleanup);
        var result = await service.UpdateProjectAsync(project.Id, new UpdateProjectRequest
        {
            Title = "",
            Slug = "",
            ShortDescription = "",
            FullDescription = "",
            ThumbnailUrl = "",
            ThumbnailPublicId = "",
            GithubUrl = "",
            LiveUrl = "",
            ImageUrls = new(),
            Technologies = new()
        });

        result.Should().NotBeNull();
        result!.Title.Should().BeEmpty();
        result.Slug.Should().BeEmpty();
        result.ShortDescription.Should().BeEmpty();
        result.FullDescription.Should().BeEmpty();
        result.ThumbnailUrl.Should().BeEmpty();
        result.ImageUrls.Should().BeEmpty();

        storage.Verify(value => value.DeleteImageAsync(previousPublicId + ".webp"), Times.Once);
        (await context.Projects.SingleAsync()).Title.Should().BeEmpty();
    }

    [Fact]
    public async Task CleanupKeepsMediaStillReferencedByAnotherItemOrInlineContent()
    {
        await using var context = CreateContext();
        var imageName = Guid.NewGuid().ToString("N") + ".webp";
        var imageUrl = "/uploads/" + imageName;
        var pdfName = "CV_" + Guid.NewGuid().ToString("N") + ".pdf";
        var pdfUrl = "/uploads/resumes/" + pdfName;
        context.Projects.Add(new Project { Title = "Keeps screenshot", Slug = "keeps-screenshot", ImageUrls = new() { imageUrl } });
        context.BlogPosts.Add(new BlogPost { Title = "Keeps résumé link", Slug = "keeps-resume", Content = $"Résumé: {pdfUrl}" });
        await context.SaveChangesAsync();

        var storage = CreateStorage();
        var cleanup = CreateCleanup(context, storage.Object);
        await cleanup.DeleteUnreferencedAsync(new[]
        {
            new MediaAssetReference(imageUrl),
            new MediaAssetReference(pdfUrl),
            new MediaAssetReference("https://example.org/user-owned-image.png")
        });

        storage.Verify(value => value.DeleteImageAsync(It.IsAny<string>()), Times.Never);

        context.Projects.Single().ImageUrls = new();
        await context.SaveChangesAsync();

        await cleanup.DeleteUnreferencedAsync(new[] { new MediaAssetReference(imageUrl), new MediaAssetReference(pdfUrl) });

        storage.Verify(value => value.DeleteImageAsync(imageName), Times.Once);
        storage.Verify(value => value.DeleteImageAsync("resumes/" + pdfName), Times.Never);

        context.BlogPosts.Single().Content = "Résumé removed";
        await context.SaveChangesAsync();
        await cleanup.DeleteUnreferencedAsync(new[] { new MediaAssetReference(pdfUrl) });
        storage.Verify(value => value.DeleteImageAsync("resumes/" + pdfName), Times.Once);
    }

    [Fact]
    public async Task CloudinaryUploadsResolveToTheirStoragePublicId()
    {
        await using var context = CreateContext();
        var imageId = Guid.NewGuid().ToString("N");
        var imageUrl = $"https://res.cloudinary.com/example/image/upload/v1730000000/portfolio_cms/{imageId}.webp";
        var storage = CreateStorage();
        var cleanup = CreateCleanup(context, storage.Object);

        await cleanup.DeleteUnreferencedAsync(new[]
        {
            new MediaAssetReference(imageUrl),
            new MediaAssetReference($"https://foreign.res.cloudinary.com/example/image/upload/portfolio_cms/{Guid.NewGuid():N}.webp"),
            new MediaAssetReference("//localhost/uploads/" + Guid.NewGuid().ToString("N") + ".webp")
        });

        storage.Verify(value => value.DeleteImageAsync("portfolio_cms/" + imageId), Times.Once);
    }

    [Fact]
    public async Task LegacyCloudinaryIdsAndTransformedNestedImagesAreDeletedOnce()
    {
        await using var context = CreateContext();
        var storage = CreateStorage();
        var cleanup = CreateCleanup(context, storage.Object);
        var status = await cleanup.DeleteIfUnreferencedAsync(new[]
        {
            new MediaAssetReference("https://res.cloudinary.com/example/image/upload/v123/portfolio_cms/legacy_random_ID-32.png"),
            new MediaAssetReference("https://res.cloudinary.com/example/image/upload/c_fill,w_400/v456/portfolio_cms/legacy_random_ID-32.webp"),
            new MediaAssetReference("https://res.cloudinary.com/example/image/upload/f_auto/portfolio_cms/gallery/second_photo.jpg")
        });

        status.Should().Be(MediaDeletionStatus.Deleted);
        storage.Verify(value => value.DeleteImageAsync("portfolio_cms/legacy_random_ID-32"), Times.Once);
        storage.Verify(value => value.DeleteImageAsync("portfolio_cms/gallery/second_photo"), Times.Once);
    }

    [Fact]
    public async Task SharedTransformedImageIsRetainedUntilItsLastReferenceIsRemoved()
    {
        await using var context = CreateContext();
        var url = "https://res.cloudinary.com/example/image/upload/v123/portfolio_cms/shared_photo.webp";
        context.Projects.Add(new Project { Title = "Shared image", Slug = "shared", ThumbnailUrl = url.Replace("/v123/", "/c_scale,w_600/v123/") });
        await context.SaveChangesAsync();
        var storage = CreateStorage();
        var cleanup = CreateCleanup(context, storage.Object);

        (await cleanup.DeleteIfUnreferencedAsync(new[] { new MediaAssetReference(url) })).Should().Be(MediaDeletionStatus.Retained);
        storage.Verify(value => value.DeleteImageAsync(It.IsAny<string>()), Times.Never);

        context.Projects.Single().ThumbnailUrl = "";
        context.BlogPosts.Add(new BlogPost { Title = "Inline image", Slug = "inline", Content = $"![Diagram]({url.Replace(".webp", ".png")})" });
        await context.SaveChangesAsync();
        (await cleanup.DeleteIfUnreferencedAsync(new[] { new MediaAssetReference(url) })).Should().Be(MediaDeletionStatus.Retained);
        storage.Verify(value => value.DeleteImageAsync(It.IsAny<string>()), Times.Never);
    }

    [Fact]
    public async Task CleanupReportsStorageFailureAndNeverDeletesExternalCloudsOrOtherFolders()
    {
        await using var context = CreateContext();
        var storage = CreateStorage();
        storage.Setup(value => value.DeleteImageAsync("portfolio_cms/owned_photo")).ReturnsAsync(false);
        var cleanup = CreateCleanup(context, storage.Object);

        (await cleanup.DeleteIfUnreferencedAsync(new[]
        {
            new MediaAssetReference("https://res.cloudinary.com/other/image/upload/portfolio_cms/foreign.webp"),
            new MediaAssetReference("https://res.cloudinary.com/example/image/upload/other_folder/foreign.webp"),
            new MediaAssetReference("https://external.test/photo.webp")
        })).Should().Be(MediaDeletionStatus.External);
        storage.Verify(value => value.DeleteImageAsync(It.IsAny<string>()), Times.Never);

        (await cleanup.DeleteIfUnreferencedAsync(new[]
        {
            new MediaAssetReference("https://res.cloudinary.com/example/image/upload/portfolio_cms/owned_photo.webp")
        })).Should().Be(MediaDeletionStatus.Failed);
    }

    [Fact]
    public async Task DraftReferencesProtectTheSameAssetAcrossCloudinaryFormats()
    {
        await using var context = CreateContext();
        var storage = CreateStorage();
        var cleanup = CreateCleanup(context, storage.Object);
        var status = await cleanup.DeleteIfUnreferencedAsync(
            new[] { new MediaAssetReference("https://res.cloudinary.com/example/image/upload/portfolio_cms/draft_shared.webp") },
            default,
            new[] { new MediaAssetReference("https://res.cloudinary.com/example/image/upload/c_fill,w_400/portfolio_cms/draft_shared.png") });

        status.Should().Be(MediaDeletionStatus.Retained);
        storage.Verify(value => value.DeleteImageAsync(It.IsAny<string>()), Times.Never);
    }

    [Fact]
    public async Task FailureDeletingDraftReplacementStopsBeforeDeletingSavedImage()
    {
        await using var context = CreateContext();
        var storage = CreateStorage();
        storage.Setup(value => value.DeleteImageAsync("portfolio_cms/draft")).ReturnsAsync(false);
        var cleanup = CreateCleanup(context, storage.Object);
        var status = await cleanup.DeleteIfUnreferencedAsync(new[]
        {
            new MediaAssetReference("https://res.cloudinary.com/example/image/upload/portfolio_cms/draft.webp"),
            new MediaAssetReference("https://res.cloudinary.com/example/image/upload/portfolio_cms/saved.webp")
        });

        status.Should().Be(MediaDeletionStatus.Failed);
        storage.Verify(value => value.DeleteImageAsync("portfolio_cms/saved"), Times.Never);
    }

    [Theory]
    [InlineData("png")]
    [InlineData("jpg")]
    [InlineData("pdf")]
    public async Task LegacyLocalUploadsAreResolvedToTheirStoredFileName(string extension)
    {
        await using var context = CreateContext();
        var storage = CreateStorage();
        var cleanup = CreateCleanup(context, storage.Object);
        var fileName = $"{Guid.NewGuid():N}.{extension}";

        (await cleanup.DeleteIfUnreferencedAsync(new[] { new MediaAssetReference("/uploads/" + fileName) }))
            .Should().Be(MediaDeletionStatus.Deleted);
        storage.Verify(value => value.DeleteImageAsync(fileName), Times.Once);
    }

    [Fact]
    public async Task DeletedProjectsRemoveOnlyTechnologiesNoLongerUsedByAnyProject()
    {
        await using var context = CreateContext();
        var technology = new Technology { Name = "C#" };
        var first = new Project { Title = "First", Slug = "first" };
        var second = new Project { Title = "Second", Slug = "second" };
        first.ProjectTechnologies.Add(new ProjectTechnology { Project = first, Technology = technology });
        second.ProjectTechnologies.Add(new ProjectTechnology { Project = second, Technology = technology });
        context.Projects.AddRange(first, second);
        await context.SaveChangesAsync();

        var service = new ProjectService(context, Mock.Of<IMediaCleanupService>());
        (await service.DeleteProjectAsync(first.Id)).Should().BeTrue();
        (await context.Technologies.CountAsync()).Should().Be(1);

        (await service.DeleteProjectAsync(second.Id)).Should().BeTrue();
        (await context.Projects.CountAsync()).Should().Be(0);
        (await context.ProjectTechnologies.CountAsync()).Should().Be(0);
        (await context.Technologies.CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task DeletedBlogPostsRemoveOnlyTagsAndCategoriesNoLongerInUse()
    {
        await using var context = CreateContext();
        var category = new Category { Name = "Engineering", Slug = "engineering" };
        var tag = new Tag { Name = "Dotnet", Slug = "dotnet" };
        var first = new BlogPost { Title = "First", Slug = "first", Category = category };
        var second = new BlogPost { Title = "Second", Slug = "second", Category = category };
        first.BlogPostTags.Add(new BlogPostTag { BlogPost = first, Tag = tag });
        second.BlogPostTags.Add(new BlogPostTag { BlogPost = second, Tag = tag });
        context.BlogPosts.AddRange(first, second);
        await context.SaveChangesAsync();

        var service = new BlogService(context, Mock.Of<IMediaCleanupService>());
        (await service.DeletePostAsync(first.Id)).Should().BeTrue();
        (await context.Tags.CountAsync()).Should().Be(1);
        (await context.Categories.CountAsync()).Should().Be(1);

        (await service.DeletePostAsync(second.Id)).Should().BeTrue();
        (await context.BlogPosts.CountAsync()).Should().Be(0);
        (await context.BlogPostTags.CountAsync()).Should().Be(0);
        (await context.Tags.CountAsync()).Should().Be(0);
        (await context.Categories.CountAsync()).Should().Be(0);
    }

    private static ApplicationDbContext CreateContext()
        => new(new DbContextOptionsBuilder<ApplicationDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    private static Mock<ICloudinaryService> CreateStorage()
    {
        var storage = new Mock<ICloudinaryService>();
        storage.Setup(value => value.DeleteImageAsync(It.IsAny<string>())).ReturnsAsync(true);
        return storage;
    }

    private static MediaCleanupService CreateCleanup(ApplicationDbContext context, ICloudinaryService storage)
        => new(
            context,
            storage,
            new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?> { ["Cloudinary:CloudName"] = "example" }).Build(),
            NullLogger<MediaCleanupService>.Instance);
}

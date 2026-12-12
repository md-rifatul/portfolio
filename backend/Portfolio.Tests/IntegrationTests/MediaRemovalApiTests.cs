using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using FluentAssertions;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using Moq;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Identity;
using Portfolio.Infrastructure.Persistence;

namespace Portfolio.Tests.IntegrationTests;

public sealed class MediaRemovalApiTests
{
    private const string ImageId = "portfolio_cms/legacy_image-id";
    private const string ImageUrl = "https://res.cloudinary.com/media-test-cloud/image/upload/v1710000000/portfolio_cms/legacy_image-id.webp";

    [Fact]
    public async Task OnlyAnAuthenticatedAdminCanRemoveMedia()
    {
        using var factory = new IsolatedApiFactory();
        using var visitor = factory.CreateClient();
        var request = new RemoveMediaRequest { OwnerType = "upload", Url = ImageUrl };

        (await visitor.PostAsJsonAsync("/api/upload/remove", request)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        using var member = await CreateSignedInClient(factory, adminRole: false);
        (await member.PostAsJsonAsync("/api/upload/remove", request)).StatusCode.Should().Be(HttpStatusCode.Forbidden);

        factory.Storage.Verify(storage => storage.DeleteImageAsync(It.IsAny<string>()), Times.Never);
    }

    [Fact]
    public async Task AdminRemovalClearsOnlyThePictureAndWaitsForCloudStorageBeforeResponding()
    {
        using var factory = new IsolatedApiFactory();
        using var admin = await CreateSignedInClient(factory, adminRole: true);
        var project = await SeedProject(factory);
        var deletionStarted = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var deletionFinished = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        factory.Storage.Setup(storage => storage.DeleteImageAsync(ImageId)).Returns(async () =>
        {
            deletionStarted.TrySetResult();
            return await deletionFinished.Task;
        });

        var pendingResponse = admin.PostAsJsonAsync("/api/upload/remove", PictureRequest(project));
        await deletionStarted.Task.WaitAsync(TimeSpan.FromSeconds(10));
        pendingResponse.IsCompleted.Should().BeFalse("the API must await cloud deletion rather than start a background task");
        deletionFinished.SetResult(true);
        using var response = await pendingResponse;

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var payload = await response.Content.ReadFromJsonAsync<RemovalResponse>();
        payload!.Success.Should().BeTrue();
        payload.StorageStatus.Should().Be("deleted");
        var saved = await ReadProject(factory, project.Id);
        saved.ThumbnailUrl.Should().BeEmpty();
        saved.ThumbnailPublicId.Should().BeEmpty();
        AssertUnrelatedContent(saved, project);
        factory.Storage.Verify(storage => storage.DeleteImageAsync(ImageId), Times.Once);
    }

    [Fact]
    public async Task StorageFailureReturns503AndRestoresThePersistedPicture()
    {
        using var factory = new IsolatedApiFactory();
        using var admin = await CreateSignedInClient(factory, adminRole: true);
        var project = await SeedProject(factory);
        factory.Storage.Setup(storage => storage.DeleteImageAsync(ImageId)).ReturnsAsync(false);

        using var response = await admin.PostAsJsonAsync("/api/upload/remove", PictureRequest(project));

        response.StatusCode.Should().Be(HttpStatusCode.ServiceUnavailable);
        var saved = await ReadProject(factory, project.Id);
        saved.ThumbnailUrl.Should().Be(ImageUrl);
        saved.ThumbnailPublicId.Should().Be(ImageId);
        saved.UpdatedAt.Should().Be(project.UpdatedAt);
        AssertUnrelatedContent(saved, project);
        factory.Storage.Verify(storage => storage.DeleteImageAsync(ImageId), Times.Once);
    }

    [Fact]
    public async Task AStaleEditorCannotDeleteTheNewPersistedPicture()
    {
        using var factory = new IsolatedApiFactory();
        using var admin = await CreateSignedInClient(factory, adminRole: true);
        var project = await SeedProject(factory);
        var stale = PictureRequest(project);
        stale.SavedUrl = "https://res.cloudinary.com/media-test-cloud/image/upload/portfolio_cms/previous.webp";

        using var response = await admin.PostAsJsonAsync("/api/upload/remove", stale);

        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
        var saved = await ReadProject(factory, project.Id);
        saved.ThumbnailUrl.Should().Be(ImageUrl);
        saved.ThumbnailPublicId.Should().Be(ImageId);
        AssertUnrelatedContent(saved, project);
        factory.Storage.Verify(storage => storage.DeleteImageAsync(It.IsAny<string>()), Times.Never);
    }

    [Fact]
    public async Task RemovingOneAssociationKeepsAnImageStillUsedByAnotherItem()
    {
        using var factory = new IsolatedApiFactory();
        using var admin = await CreateSignedInClient(factory, adminRole: true);
        var project = await SeedProject(factory);
        using (var scope = factory.Services.CreateScope())
        {
            var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            context.BlogPosts.Add(new BlogPost { Title = "Shared cover", Slug = "shared-cover", FeaturedImageUrl = ImageUrl, FeaturedImagePublicId = ImageId });
            await context.SaveChangesAsync();
        }

        using var response = await admin.PostAsJsonAsync("/api/upload/remove", PictureRequest(project));

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        (await response.Content.ReadFromJsonAsync<RemovalResponse>())!.StorageStatus.Should().Be("retained");
        (await ReadProject(factory, project.Id)).ThumbnailUrl.Should().BeEmpty();
        using var checkScope = factory.Services.CreateScope();
        (await checkScope.ServiceProvider.GetRequiredService<ApplicationDbContext>().BlogPosts.SingleAsync()).FeaturedImageUrl.Should().Be(ImageUrl);
        factory.Storage.Verify(storage => storage.DeleteImageAsync(It.IsAny<string>()), Times.Never);
    }

    private static RemoveMediaRequest PictureRequest(Project project) => new()
    {
        OwnerType = "project", OwnerId = project.Id, Field = "thumbnail", Url = ImageUrl, SavedUrl = ImageUrl
    };

    private static async Task<Project> SeedProject(IsolatedApiFactory factory)
    {
        var project = new Project
        {
            Title = "Persisted title", Slug = "persisted-project", ShortDescription = "Saved summary",
            FullDescription = "Saved article body", ThumbnailUrl = ImageUrl, ThumbnailPublicId = ImageId,
            GithubUrl = "https://example.invalid/source", LiveUrl = "https://example.invalid/live",
            IsFeatured = true, IsPublished = false, DisplayOrder = 7,
            ImageUrls = new() { "https://example.invalid/unrelated-gallery.png" }
        };
        using var scope = factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        context.Projects.Add(project);
        await context.SaveChangesAsync();
        return project;
    }

    private static async Task<Project> ReadProject(IsolatedApiFactory factory, Guid id)
    {
        using var scope = factory.Services.CreateScope();
        return await scope.ServiceProvider.GetRequiredService<ApplicationDbContext>().Projects.AsNoTracking().SingleAsync(project => project.Id == id);
    }

    private static void AssertUnrelatedContent(Project saved, Project original)
    {
        saved.Title.Should().Be(original.Title);
        saved.Slug.Should().Be(original.Slug);
        saved.ShortDescription.Should().Be(original.ShortDescription);
        saved.FullDescription.Should().Be(original.FullDescription);
        saved.GithubUrl.Should().Be(original.GithubUrl);
        saved.LiveUrl.Should().Be(original.LiveUrl);
        saved.IsFeatured.Should().Be(original.IsFeatured);
        saved.IsPublished.Should().Be(original.IsPublished);
        saved.DisplayOrder.Should().Be(original.DisplayOrder);
        saved.ImageUrls.Should().Equal(original.ImageUrls);
    }

    private static async Task<HttpClient> CreateSignedInClient(IsolatedApiFactory factory, bool adminRole)
    {
        var client = factory.CreateClient();
        var email = $"media-{Guid.NewGuid():N}@example.invalid";
        const string password = "Local-test-Password123!";
        using (var scope = factory.Services.CreateScope())
        {
            var users = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var user = new ApplicationUser { UserName = email, Email = email, EmailConfirmed = true, FullName = "Media test" };
            (await users.CreateAsync(user, password)).Succeeded.Should().BeTrue();
            if (adminRole) (await users.AddToRoleAsync(user, "Admin")).Succeeded.Should().BeTrue();
        }
        using var login = await client.PostAsJsonAsync("/api/auth/login", new { email, password });
        login.StatusCode.Should().Be(HttpStatusCode.OK);
        var authentication = await login.Content.ReadFromJsonAsync<AuthResponse>();
        authentication!.Success.Should().BeTrue();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", authentication.Token);
        return client;
    }

    private sealed record RemovalResponse(bool Success, string StorageStatus);

    /// <summary>Uses only an isolated in-memory database and mocked storage, never configured services.</summary>
    private sealed class IsolatedApiFactory : WebApplicationFactory<Program>
    {
        private const string JwtSecret = "MediaRemovalTests-LocalOnly-SecretKey-123456789012";
        private readonly string _databaseName = $"media-removal-api-{Guid.NewGuid()}";
        public Mock<ICloudinaryService> Storage { get; } = new(MockBehavior.Strict);

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Testing");
            builder.ConfigureLogging(logging => logging.ClearProviders());
            builder.ConfigureAppConfiguration((_, configuration) => configuration.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:SecretKey"] = JwtSecret, ["Jwt:Issuer"] = "MediaRemovalTests", ["Jwt:Audience"] = "MediaRemovalTests",
                ["Cloudinary:CloudName"] = "media-test-cloud"
            }));
            builder.ConfigureServices(services =>
            {
                services.RemoveAll<ApplicationDbContext>();
                services.RemoveAll<DbContextOptions<ApplicationDbContext>>();
                services.RemoveAll<IDbContextOptionsConfiguration<ApplicationDbContext>>();
                services.AddDbContext<ApplicationDbContext>(options => options.UseInMemoryDatabase(_databaseName));
                services.RemoveAll<ICloudinaryService>();
                services.AddSingleton(Storage.Object);
                services.PostConfigure<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme, options =>
                {
                    options.TokenValidationParameters.ValidIssuer = "MediaRemovalTests";
                    options.TokenValidationParameters.ValidAudience = "MediaRemovalTests";
                    options.TokenValidationParameters.IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(JwtSecret));
                });
            });
        }
    }
}

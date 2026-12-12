using System.Data.Common;
using FluentAssertions;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Moq;
using Portfolio.Application.Interfaces;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Persistence;
using Portfolio.Infrastructure.Services;

namespace Portfolio.Tests.UnitTests;

public sealed class PublicSummaryTests
{
    [Fact]
    public async Task ProjectCardsPreserveMetadataAndFeaturedFilteringWithoutReadingDescriptionBlobs()
    {
        await using var database = await TestDatabase.CreateAsync();
        var context = database.Context;
        var published = new Project
        {
            Title = "Published project", Slug = "published", ShortDescription = "Card summary", FullDescription = new string('x', 24000),
            ThumbnailUrl = "/cover.webp", ThumbnailPublicId = "cover-id", GithubUrl = "https://example.invalid/code", LiveUrl = "https://example.invalid/live",
            IsFeatured = true, IsPublished = true, DisplayOrder = 3, ImageUrls = new() { "/gallery.webp" }
        };
        published.ProjectTechnologies.Add(new ProjectTechnology { Project = published, Technology = new Technology { Name = "C#" } });
        var draft = new Project { Title = "Draft", Slug = "draft", FullDescription = "Private draft body", IsPublished = false, IsFeatured = true };
        var ordinary = new Project { Title = "Other published", Slug = "other", FullDescription = "Other body", IsPublished = true, IsFeatured = false };
        context.Projects.AddRange(published, draft, ordinary);
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();
        var service = new ProjectService(context, Mock.Of<IMediaCleanupService>());

        database.Commands.Clear();
        var summaries = await service.GetAllProjectsAsync(summary: true);
        var summarySql = database.Commands.ToArray();

        summaries.Should().HaveCount(2).And.NotContain(project => project.Id == draft.Id);
        summaries.Should().OnlyContain(project => project.FullDescription == "");
        summarySql.Should().NotBeEmpty().And.OnlyContain(sql => !sql.Contains("FullDescription", StringComparison.Ordinal));
        context.ChangeTracker.Entries().Should().BeEmpty();
        var summary = summaries.Single(project => project.Id == published.Id);
        var full = (await service.GetAllProjectsAsync(includeDrafts: true)).Single(project => project.Id == published.Id);
        summary.Should().BeEquivalentTo(full, options => options.Excluding(project => project.FullDescription));
        full.FullDescription.Should().Be(published.FullDescription);
        (await service.GetAllProjectsAsync(includeDrafts: true)).Should().Contain(project => project.Id == draft.Id && project.FullDescription == draft.FullDescription);
        (await service.GetProjectBySlugAsync(published.Slug))!.FullDescription.Should().Be(published.FullDescription);
        (await service.GetAllProjectsAsync(featuredOnly: true, summary: true)).Select(project => project.Id).Should().Equal(published.Id);
    }

    [Fact]
    public async Task BlogCardsPreserveCategoryTagsAndImagesWithoutReadingArticleBodies()
    {
        await using var database = await TestDatabase.CreateAsync();
        var context = database.Context;
        var category = new Category { Name = "Architecture", Slug = "architecture" };
        var published = new BlogPost
        {
            Title = "Published article", Slug = "published", Excerpt = "Card excerpt", Content = new string('y', 24000),
            FeaturedImageUrl = "/cover.webp", FeaturedImagePublicId = "cover-id", IsPublished = true, PublishedAt = DateTime.UtcNow,
            Category = category, ImageUrls = new() { "/gallery.webp" }
        };
        published.BlogPostTags.Add(new BlogPostTag { BlogPost = published, Tag = new Tag { Name = ".NET", Slug = "dotnet" } });
        var draft = new BlogPost { Title = "Draft article", Slug = "draft", Content = "Private draft body", IsPublished = false, Category = category };
        context.BlogPosts.AddRange(published, draft);
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();
        var service = new BlogService(context, Mock.Of<IMediaCleanupService>());

        database.Commands.Clear();
        var summaries = await service.GetAllPostsAsync(summary: true);
        var summarySql = database.Commands.ToArray();

        summaries.Should().ContainSingle();
        var summary = summaries.Single();
        summary.Id.Should().Be(published.Id);
        summary.Content.Should().BeEmpty();
        summarySql.Should().NotBeEmpty().And.OnlyContain(sql => !sql.Contains("Content", StringComparison.Ordinal));
        context.ChangeTracker.Entries().Should().BeEmpty();
        var full = (await service.GetAllPostsAsync(includeDrafts: true)).Single(post => post.Id == published.Id);
        summary.Should().BeEquivalentTo(full, options => options.Excluding(post => post.Content));
        full.Content.Should().Be(published.Content);
        (await service.GetAllPostsAsync(includeDrafts: true)).Should().Contain(post => post.Id == draft.Id && post.Content == draft.Content);
        (await service.GetPostBySlugAsync(published.Slug))!.Content.Should().Be(published.Content);
    }

    [Fact]
    public async Task CategoryCountsIncludeOnlyPublishedPostsAndDoNotLoadTheirBodies()
    {
        await using var database = await TestDatabase.CreateAsync();
        var context = database.Context;
        var category = new Category { Name = "Engineering", Slug = "engineering" };
        context.Categories.AddRange(category, new Category { Name = "Empty", Slug = "empty" });
        context.BlogPosts.AddRange(
            new BlogPost { Title = "Published", Slug = "published", IsPublished = true, Content = new string('x', 50000), Category = category },
            new BlogPost { Title = "Draft", Slug = "draft", IsPublished = false, Content = new string('y', 50000), Category = category });
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();
        database.Commands.Clear();

        var categories = await new BlogService(context, Mock.Of<IMediaCleanupService>()).GetCategoriesAsync();

        categories.Single(item => item.Slug == "engineering").PostCount.Should().Be(1);
        categories.Single(item => item.Slug == "empty").PostCount.Should().Be(0);
        database.Commands.Should().ContainSingle();
        database.Commands.Single().Should().Contain("COUNT(*)").And.NotContain("Content");
        context.ChangeTracker.Entries().Should().BeEmpty();
    }

    private sealed class CommandCapture : DbCommandInterceptor
    {
        public List<string> Commands { get; } = new();
        public override ValueTask<InterceptionResult<DbDataReader>> ReaderExecutingAsync(DbCommand command, CommandEventData eventData, InterceptionResult<DbDataReader> result, CancellationToken cancellationToken = default)
        {
            Commands.Add(command.CommandText);
            return ValueTask.FromResult(result);
        }
    }

    private sealed class TestDatabase(SqliteConnection connection, ApplicationDbContext context, CommandCapture capture) : IAsyncDisposable
    {
        public ApplicationDbContext Context { get; } = context;
        public List<string> Commands => capture.Commands;
        public static async Task<TestDatabase> CreateAsync()
        {
            var connection = new SqliteConnection("Data Source=:memory:");
            await connection.OpenAsync();
            var capture = new CommandCapture();
            var context = new ApplicationDbContext(new DbContextOptionsBuilder<ApplicationDbContext>().UseSqlite(connection).AddInterceptors(capture).Options);
            await context.Database.EnsureCreatedAsync();
            return new(connection, context, capture);
        }
        public async ValueTask DisposeAsync()
        {
            await Context.DisposeAsync();
            await connection.DisposeAsync();
        }
    }
}

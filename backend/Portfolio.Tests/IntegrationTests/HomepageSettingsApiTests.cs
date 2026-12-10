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
using Portfolio.Application.DTOs;
using Portfolio.Infrastructure.Identity;
using Portfolio.Infrastructure.Persistence;

namespace Portfolio.Tests.IntegrationTests
{
    public class HomepageSettingsApiTests
    {
        [Fact]
        public async Task AnonymousVisitorGetsDefaultsButCannotChangeSettings()
        {
            using var factory = new IsolatedApiFactory();
            using var visitor = factory.CreateClient();

            var response = await visitor.GetAsync("/api/settings/homepage");
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            var settings = await response.Content.ReadFromJsonAsync<HomepageConfigDto>();
            settings!.MaxProjects.Should().Be(4);
            settings.MaxSkillCategories.Should().Be(6);
            settings.ShowProjects.Should().BeTrue();

            var unauthorized = await visitor.PutAsJsonAsync("/api/settings/homepage", new HomepageConfigDto { ShowProjects = false });
            unauthorized.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
            (await visitor.GetFromJsonAsync<HomepageConfigDto>("/api/settings/homepage"))!.ShowProjects.Should().BeTrue();
        }

        [Fact]
        public async Task SignedInAdminCanSaveSettingsThatEveryVisitorReads()
        {
            using var factory = new IsolatedApiFactory();
            using var admin = await CreateSignedInClient(factory, adminRole: true);
            var selectedId = Guid.NewGuid().ToString();
            var selectedExperienceId = Guid.NewGuid().ToString();
            var configuration = new HomepageConfigDto
            {
                ShowBlog = false,
                MaxProjects = 1,
                MaxExperiences = 0,
                HighlightedProjectIds = new() { selectedId },
                HighlightedExperienceIds = new() { selectedExperienceId },
                CustomFaviconUrl = "/uploads/site-icon.webp",
                SectionOrder = new() { "hero", "skills", "projects", "about", "experience", "education", "achievements", "blog", "contact" },
                SectionCopy = new() { ["hero"] = new("Hello", "Building better software.", "One detail at a time.", "A custom hero introduction.") },
                IsAvailableForWork = false,
                AvailabilityText = "Currently focused on an existing project",
                PrimaryCtaLabel = "Selected projects",
                SecondaryCtaLabel = "My résumé"
            };

            var update = await admin.PutAsJsonAsync("/api/settings/homepage", configuration);
            update.StatusCode.Should().Be(HttpStatusCode.OK);

            using var independentVisitor = factory.CreateClient();
            var saved = await independentVisitor.GetFromJsonAsync<HomepageConfigDto>("/api/settings/homepage");
            saved!.ShowBlog.Should().BeFalse();
            saved.MaxProjects.Should().Be(1);
            saved.MaxExperiences.Should().Be(0);
            saved.HighlightedProjectIds.Should().Equal(selectedId);
            saved.HighlightedExperienceIds.Should().Equal(selectedExperienceId);
            saved.CustomFaviconUrl.Should().Be("/uploads/site-icon.webp");
            saved.SectionOrder.Should().Equal(configuration.SectionOrder);
            saved.SectionCopy["hero"].Title.Should().Be("Building better software.");
            saved.SectionCopy["hero"].Description.Should().Be("A custom hero introduction.");
            saved.SectionCopy.Keys.Should().BeEquivalentTo(HomepageConfigDto.SectionIds);
            saved.IsAvailableForWork.Should().BeFalse();
            saved.AvailabilityText.Should().Be("Currently focused on an existing project");
            saved.PrimaryCtaLabel.Should().Be("Selected projects");
            saved.SecondaryCtaLabel.Should().Be("My résumé");

            configuration.MaxProjects = 25;
            var invalid = await admin.PutAsJsonAsync("/api/settings/homepage", configuration);
            invalid.StatusCode.Should().Be(HttpStatusCode.BadRequest);
            (await independentVisitor.GetFromJsonAsync<HomepageConfigDto>("/api/settings/homepage"))!.MaxProjects.Should().Be(1);

            configuration.MaxProjects = 1;
            configuration.SectionOrder = new() { "hero", "hero", "contact" };
            var invalidOrder = await admin.PutAsJsonAsync("/api/settings/homepage", configuration);
            invalidOrder.StatusCode.Should().Be(HttpStatusCode.BadRequest);
            (await independentVisitor.GetFromJsonAsync<HomepageConfigDto>("/api/settings/homepage"))!.SectionOrder.Should().Equal(saved.SectionOrder);
        }

        [Fact]
        public async Task SignedInUserWithoutAdminRoleCannotChangeSettings()
        {
            using var factory = new IsolatedApiFactory();
            using var member = await CreateSignedInClient(factory, adminRole: false);

            var response = await member.PutAsJsonAsync("/api/settings/homepage", new HomepageConfigDto { ShowHero = false });

            response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
            using var visitor = factory.CreateClient();
            (await visitor.GetFromJsonAsync<HomepageConfigDto>("/api/settings/homepage"))!.ShowHero.Should().BeTrue();
        }

        [Fact]
        public async Task DraftContentRemainsPrivateEvenWhenSavedAsAHomepageSelection()
        {
            using var factory = new IsolatedApiFactory();
            using var admin = await CreateSignedInClient(factory, adminRole: true);
            var draftProject = new Portfolio.Domain.Entities.Project { Title = "Unpublished project", Slug = "draft-project", IsPublished = false };
            var publishedProject = new Portfolio.Domain.Entities.Project { Title = "Published project", Slug = "published-project", IsPublished = true };
            var draftPost = new Portfolio.Domain.Entities.BlogPost { Title = "Unpublished post", Slug = "draft-post", IsPublished = false };
            var publishedPost = new Portfolio.Domain.Entities.BlogPost { Title = "Published post", Slug = "published-post", IsPublished = true };
            using (var scope = factory.Services.CreateScope())
            {
                var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                context.Projects.AddRange(draftProject, publishedProject);
                context.BlogPosts.AddRange(draftPost, publishedPost);
                await context.SaveChangesAsync();
            }

            var update = await admin.PutAsJsonAsync("/api/settings/homepage", new HomepageConfigDto
            {
                HighlightedProjectIds = new() { draftProject.Id.ToString() },
                HighlightedBlogIds = new() { draftPost.Id.ToString() }
            });
            update.StatusCode.Should().Be(HttpStatusCode.OK);

            using var visitor = factory.CreateClient();
            (await visitor.GetAsync("/api/projects/draft-project")).StatusCode.Should().Be(HttpStatusCode.NotFound);
            (await visitor.GetAsync("/api/blog/draft-post")).StatusCode.Should().Be(HttpStatusCode.NotFound);
            (await visitor.GetAsync("/api/projects/published-project")).StatusCode.Should().Be(HttpStatusCode.OK);
            (await visitor.GetAsync("/api/blog/published-post")).StatusCode.Should().Be(HttpStatusCode.OK);
            (await visitor.GetFromJsonAsync<List<ProjectDto>>("/api/projects"))!.Should().NotContain(project => project.Id == draftProject.Id);
            (await visitor.GetFromJsonAsync<List<BlogPostDto>>("/api/blog"))!.Should().NotContain(post => post.Id == draftPost.Id);
            // Editors retain access to their drafts through the authenticated collection routes.
            (await admin.GetFromJsonAsync<List<ProjectDto>>("/api/projects/admin"))!.Should().Contain(project => project.Id == draftProject.Id);
            (await admin.GetFromJsonAsync<List<BlogPostDto>>("/api/blog/admin"))!.Should().Contain(post => post.Id == draftPost.Id);
        }

        private static async Task<HttpClient> CreateSignedInClient(IsolatedApiFactory factory, bool adminRole)
        {
            var client = factory.CreateClient();
            var email = $"settings-{Guid.NewGuid():N}@example.invalid";
            const string password = "Local-test-Password123!";
            using (var scope = factory.Services.CreateScope())
            {
                var users = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
                var user = new ApplicationUser { UserName = email, Email = email, EmailConfirmed = true, FullName = "Settings test" };
                (await users.CreateAsync(user, password)).Succeeded.Should().BeTrue();
                if (adminRole) (await users.AddToRoleAsync(user, "Admin")).Succeeded.Should().BeTrue();
            }

            var login = await client.PostAsJsonAsync("/api/auth/login", new { email, password });
            login.StatusCode.Should().Be(HttpStatusCode.OK);
            var authentication = await login.Content.ReadFromJsonAsync<AuthResponse>();
            authentication!.Success.Should().BeTrue();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", authentication.Token);
            return client;
        }

        /// <summary>Never uses the application's configured PostgreSQL connection or migrations.</summary>
        private sealed class IsolatedApiFactory : WebApplicationFactory<Program>
        {
            private readonly string _databaseName = $"settings-api-{Guid.NewGuid()}";

            protected override void ConfigureWebHost(IWebHostBuilder builder)
            {
                builder.UseEnvironment("Testing");
                builder.ConfigureLogging(logging => logging.ClearProviders());
                builder.ConfigureAppConfiguration((_, configuration) => configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Jwt:SecretKey"] = "SettingsIntegrationTests-LocalOnly-SecretKey-1234567890",
                    ["Jwt:Issuer"] = "SettingsIntegrationTests",
                    ["Jwt:Audience"] = "SettingsIntegrationTests"
                }));
                builder.ConfigureServices(services =>
                {
                    services.RemoveAll<ApplicationDbContext>();
                    services.RemoveAll<DbContextOptions<ApplicationDbContext>>();
                    services.RemoveAll<IDbContextOptionsConfiguration<ApplicationDbContext>>();
                    services.AddDbContext<ApplicationDbContext>(options => options.UseInMemoryDatabase(_databaseName));
                    // Minimal-host callbacks run after the production registration has
                    // captured its JWT values. Use the same isolated test key for validation.
                    services.PostConfigure<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme, options =>
                    {
                        options.TokenValidationParameters.ValidIssuer = "SettingsIntegrationTests";
                        options.TokenValidationParameters.ValidAudience = "SettingsIntegrationTests";
                        options.TokenValidationParameters.IssuerSigningKey = new SymmetricSecurityKey(
                            Encoding.UTF8.GetBytes("SettingsIntegrationTests-LocalOnly-SecretKey-1234567890"));
                    });
                });
            }
        }
    }
}

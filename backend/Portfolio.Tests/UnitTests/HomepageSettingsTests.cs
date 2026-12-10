using FluentAssertions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Migrations.Operations;
using Portfolio.API.Controllers;
using Portfolio.Application.DTOs;
using Portfolio.Application.Validators;
using Portfolio.Infrastructure.Persistence;
using Portfolio.Infrastructure.Migrations;
using Portfolio.Infrastructure.Services;

namespace Portfolio.Tests.UnitTests
{
    public class HomepageSettingsTests
    {
        private static ApplicationDbContext CreateContext(string databaseName)
            => new(new DbContextOptionsBuilder<ApplicationDbContext>().UseInMemoryDatabase(databaseName).Options);

        [Fact]
        public async Task NewInstallationReturnsDefaultsWithoutCreatingARow()
        {
            await using var context = CreateContext(Guid.NewGuid().ToString());
            var service = new HomepageSettingsService(context, new HomepageConfigValidator());

            var configuration = await service.GetAsync();

            configuration.ShowProjects.Should().BeTrue();
            configuration.MaxProjects.Should().Be(4);
            configuration.MaxSkillCategories.Should().Be(6);
            configuration.HighlightedProjectIds.Should().BeEmpty();
            configuration.IsAvailableForWork.Should().BeFalse();
            configuration.AvailabilityText.Should().BeEmpty();
            configuration.SectionCopy["hero"].Title.Should().BeEmpty();
            configuration.SectionCopy["hero"].Description.Should().BeEmpty();
            configuration.SectionCopy.Values.Should().OnlyContain(copy => copy.Eyebrow == "" && copy.Accent == "" && copy.Description == "");
            (await context.HomepageSettings.CountAsync()).Should().Be(0);
        }

        [Fact]
        public async Task SavedSelectionAndHiddenSectionsAreSharedAcrossIndependentContexts()
        {
            var databaseName = Guid.NewGuid().ToString();
            var ids = new List<string> { Guid.NewGuid().ToString(), Guid.NewGuid().ToString() };

            await using (var context = CreateContext(databaseName))
            {
                var service = new HomepageSettingsService(context, new HomepageConfigValidator());
                await service.UpdateAsync(new HomepageConfigDto
                {
                    ShowExperience = false,
                    MaxProjects = 2,
                    MaxBlogPosts = 0,
                    HighlightedProjectIds = ids,
                    CustomFaviconUrl = "/uploads/favicon.webp"
                });
            }

            await using var visitorContext = CreateContext(databaseName);
            var visitorService = new HomepageSettingsService(visitorContext, new HomepageConfigValidator());
            var saved = await visitorService.GetAsync();

            saved.ShowExperience.Should().BeFalse();
            saved.MaxProjects.Should().Be(2);
            saved.MaxBlogPosts.Should().Be(0);
            saved.HighlightedProjectIds.Should().Equal(ids);
            saved.CustomFaviconUrl.Should().Be("/uploads/favicon.webp");

            saved.MaxProjects = 1;
            await visitorService.UpdateAsync(saved);
            (await visitorContext.HomepageSettings.CountAsync()).Should().Be(1);
            (await visitorService.GetAsync()).MaxProjects.Should().Be(1);
        }

        [Fact]
        public async Task EditorialSettingsAndSectionOrderRoundTripForAnIndependentVisitor()
        {
            var databaseName = Guid.NewGuid().ToString();
            var configuration = new HomepageConfigDto
            {
                SectionOrder = new() { "hero", "projects", "skills", "about", "experience", "education", "blog", "achievements", "contact" },
                AvailabilityText = "Available from January",
                IsAvailableForWork = false,
                PrimaryCtaLabel = "Discover my work",
                SecondaryCtaLabel = "Read my résumé",
                SectionCopy = new() { ["hero"] = new("Hello there", "Thoughtful systems.\nConsidered details.", "Built for people.", "A custom introduction.") }
            };
            await using (var context = CreateContext(databaseName))
                await new HomepageSettingsService(context, new HomepageConfigValidator()).UpdateAsync(configuration);

            await using var visitorContext = CreateContext(databaseName);
            var saved = await new HomepageSettingsService(visitorContext, new HomepageConfigValidator()).GetAsync();

            saved.SectionOrder.Should().Equal(configuration.SectionOrder);
            saved.AvailabilityText.Should().Be("Available from January");
            saved.IsAvailableForWork.Should().BeFalse();
            saved.PrimaryCtaLabel.Should().Be("Discover my work");
            saved.SecondaryCtaLabel.Should().Be("Read my résumé");
            saved.SectionCopy["hero"].Should().BeEquivalentTo(configuration.SectionCopy["hero"]);
            saved.SectionCopy.Keys.Should().BeEquivalentTo(HomepageConfigDto.SectionIds);
            saved.SectionCopy["projects"].Title.Should().Be("Projects");
        }

        [Fact]
        public async Task ExistingStoredConfigurationReceivesNewDefaultsWithoutLosingContentSelections()
        {
            await using var context = CreateContext(Guid.NewGuid().ToString());
            context.HomepageSettings.Add(new Portfolio.Domain.Entities.HomepageSettings
            {
                ConfigurationJson = "{\"showProjects\":false,\"maxProjects\":2,\"sectionCopy\":{\"hero\":{\"eyebrow\":\"Welcome\",\"title\":\"Existing title\",\"accent\":\"\",\"description\":\"\"}}}"
            });
            await context.SaveChangesAsync();

            var saved = await new HomepageSettingsService(context, new HomepageConfigValidator()).GetAsync();

            saved.ShowProjects.Should().BeFalse();
            saved.MaxProjects.Should().Be(2);
            saved.SectionOrder.Should().Equal(HomepageConfigDto.SectionIds);
            saved.SectionCopy.Keys.Should().BeEquivalentTo(HomepageConfigDto.SectionIds);
            saved.SectionCopy["hero"].Title.Should().Be("Existing title");
            saved.IsAvailableForWork.Should().BeFalse();
        }

        [Fact]
        public async Task InvalidEditorialSettingsDoNotOverwritePublishedConfiguration()
        {
            await using var context = CreateContext(Guid.NewGuid().ToString());
            var service = new HomepageSettingsService(context, new HomepageConfigValidator());
            await service.UpdateAsync(new HomepageConfigDto { PrimaryCtaLabel = "Published label" });
            var configuration = new HomepageConfigDto
            {
                SectionOrder = new() { "hero", "hero", "invalid" },
                AvailabilityText = new string('x', 121),
                PrimaryCtaLabel = "",
                SecondaryCtaLabel = new string('x', 61),
                SectionCopy = new() { ["hero"] = new("", new string('x', 241), "", "") }
            };

            new HomepageConfigValidator().Validate(configuration).Errors.Select(error => error.PropertyName)
                .Should().Contain(new[] { "SectionOrder", "SectionCopy", "AvailabilityText", "PrimaryCtaLabel", "SecondaryCtaLabel" });
            await service.Invoking(value => value.UpdateAsync(configuration)).Should().ThrowAsync<ArgumentException>();
            (await service.GetAsync()).PrimaryCtaLabel.Should().Be("Published label");
        }

        [Fact]
        public void UnknownOrNullSectionCopyIsRejected()
        {
            var validator = new HomepageConfigValidator();
            validator.Validate(new HomepageConfigDto { SectionCopy = new() { ["unknown"] = new() } }).IsValid.Should().BeFalse();
            validator.Validate(new HomepageConfigDto { SectionCopy = new() { ["hero"] = null! } }).IsValid.Should().BeFalse();
            validator.Validate(new HomepageConfigDto { AvailabilityText = "Invalid\0text" }).IsValid.Should().BeFalse();
        }

        [Theory]
        [InlineData(-1)]
        [InlineData(25)]
        public async Task InvalidLimitsDoNotOverwriteSavedConfiguration(int count)
        {
            await using var context = CreateContext(Guid.NewGuid().ToString());
            var service = new HomepageSettingsService(context, new HomepageConfigValidator());
            await service.UpdateAsync(new HomepageConfigDto { MaxProjects = 3 });

            var update = () => service.UpdateAsync(new HomepageConfigDto { MaxProjects = count });

            await update.Should().ThrowAsync<ArgumentException>();
            (await service.GetAsync()).MaxProjects.Should().Be(3);
        }

        [Fact]
        public void AllLimitsAndSelectionsAreValidated()
        {
            var validator = new HomepageConfigValidator();
            var duplicateId = Guid.NewGuid().ToString();
            var invalid = new HomepageConfigDto
            {
                MaxProjects = -1,
                MaxExperiences = 25,
                MaxEducations = 25,
                MaxAchievements = 25,
                MaxBlogPosts = 25,
                MaxSkillCategories = 25,
                HighlightedProjectIds = new() { "invalid-id" },
                HighlightedExperienceIds = new() { Guid.Empty.ToString() },
                HighlightedEducationIds = new() { duplicateId, duplicateId },
                HighlightedAchievementIds = null!,
                HighlightedBlogIds = Enumerable.Range(0, 101).Select(_ => Guid.NewGuid().ToString()).ToList(),
                HighlightedSkillCategoryIds = new() { "invalid-id" },
                CustomFaviconUrl = "javascript:alert(1)"
            };

            validator.Validate(invalid).Errors.Select(error => error.PropertyName).Should().BeEquivalentTo(new[]
            {
                "MaxProjects", "MaxExperiences", "MaxEducations", "MaxAchievements", "MaxBlogPosts", "MaxSkillCategories",
                "HighlightedProjectIds", "HighlightedExperienceIds", "HighlightedEducationIds", "HighlightedAchievementIds",
                "HighlightedBlogIds", "HighlightedSkillCategoryIds", "CustomFaviconUrl"
            });
            validator.Validate(new HomepageConfigDto { MaxProjects = 0, MaxBlogPosts = 24 }).IsValid.Should().BeTrue();
        }

        [Theory]
        [InlineData("//untrusted.example/icon.png")]
        [InlineData("data:image/svg+xml,invalid")]
        [InlineData("/\\untrusted.example/icon.png")]
        public void FaviconRejectsUnsupportedUrlSchemes(string url)
            => new HomepageConfigValidator().Validate(new HomepageConfigDto { CustomFaviconUrl = url }).IsValid.Should().BeFalse();

        [Fact]
        public void ChangingSettingsRequiresAdminRole()
        {
            var method = typeof(SettingsController).GetMethod(nameof(SettingsController.UpdateHomepage))!;
            var authorization = method.GetCustomAttributes(typeof(AuthorizeAttribute), false).Cast<AuthorizeAttribute>().Single();
            authorization.Roles.Should().Be("Admin");
        }

        [Fact]
        public void MigrationAddsSettingsWithoutAlteringExistingContent()
        {
            var migration = new AddHomepageSettings();
            migration.UpOperations.OfType<CreateTableOperation>().Single().Name.Should().Be("HomepageSettings");
            migration.UpOperations.Should().NotContain(operation => operation is AlterColumnOperation || operation is DropColumnOperation);
            migration.UpOperations.OfType<SqlOperation>().Should().OnlyContain(operation => operation.Sql.Contains("ADD COLUMN IF NOT EXISTS"));
            migration.DownOperations.Should().ContainSingle().Which.Should().BeOfType<DropTableOperation>()
                .Which.Name.Should().Be("HomepageSettings");
        }
    }
}

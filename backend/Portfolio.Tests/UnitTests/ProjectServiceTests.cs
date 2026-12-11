using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Moq;
using Portfolio.Infrastructure.Persistence;
using Portfolio.Infrastructure.Services;
using Xunit;

namespace Portfolio.Tests.UnitTests
{
    public class ProjectServiceTests
    {
        private ApplicationDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            return new ApplicationDbContext(options);
        }

        [Fact]
        public async Task CreateProjectAsync_ShouldCreateProjectAndReturnDto()
        {
            // Arrange
            using var dbContext = GetInMemoryDbContext();
            var service = new ProjectService(dbContext, Mock.Of<IMediaCleanupService>());

            var request = new CreateProjectRequest
            {
                Title = "Test E-Commerce Platform",
                ShortDescription = "A scalable shopping platform",
                FullDescription = "Full description here...",
                GithubUrl = "https://github.com/test",
                LiveUrl = "https://test.com",
                IsFeatured = true,
                IsPublished = true,
                Technologies = new List<string> { "C#", "ASP.NET Core", "PostgreSQL" }
            };

            // Act
            var result = await service.CreateProjectAsync(request);

            // Assert
            result.Should().NotBeNull();
            result.Title.Should().Be("Test E-Commerce Platform");
            result.Slug.Should().Be("test-e-commerce-platform");
            result.Technologies.Should().Contain(new[] { "C#", "ASP.NET Core", "PostgreSQL" });
            result.IsFeatured.Should().BeTrue();
        }

        [Fact]
        public async Task GetProjectBySlugAsync_ShouldReturnProject_WhenSlugExists()
        {
            // Arrange
            using var dbContext = GetInMemoryDbContext();
            var service = new ProjectService(dbContext, Mock.Of<IMediaCleanupService>());

            await service.CreateProjectAsync(new CreateProjectRequest
            {
                Title = "Next.js Portfolio",
                ShortDescription = "Portfolio site",
                FullDescription = "Full text",
                Slug = "nextjs-portfolio"
            });

            // Act
            var project = await service.GetProjectBySlugAsync("nextjs-portfolio");

            // Assert
            project.Should().NotBeNull();
            project!.Title.Should().Be("Next.js Portfolio");
        }
    }
}

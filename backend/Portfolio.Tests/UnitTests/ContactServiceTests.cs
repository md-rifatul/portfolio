using System;
using System.Threading.Tasks;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Portfolio.Application.DTOs;
using Portfolio.Infrastructure.Persistence;
using Portfolio.Infrastructure.Services;
using Xunit;

namespace Portfolio.Tests.UnitTests
{
    public class ContactServiceTests
    {
        private ApplicationDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            return new ApplicationDbContext(options);
        }

        [Fact]
        public async Task SubmitMessageAsync_ShouldSaveContactMessage()
        {
            // Arrange
            using var dbContext = GetInMemoryDbContext();
            var service = new ContactService(dbContext);

            var request = new CreateContactMessageRequest
            {
                Name = "John Recruiter",
                Email = "john@techcorp.com",
                Subject = "Software Engineer Role Opportunity",
                Message = "Hello Md. Rifatul Islam, we loved your portfolio and would like to invite you for an interview!"
            };

            // Act
            var result = await service.SubmitMessageAsync(request);

            // Assert
            result.Should().NotBeNull();
            result.Name.Should().Be("John Recruiter");
            result.IsRead.Should().BeFalse();

            var messages = await service.GetAllMessagesAsync();
            messages.Should().HaveCount(1);
        }

        [Fact]
        public async Task MarkAsReadAsync_ShouldUpdateIsReadToTrue()
        {
            // Arrange
            using var dbContext = GetInMemoryDbContext();
            var service = new ContactService(dbContext);

            var msg = await service.SubmitMessageAsync(new CreateContactMessageRequest
            {
                Name = "Jane Recruiter",
                Email = "jane@techcorp.com",
                Subject = "Hiring Inquiry",
                Message = "Interesting portfolio projects!"
            });

            // Act
            var updated = await service.MarkAsReadAsync(msg.Id);

            // Assert
            updated.Should().BeTrue();

            var messages = await service.GetAllMessagesAsync();
            messages[0].IsRead.Should().BeTrue();
        }
    }
}

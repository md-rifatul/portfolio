using FluentAssertions;
using Portfolio.Application.DTOs;
using Portfolio.Application.Validators;
using Xunit;

namespace Portfolio.Tests.UnitTests
{
    public class ValidationTests
    {
        [Fact]
        public void LoginRequestValidator_ShouldFail_WhenEmailIsInvalid()
        {
            // Arrange
            var validator = new LoginRequestValidator();
            var model = new LoginRequest { Email = "not-an-email", Password = "123" };

            // Act
            var result = validator.Validate(model);

            // Assert
            result.IsValid.Should().BeFalse();
            result.Errors.Should().Contain(e => e.PropertyName == "Email");
        }

        [Fact]
        public void CreateContactMessageRequestValidator_ShouldFail_WhenMessageIsTooShort()
        {
            // Arrange
            var validator = new CreateContactMessageRequestValidator();
            var model = new CreateContactMessageRequest
            {
                Name = "Test",
                Email = "test@example.com",
                Subject = "Hi",
                Message = "Short"
            };

            // Act
            var result = validator.Validate(model);

            // Assert
            result.IsValid.Should().BeFalse();
            result.Errors.Should().Contain(e => e.PropertyName == "Message");
        }
    }
}

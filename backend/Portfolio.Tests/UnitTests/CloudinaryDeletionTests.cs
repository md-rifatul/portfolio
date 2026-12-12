using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using FluentAssertions;
using ImageMagick;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Moq;
using Portfolio.Infrastructure.Services;

namespace Portfolio.Tests.UnitTests;

public sealed class CloudinaryDeletionTests
{
    [Theory]
    [InlineData("ok", true)]
    [InlineData("not found", true)]
    [InlineData("error", false)]
    public async Task CloudinaryDeletionInvalidatesDeliveryAndAllowsSafeRetries(string result, bool expected)
    {
        var cloudinary = new Mock<ICloudinaryUploadApi>(MockBehavior.Strict);
        cloudinary.Setup(api => api.DestroyAsync(It.Is<DeletionParams>(parameters =>
            parameters.PublicId == "portfolio_cms/original_image-123" && parameters.Invalidate == true)))
            .ReturnsAsync(new DeletionResult { Result = result });
        var storage = CreateStorage(Path.GetTempPath(), cloudinary.Object);

        (await storage.DeleteImageAsync("portfolio_cms/original_image-123")).Should().Be(expected);

        cloudinary.VerifyAll();
    }

    [Fact]
    public async Task CloudinaryFailureDoesNotReportSuccessfulDeletion()
    {
        var cloudinary = new Mock<ICloudinaryUploadApi>(MockBehavior.Strict);
        cloudinary.Setup(api => api.DestroyAsync(It.IsAny<DeletionParams>()))
            .ThrowsAsync(new HttpRequestException("Cloud storage unavailable"));
        var storage = CreateStorage(Path.GetTempPath(), cloudinary.Object);

        (await storage.DeleteImageAsync("portfolio_cms/existing-image")).Should().BeFalse();
    }

    [Theory]
    [InlineData("unrelated/image")]
    [InlineData("portfolio_cms/../outside")]
    [InlineData("portfolio_cms/./image")]
    [InlineData("portfolio_cms//image")]
    [InlineData("portfolio_cms/")]
    [InlineData("portfolio_cms\\image")]
    [InlineData("portfolio_cms/%2e%2e/outside")]
    [InlineData("/portfolio_cms/image")]
    [InlineData("../outside.txt")]
    [InlineData("resumes/../../outside.txt")]
    [InlineData("resumes/not-generated.pdf")]
    [InlineData("outside.txt")]
    public async Task UnownedAndUnsafeIdsNeverReachCloudinary(string publicId)
    {
        var cloudinary = new Mock<ICloudinaryUploadApi>(MockBehavior.Strict);
        var storage = CreateStorage(Path.GetTempPath(), cloudinary.Object);

        (await storage.DeleteImageAsync(publicId)).Should().BeFalse();

        cloudinary.Verify(api => api.DestroyAsync(It.IsAny<DeletionParams>()), Times.Never);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task ExistingLocalAssetsAreDeletedEvenWhenImagesUseCloudinary(bool resume)
    {
        var root = Path.Combine(Path.GetTempPath(), "portfolio-delete-test-" + Guid.NewGuid().ToString("N"));
        try
        {
            var publicId = resume ? $"resumes/CV_{Guid.NewGuid():N}.pdf" : $"{Guid.NewGuid():N}.webp";
            var filePath = Path.Combine(root, "wwwroot", "uploads", publicId.Replace('/', Path.DirectorySeparatorChar));
            Directory.CreateDirectory(Path.GetDirectoryName(filePath)!);
            await File.WriteAllTextAsync(filePath, "owned test media");
            var cloudinary = new Mock<ICloudinaryUploadApi>(MockBehavior.Strict);
            var storage = CreateStorage(root, cloudinary.Object);

            (await storage.DeleteImageAsync(publicId)).Should().BeTrue();
            File.Exists(filePath).Should().BeFalse();
            (await storage.DeleteImageAsync(publicId)).Should().BeTrue("retrying a completed removal should succeed");

            cloudinary.Verify(api => api.DestroyAsync(It.IsAny<DeletionParams>()), Times.Never);
        }
        finally
        {
            if (Directory.Exists(root)) Directory.Delete(root, recursive: true);
        }
    }

    [Fact]
    public async Task CloudinaryUploadsReceiveTheStableGeneratedIdUsedForCleanup()
    {
        ImageUploadParams? captured = null;
        var cloudinary = new Mock<ICloudinaryUploadApi>(MockBehavior.Strict);
        cloudinary.Setup(api => api.UploadAsync(It.IsAny<ImageUploadParams>(), It.IsAny<CancellationToken?>()))
            .Callback<ImageUploadParams, CancellationToken?>((parameters, _) => captured = parameters)
            .ReturnsAsync(new ImageUploadResult
            {
                PublicId = "portfolio_cms/test-image",
                SecureUrl = new Uri("https://res.cloudinary.com/test-cloud/image/upload/portfolio_cms/test-image.webp")
            });
        var storage = CreateStorage(Path.GetTempPath(), cloudinary.Object);
        using var image = new MagickImage(MagickColors.CornflowerBlue, 10, 10);
        using var input = new MemoryStream(image.ToByteArray(MagickFormat.Png));

        var result = await storage.UploadImageAsync(input, "original.png");

        result.Success.Should().BeTrue();
        captured.Should().NotBeNull();
        captured!.Folder.Should().Be("portfolio_cms");
        captured.Format.Should().Be("webp");
        captured.PublicId.Should().MatchRegex("^[a-f0-9]{32}$");
    }

    private static CloudinaryService CreateStorage(string root, ICloudinaryUploadApi cloudinary)
    {
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Cloudinary:CloudName"] = "test-cloud",
            ["Cloudinary:ApiKey"] = "test-key",
            ["Cloudinary:ApiSecret"] = "test-secret"
        }).Build();
        var environment = new Mock<IHostEnvironment>();
        environment.SetupGet(value => value.ContentRootPath).Returns(root);
        return new CloudinaryService(configuration, new WebpImageOptimizer(), environment.Object, cloudinary);
    }
}

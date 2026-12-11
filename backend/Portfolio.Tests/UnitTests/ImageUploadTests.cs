using System.Text;
using FluentAssertions;
using ImageMagick;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Moq;
using Portfolio.Infrastructure.Services;

namespace Portfolio.Tests.UnitTests;

public class ImageUploadTests
{
    private readonly WebpImageOptimizer _optimizer = new();

    [Theory]
    [InlineData(MagickFormat.Jpeg)]
    [InlineData(MagickFormat.Png)]
    [InlineData(MagickFormat.Gif)]
    [InlineData(MagickFormat.Bmp)]
    [InlineData(MagickFormat.Tiff)]
    [InlineData(MagickFormat.Avif)]
    [InlineData(MagickFormat.WebP)]
    public async Task SupportedPhotoFormatsBecomeActualWebpWithoutUpscaling(MagickFormat format)
    {
        using var original = new MagickImage(MagickColors.CornflowerBlue, 120, 80);
        using var input = new MemoryStream(original.ToByteArray(format));

        using var output = await _optimizer.OptimizeAsync(input);

        output.Position.Should().Be(0, "storage must receive the complete encoded image");
        var bytes = output.ToArray();
        Encoding.ASCII.GetString(bytes, 0, 4).Should().Be("RIFF");
        Encoding.ASCII.GetString(bytes, 8, 4).Should().Be("WEBP");
        using var decoded = new MagickImage(bytes);
        decoded.Format.Should().Be(MagickFormat.WebP);
        decoded.Width.Should().Be(120);
        decoded.Height.Should().Be(80);
    }

    [Theory]
    [InlineData(4096, 2048, 2560, 1280)]
    [InlineData(2048, 4096, 1280, 2560)]
    public async Task LargeImagesFitTheWebsiteWithoutChangingAspectRatio(uint width, uint height, uint expectedWidth, uint expectedHeight)
    {
        using var original = new MagickImage(MagickColors.CornflowerBlue, width, height);
        using var input = new MemoryStream(original.ToByteArray(MagickFormat.Png));

        using var output = await _optimizer.OptimizeAsync(input);
        using var decoded = new MagickImage(output.ToArray());

        decoded.Width.Should().Be(expectedWidth);
        decoded.Height.Should().Be(expectedHeight);
        decoded.Format.Should().Be(MagickFormat.WebP);
    }

    [Fact]
    public async Task LargePhotoUsesSubstantiallyFewerBytes()
    {
        // Uncompressed camera-style RGB data makes this independent of encoder metadata.
        using var input = CreateNoisyBitmap(1200, 800);
        var originalLength = input.Length;

        using var output = await _optimizer.OptimizeAsync(input);

        output.Length.Should().BeLessThan(originalLength / 2);
        using var decoded = new MagickImage(output.ToArray());
        decoded.Format.Should().Be(MagickFormat.WebP);
        decoded.Width.Should().Be(1200);
        decoded.Height.Should().Be(800);
    }

    [Fact]
    public async Task TransparentImagesKeepTheirTransparentBackground()
    {
        using var original = new MagickImage(MagickColors.Transparent, 100, 60);
        using var input = new MemoryStream(original.ToByteArray(MagickFormat.Png));

        using var output = await _optimizer.OptimizeAsync(input);
        using var decoded = new MagickImage(output.ToArray());
        using var pixels = decoded.GetPixels();

        decoded.HasAlpha.Should().BeTrue();
        pixels.GetPixel(0, 0).ToColor()!.A.Should().Be(0);
    }

    [Fact]
    public async Task PhonePhotoOrientationIsAppliedBeforeMetadataIsRemoved()
    {
        using var original = new MagickImage(MagickColors.CornflowerBlue, 80, 120);
        var exif = new ExifProfile();
        exif.SetValue(ExifTag.Orientation, (ushort)6);
        exif.SetValue(ExifTag.Artist, "Example photographer");
        original.SetProfile(exif);
        original.Orientation = Orientation.RightTop;
        using var input = new MemoryStream(original.ToByteArray(MagickFormat.Jpeg));

        using var output = await _optimizer.OptimizeAsync(input);
        using var decoded = new MagickImage(output.ToArray());

        decoded.Width.Should().Be(120);
        decoded.Height.Should().Be(80);
        decoded.GetExifProfile().Should().BeNull();
    }

    [Theory]
    [InlineData("")]
    [InlineData("This is not a photo")]
    [InlineData("%PDF-1.7\nA document is not an image upload")]
    [InlineData("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\"><rect width=\"20\" height=\"20\" fill=\"red\"/></svg>")]
    public async Task InvalidOrNonImageContentIsRejected(string content)
    {
        using var input = new MemoryStream(Encoding.UTF8.GetBytes(content));

        var action = async () => { using var output = await _optimizer.OptimizeAsync(input); };

        await action.Should().ThrowAsync<InvalidDataException>();
    }

    [Fact]
    public async Task OversizedFileIsRejectedBeforeImageDecoding()
    {
        using var input = new MemoryStream(new byte[WebpImageOptimizer.MaxInputBytes + 1]);

        var action = async () => { using var output = await _optimizer.OptimizeAsync(input); };

        await action.Should().ThrowAsync<InvalidDataException>();
    }

    [Fact]
    public async Task SmallOptimizedWebpAvoidsAnotherLossyEncoding()
    {
        using var original = new MagickImage(MagickColors.CornflowerBlue, 100, 60);
        original.Quality = 82;
        var bytes = original.ToByteArray(MagickFormat.WebP);
        using var input = new MemoryStream(bytes);

        using var output = await _optimizer.OptimizeAsync(input);

        output.ToArray().Should().Equal(bytes);
    }

    [Fact]
    public async Task LocalStorageSavesOnlyEncodedWebpAndReturnsTheSamePublicFile()
    {
        var root = Path.Combine(Path.GetTempPath(), "portfolio-image-test-" + Guid.NewGuid().ToString("N"));
        try
        {
            var service = CreateLocalStorage(root);
            using var original = new MagickImage(MagickColors.CornflowerBlue, 100, 60);
            using var input = new MemoryStream(original.ToByteArray(MagickFormat.Png));

            var result = await service.UploadImageAsync(input, "a-photo-named-as-jpeg.jpg");

            result.Success.Should().BeTrue(result.Message);
            result.Url.Should().Be("/uploads/" + result.PublicId);
            result.PublicId.Should().EndWith(".webp");
            var files = Directory.GetFiles(Path.Combine(root, "wwwroot", "uploads"));
            files.Should().ContainSingle();
            Path.GetFileName(files[0]).Should().Be(result.PublicId);
            using var decoded = new MagickImage(files[0]);
            decoded.Format.Should().Be(MagickFormat.WebP);
            decoded.Width.Should().Be(100);
            decoded.Height.Should().Be(60);

            (await service.DeleteImageAsync(result.PublicId)).Should().BeTrue();
            File.Exists(files[0]).Should().BeFalse();
        }
        finally
        {
            if (Directory.Exists(root)) Directory.Delete(root, recursive: true);
        }
    }

    [Fact]
    public async Task LocalStorageDeletesOwnedResumeButRejectsPathsOutsideUploads()
    {
        var root = Path.Combine(Path.GetTempPath(), "portfolio-image-test-" + Guid.NewGuid().ToString("N"));
        try
        {
            var resumeDirectory = Path.Combine(root, "wwwroot", "uploads", "resumes");
            Directory.CreateDirectory(resumeDirectory);
            var resumeFileName = $"CV_{Guid.NewGuid():N}.pdf";
            var resumePath = Path.Combine(resumeDirectory, resumeFileName);
            await File.WriteAllTextAsync(resumePath, "resume");
            var outsideFile = Path.Combine(root, "outside.txt");
            await File.WriteAllTextAsync(outsideFile, "keep");
            var service = CreateLocalStorage(root);

            (await service.DeleteImageAsync("resumes/" + resumeFileName)).Should().BeTrue();
            File.Exists(resumePath).Should().BeFalse();
            (await service.DeleteImageAsync("../outside.txt")).Should().BeFalse();
            File.Exists(outsideFile).Should().BeTrue();
        }
        finally
        {
            if (Directory.Exists(root)) Directory.Delete(root, recursive: true);
        }
    }

    [Fact]
    public async Task InvalidImageIsNeverPublishedByLocalStorage()
    {
        var root = Path.Combine(Path.GetTempPath(), "portfolio-image-test-" + Guid.NewGuid().ToString("N"));
        try
        {
            var service = CreateLocalStorage(root);
            using var input = new MemoryStream(Encoding.UTF8.GetBytes("Not a valid photo"));

            var result = await service.UploadImageAsync(input, "photo.png");

            result.Success.Should().BeFalse();
            result.Url.Should().BeNullOrEmpty();
            if (Directory.Exists(root)) Directory.GetFiles(root, "*", SearchOption.AllDirectories).Should().BeEmpty();
        }
        finally
        {
            if (Directory.Exists(root)) Directory.Delete(root, recursive: true);
        }
    }

    private CloudinaryService CreateLocalStorage(string root)
    {
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?> { ["Storage:Provider"] = "Local" }).Build();
        var environment = new Mock<IHostEnvironment>();
        environment.SetupGet(value => value.ContentRootPath).Returns(root);
        return new CloudinaryService(configuration, _optimizer, environment.Object);
    }

    private static MemoryStream CreateNoisyBitmap(int width, int height)
    {
        var stride = (width * 3 + 3) & ~3;
        var pixels = new byte[stride * height];
        new Random(42).NextBytes(pixels);
        var stream = new MemoryStream();
        using (var writer = new BinaryWriter(stream, Encoding.ASCII, leaveOpen: true))
        {
            writer.Write((byte)'B'); writer.Write((byte)'M');
            writer.Write(54 + pixels.Length);
            writer.Write(0); writer.Write(54); writer.Write(40);
            writer.Write(width); writer.Write(height);
            writer.Write((ushort)1); writer.Write((ushort)24);
            writer.Write(0); writer.Write(pixels.Length);
            writer.Write(2835); writer.Write(2835);
            writer.Write(0); writer.Write(0);
            writer.Write(pixels);
        }
        stream.Position = 0;
        return stream;
    }
}

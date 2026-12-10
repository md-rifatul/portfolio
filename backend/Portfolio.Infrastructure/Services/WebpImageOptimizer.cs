using System.Text;
using ImageMagick;

namespace Portfolio.Infrastructure.Services;

/// <summary>Normalizes uploaded photos before either storage provider receives them.</summary>
public sealed class WebpImageOptimizer
{
    public const int MaxDimension = 2560;
    public const long MaxInputBytes = 25 * 1024 * 1024;
    public const ulong MaxPixelCount = 100_000_000;
    private const uint WebpQuality = 82;

    public async Task<MemoryStream> OptimizeAsync(Stream input, CancellationToken cancellationToken = default)
    {
        if (input.CanSeek && input.Length - input.Position > MaxInputBytes)
            throw new InvalidDataException("Please upload an image smaller than 25 MB.");

        using var source = new MemoryStream();
        var buffer = new byte[81920];
        int read;
        while ((read = await input.ReadAsync(buffer, cancellationToken)) > 0)
        {
            if (source.Length + read > MaxInputBytes)
                throw new InvalidDataException("Please upload an image smaller than 25 MB.");
            await source.WriteAsync(buffer.AsMemory(0, read), cancellationToken);
        }

        var bytes = source.ToArray();
        // Select a raster decoder from the bytes, never from an untrusted filename or MIME type.
        // This also prevents document, script and external-resource decoders from running.
        var format = DetectPhotoFormat(bytes);
        var settings = new MagickReadSettings { Format = format, FrameIndex = 0, FrameCount = 1 };

        try
        {
            using var image = new MagickImage();
            image.Ping(bytes, settings);
            if (image.Width == 0 || image.Height == 0 || (ulong)image.Width * image.Height > MaxPixelCount)
                throw new InvalidDataException("This image is too large to process. Please use an image under 100 megapixels.");

            cancellationToken.ThrowIfCancellationRequested();
            image.Read(bytes, settings);
            var needsResize = image.Width > MaxDimension || image.Height > MaxDimension;
            var needsOrientation = image.Orientation is not (Orientation.Undefined or Orientation.TopLeft);

            // Browser uploads are already WebP. Avoid another lossy encode for a small,
            // correctly oriented file with no embedded profiles to remove.
            if (format == MagickFormat.WebP && !needsResize && !needsOrientation
                && bytes.Length <= 1024 * 1024 && !image.ProfileNames.Any())
                return new MemoryStream(bytes, writable: false);

            image.AutoOrient();
            image.TransformColorSpace(ColorProfiles.SRGB);
            image.ColorSpace = ColorSpace.sRGB;
            if (needsResize)
                image.Resize(new MagickGeometry(MaxDimension, MaxDimension) { Greater = true });
            image.Strip();
            image.Quality = WebpQuality;
            image.Settings.SetDefine(MagickFormat.WebP, "method", "4");
            cancellationToken.ThrowIfCancellationRequested();
            return new MemoryStream(image.ToByteArray(MagickFormat.WebP), writable: false);
        }
        catch (MagickException exception)
        {
            throw new InvalidDataException("This image could not be read. Please try another JPG, PNG, WebP, GIF, BMP, TIFF, HEIC or AVIF photo.", exception);
        }
    }

    private static MagickFormat DetectPhotoFormat(ReadOnlySpan<byte> bytes)
    {
        if (bytes.StartsWith(new byte[] { 0xff, 0xd8, 0xff })) return MagickFormat.Jpeg;
        if (bytes.StartsWith(new byte[] { 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a })) return MagickFormat.Png;
        if (bytes.Length >= 12 && bytes[..4].SequenceEqual("RIFF"u8) && bytes.Slice(8, 4).SequenceEqual("WEBP"u8)) return MagickFormat.WebP;
        if (bytes.StartsWith("GIF87a"u8) || bytes.StartsWith("GIF89a"u8)) return MagickFormat.Gif;
        if (bytes.StartsWith("BM"u8)) return MagickFormat.Bmp;
        if (bytes.StartsWith(new byte[] { 0x49, 0x49, 0x2a, 0x00 }) || bytes.StartsWith(new byte[] { 0x4d, 0x4d, 0x00, 0x2a })
            || bytes.StartsWith(new byte[] { 0x49, 0x49, 0x2b, 0x00 }) || bytes.StartsWith(new byte[] { 0x4d, 0x4d, 0x00, 0x2b })) return MagickFormat.Tiff;
        if (bytes.StartsWith(new byte[] { 0, 0, 1, 0 })) return MagickFormat.Ico;
        if (bytes.StartsWith("8BPS"u8)) return MagickFormat.Psd;

        if (bytes.Length >= 16 && bytes.Slice(4, 4).SequenceEqual("ftyp"u8))
        {
            var brand = Encoding.ASCII.GetString(bytes.Slice(8, 4));
            if (brand is "avif" or "avis") return MagickFormat.Avif;
            if (brand is "heic" or "heix" or "hevc" or "hevx" or "heim" or "heis" or "mif1" or "msf1") return MagickFormat.Heic;
        }

        throw new InvalidDataException("Please upload a supported photo: JPG, PNG, WebP, GIF, BMP, TIFF, HEIC, AVIF, ICO or PSD.");
    }
}

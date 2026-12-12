using System;
using System.IO;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;

namespace Portfolio.Infrastructure.Services
{
    public class CloudinaryService : ICloudinaryService
    {
        private readonly ICloudinaryUploadApi? _cloudinary;
        private readonly WebpImageOptimizer _imageOptimizer;
        private readonly string _uploadsDirectory;

        public CloudinaryService(IConfiguration configuration, WebpImageOptimizer imageOptimizer, IHostEnvironment environment, ICloudinaryUploadApi? cloudinary = null)
        {
            _imageOptimizer = imageOptimizer;
            _uploadsDirectory = Path.Combine(environment.ContentRootPath, "wwwroot", "uploads");
            var cloudName = configuration["Cloudinary:CloudName"];
            var apiKey = configuration["Cloudinary:ApiKey"];
            var apiSecret = configuration["Cloudinary:ApiSecret"];

            if (!string.Equals(configuration["Storage:Provider"], "Local", StringComparison.OrdinalIgnoreCase)
                && !string.IsNullOrEmpty(cloudName) && !string.IsNullOrEmpty(apiKey) && !string.IsNullOrEmpty(apiSecret))
            {
                _cloudinary = cloudinary ?? new Cloudinary(new Account(cloudName, apiKey, apiSecret));
            }
        }

        public async Task<UploadImageResponse> UploadImageAsync(Stream fileStream, string fileName)
        {
            try
            {
                // The controller stores résumé PDFs directly. Keep this service path
                // compatible with callers that previously uploaded PDFs here.
                if (string.Equals(Path.GetExtension(fileName), ".pdf", StringComparison.OrdinalIgnoreCase))
                {
                    return await UploadPdfAsync(fileStream, fileName);
                }

                // Decode and normalize before either storage provider sees any bytes.
                // An extension change alone would still store the original image.
                using var optimized = await _imageOptimizer.OptimizeAsync(fileStream);
                var normalizedFileName = $"{Guid.NewGuid():N}.webp";
                if (_cloudinary == null)
                {
                    return await SaveLocalAsync(optimized, normalizedFileName, "Image optimized and uploaded as WebP");
                }

                var uploadResult = await _cloudinary.UploadAsync(new ImageUploadParams
                {
                    File = new FileDescription(normalizedFileName, optimized),
                    Folder = "portfolio_cms",
                    PublicId = Path.GetFileNameWithoutExtension(normalizedFileName),
                    Format = "webp"
                });
                if (uploadResult.Error != null) return Failed(uploadResult.Error.Message);

                return new UploadImageResponse
                {
                    Success = true,
                    Url = uploadResult.SecureUrl?.ToString() ?? uploadResult.Url?.ToString() ?? "",
                    PublicId = uploadResult.PublicId,
                    Message = "Image optimized and uploaded as WebP"
                };
            }
            catch (InvalidDataException ex)
            {
                return Failed(ex.Message);
            }
            catch (Exception)
            {
                return Failed("The image could not be uploaded. Please try again.");
            }
        }

        private async Task<UploadImageResponse> SaveLocalAsync(Stream stream, string fileName, string message)
        {
            Directory.CreateDirectory(_uploadsDirectory);
            var filePath = Path.Combine(_uploadsDirectory, fileName);
            var fileCreated = false;
            try
            {
                await using var localStream = new FileStream(filePath, FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920, useAsync: true);
                fileCreated = true;
                await stream.CopyToAsync(localStream);
            }
            catch
            {
                // A failed write must not leave a partial image in public storage.
                if (fileCreated && File.Exists(filePath)) File.Delete(filePath);
                throw;
            }

            return new UploadImageResponse
            {
                Success = true,
                Url = $"/uploads/{fileName}",
                PublicId = fileName,
                Message = message
            };
        }

        private async Task<UploadImageResponse> UploadPdfAsync(Stream fileStream, string fileName)
        {
            if (_cloudinary == null)
            {
                return await SaveLocalAsync(fileStream, $"{Guid.NewGuid():N}.pdf", "PDF uploaded to local storage");
            }

            var result = await _cloudinary.UploadAsync(new ImageUploadParams
            {
                File = new FileDescription(fileName, fileStream),
                Folder = "portfolio_cms/resumes",
                Format = "pdf"
            });
            if (result.Error != null) return Failed(result.Error.Message);
            var url = result.SecureUrl?.ToString() ?? result.Url?.ToString() ?? "";
            if (url.Contains("/image/upload/") && !url.Contains("fl_attachment") && !url.Contains("fl_inline"))
            {
                url = url.Replace("/image/upload/", "/image/upload/fl_attachment/");
            }
            return new UploadImageResponse { Success = true, Url = url, PublicId = result.PublicId };
        }

        private static UploadImageResponse Failed(string message) => new() { Success = false, Message = message };

        public async Task<bool> DeleteImageAsync(string publicId)
        {
            if (string.IsNullOrEmpty(publicId)) return true;
            // PDFs are stored locally even when new images use Cloudinary. Route
            // each owned ID to its storage provider instead of the current default.
            if (Regex.IsMatch(publicId, @"\A(?:[a-f0-9]{32}\.(?:webp|jpe?g|png|gif|bmp|tiff?|avif|pdf)|resumes/CV_[a-f0-9]{32}\.pdf)\z", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant))
            {
                try
                {
                    var uploadsRoot = Path.GetFullPath(_uploadsDirectory) + Path.DirectorySeparatorChar;
                    var filePath = Path.GetFullPath(Path.Combine(_uploadsDirectory, publicId.Replace('/', Path.DirectorySeparatorChar)));
                    if (!filePath.StartsWith(uploadsRoot, StringComparison.OrdinalIgnoreCase)) return false;
                    if (File.Exists(filePath)) File.Delete(filePath);
                    return true;
                }
                catch
                {
                    return false;
                }
            }

            // Never accept arbitrary account assets or path traversal from an ID.
            if (_cloudinary == null || !publicId.StartsWith("portfolio_cms/", StringComparison.Ordinal)
                || publicId.Split('/').Any(part => part is "." or ".." || !Regex.IsMatch(part, @"\A[A-Za-z0-9_-][A-Za-z0-9_.-]*\z", RegexOptions.CultureInvariant))) return false;

            try
            {
                var result = await _cloudinary.DestroyAsync(new DeletionParams(publicId) { Invalidate = true });
                return result.Error == null && result.Result is "ok" or "not found";
            }
            catch
            {
                return false;
            }
        }
    }
}

using System;
using System.IO;
using System.Threading.Tasks;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.Extensions.Configuration;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;

namespace Portfolio.Infrastructure.Services
{
    public class CloudinaryService : ICloudinaryService
    {
        private readonly Cloudinary? _cloudinary;

        public CloudinaryService(IConfiguration configuration)
        {
            var cloudName = configuration["Cloudinary:CloudName"];
            var apiKey = configuration["Cloudinary:ApiKey"];
            var apiSecret = configuration["Cloudinary:ApiSecret"];

            if (!string.Equals(configuration["Storage:Provider"], "Local", StringComparison.OrdinalIgnoreCase)
                && !string.IsNullOrEmpty(cloudName) && !string.IsNullOrEmpty(apiKey) && !string.IsNullOrEmpty(apiSecret))
            {
                var account = new Account(cloudName, apiKey, apiSecret);
                _cloudinary = new Cloudinary(account);
            }
        }

        public async Task<UploadImageResponse> UploadImageAsync(Stream fileStream, string fileName)
        {
            var ext = Path.GetExtension(fileName).ToLowerInvariant();

            if (_cloudinary == null)
            {
                // Local disk storage fallback when Cloudinary API keys are not configured
                try
                {
                    var wwwroot = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                    if (!Directory.Exists(wwwroot))
                    {
                        Directory.CreateDirectory(wwwroot);
                    }

                    var uniqueName = $"{Guid.NewGuid():N}{ext}";
                    var filePath = Path.Combine(wwwroot, uniqueName);

                    using (var localStream = new FileStream(filePath, FileMode.Create))
                    {
                        await fileStream.CopyToAsync(localStream);
                    }

                    var localUrl = $"/uploads/{uniqueName}";

                    return new UploadImageResponse
                    {
                        Success = true,
                        Url = localUrl,
                        PublicId = uniqueName,
                        Message = "File uploaded to local storage"
                    };
                }
                catch (Exception ex)
                {
                    return new UploadImageResponse
                    {
                        Success = false,
                        Message = $"Local file upload failed: {ex.Message}"
                    };
                }
            }

            try
            {
                if (ext == ".pdf")
                {
                    // Use ImageUploadParams with format "pdf" and fl_attachment / fl_inline flags so Cloudinary bypasses default PDF security restrictions
                    var pdfParams = new ImageUploadParams
                    {
                        File = new FileDescription(fileName, fileStream),
                        Folder = "portfolio_cms/resumes",
                        Format = "pdf"
                    };

                    var pdfResult = await _cloudinary.UploadAsync(pdfParams);

                    if (pdfResult.Error != null)
                    {
                        return new UploadImageResponse
                        {
                            Success = false,
                            Message = pdfResult.Error.Message
                        };
                    }

                    var pdfUrl = pdfResult.SecureUrl?.ToString() ?? pdfResult.Url?.ToString() ?? "";
                    if (pdfUrl.Contains("/image/upload/") && !pdfUrl.Contains("fl_attachment") && !pdfUrl.Contains("fl_inline"))
                    {
                        pdfUrl = pdfUrl.Replace("/image/upload/", "/image/upload/fl_attachment/");
                    }

                    return new UploadImageResponse
                    {
                        Success = true,
                        Url = pdfUrl,
                        PublicId = pdfResult.PublicId
                    };
                }

                var uploadParams = new ImageUploadParams
                {
                    File = new FileDescription(fileName, fileStream),
                    Folder = "portfolio_cms",
                    Transformation = new Transformation().Quality("auto").FetchFormat("auto")
                };

                var uploadResult = await _cloudinary.UploadAsync(uploadParams);

                if (uploadResult.Error != null)
                {
                    return new UploadImageResponse
                    {
                        Success = false,
                        Message = uploadResult.Error.Message
                    };
                }

                return new UploadImageResponse
                {
                    Success = true,
                    Url = uploadResult.SecureUrl?.ToString() ?? uploadResult.Url?.ToString() ?? "",
                    PublicId = uploadResult.PublicId
                };
            }
            catch (Exception ex)
            {
                return new UploadImageResponse
                {
                    Success = false,
                    Message = ex.Message
                };
            }
        }

        public async Task<bool> DeleteImageAsync(string publicId)
        {
            if (string.IsNullOrEmpty(publicId))
            {
                return true;
            }

            if (_cloudinary == null)
            {
                try
                {
                    var filePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", publicId);
                    if (File.Exists(filePath))
                    {
                        File.Delete(filePath);
                    }
                    return true;
                }
                catch
                {
                    return false;
                }
            }

            try
            {
                var deletionParams = new DeletionParams(publicId);
                var result = await _cloudinary.DestroyAsync(deletionParams);
                return result.Result == "ok";
            }
            catch
            {
                return false;
            }
        }
    }
}

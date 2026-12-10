using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Portfolio.Infrastructure.Services;

namespace Portfolio.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class UploadController : ControllerBase
    {
        private readonly ICloudinaryService _cloudinaryService;

        public UploadController(ICloudinaryService cloudinaryService)
        {
            _cloudinaryService = cloudinaryService;
        }

        [HttpPost]
        [RequestSizeLimit(26 * 1024 * 1024)]
        [RequestFormLimits(MultipartBodyLengthLimit = 26 * 1024 * 1024)]
        public async Task<IActionResult> UploadFile(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { success = false, message = "No file was uploaded." });
            }

            var allowedExtensions = new[] { ".jpg", ".jpeg", ".jpe", ".jfif", ".png", ".webp", ".gif", ".apng", ".bmp", ".dib", ".tif", ".tiff", ".avif", ".heic", ".heif", ".ico", ".psd", ".pdf" };
            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();

            if (!allowedExtensions.Contains(ext)
                && !file.ContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase)
                && !string.Equals(file.ContentType, "application/octet-stream", StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { success = false, message = "Please upload an image or a PDF résumé." });
            }

            // PDF Documents are served directly by API server to bypass Cloudinary free-tier PDF delivery restrictions
            if (ext == ".pdf")
            {
                try
                {
                    var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "resumes");
                    if (!Directory.Exists(uploadsFolder))
                    {
                        Directory.CreateDirectory(uploadsFolder);
                    }

                    var uniqueFileName = $"CV_{Guid.NewGuid():N}.pdf";
                    var filePath = Path.Combine(uploadsFolder, uniqueFileName);

                    using (var fileStream = new FileStream(filePath, FileMode.Create))
                    {
                        await file.CopyToAsync(fileStream);
                    }

                    var pdfUrl = $"/uploads/resumes/{uniqueFileName}";

                    return Ok(new UploadImageResponse
                    {
                        Success = true,
                        Url = pdfUrl,
                        PublicId = uniqueFileName,
                        Message = "PDF Resume uploaded successfully"
                    });
                }
                catch (Exception ex)
                {
                    return BadRequest(new { success = false, message = $"PDF upload failed: {ex.Message}" });
                }
            }

            if (file.Length > WebpImageOptimizer.MaxInputBytes)
            {
                return BadRequest(new { success = false, message = "Images must be 25 MB or smaller." });
            }

            // Both storage providers receive only validated, optimized WebP images.
            using (var stream = file.OpenReadStream())
            {
                var result = await _cloudinaryService.UploadImageAsync(stream, file.FileName);

                if (!result.Success)
                {
                    return BadRequest(result);
                }

                return Ok(result);
            }
        }

        [HttpDelete("{publicId}")]
        public async Task<IActionResult> DeleteFile(string publicId)
        {
            var success = await _cloudinaryService.DeleteImageAsync(publicId);
            return Ok(new { success });
        }
    }
}

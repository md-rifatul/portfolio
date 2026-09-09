using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;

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
        public async Task<IActionResult> UploadFile(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { success = false, message = "No file was uploaded." });
            }

            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp", ".pdf" };
            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();

            if (!allowedExtensions.Contains(ext) && !file.ContentType.StartsWith("image/") && file.ContentType != "application/pdf")
            {
                return BadRequest(new { success = false, message = "Only image files (JPG, PNG, WEBP) and PDF documents are allowed." });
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

                    var pdfUrl = $"{Request.Scheme}://{Request.Host.Value}/uploads/resumes/{uniqueFileName}";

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

            // Image files (JPG, PNG, WEBP) use Cloudinary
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

using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Persistence;

namespace Portfolio.Infrastructure.Services
{
    public class EducationService : IEducationService
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly IMediaCleanupService _mediaCleanup;

        public EducationService(ApplicationDbContext dbContext, IMediaCleanupService mediaCleanup)
        {
            _dbContext = dbContext;
            _mediaCleanup = mediaCleanup;
        }

        public async Task<List<EducationDto>> GetAllEducationAsync()
        {
            var list = await _dbContext.Educations
                .OrderBy(e => e.DisplayOrder)
                .ThenByDescending(e => e.StartDate)
                .ToListAsync();

            return list.Select(MapToDto).ToList();
        }

        public async Task<EducationDto?> GetEducationByIdAsync(Guid id)
        {
            var edu = await _dbContext.Educations.FindAsync(id);
            return edu == null ? null : MapToDto(edu);
        }

        public async Task<EducationDto> CreateEducationAsync(CreateEducationRequest request)
        {
            var startUtc = request.StartDate.Kind == DateTimeKind.Utc ? request.StartDate : DateTime.SpecifyKind(request.StartDate, DateTimeKind.Utc);
            DateTime? endUtc = request.EndDate.HasValue ? (request.EndDate.Value.Kind == DateTimeKind.Utc ? request.EndDate.Value : DateTime.SpecifyKind(request.EndDate.Value, DateTimeKind.Utc)) : null;

            var edu = new Education
            {
                Institution = request.Institution,
                Degree = request.Degree,
                FieldOfStudy = request.FieldOfStudy,
                StartDate = startUtc,
                EndDate = endUtc,
                Description = request.Description,
                LogoUrl = request.LogoUrl,
                LogoPublicId = request.LogoPublicId,
                DisplayOrder = request.DisplayOrder
            };

            _dbContext.Educations.Add(edu);
            await _dbContext.SaveChangesAsync();

            return MapToDto(edu);
        }

        public async Task<EducationDto?> UpdateEducationAsync(Guid id, UpdateEducationRequest request)
        {
            var edu = await _dbContext.Educations.FindAsync(id);
            if (edu == null) return null;

            var oldLogo = new MediaAssetReference(edu.LogoUrl, edu.LogoPublicId);

            var startUtc = request.StartDate.Kind == DateTimeKind.Utc ? request.StartDate : DateTime.SpecifyKind(request.StartDate, DateTimeKind.Utc);
            DateTime? endUtc = request.EndDate.HasValue ? (request.EndDate.Value.Kind == DateTimeKind.Utc ? request.EndDate.Value : DateTime.SpecifyKind(request.EndDate.Value, DateTimeKind.Utc)) : null;

            edu.Institution = request.Institution;
            edu.Degree = request.Degree;
            edu.FieldOfStudy = request.FieldOfStudy;
            edu.StartDate = startUtc;
            edu.EndDate = endUtc;
            edu.Description = request.Description;
            edu.LogoUrl = request.LogoUrl;
            edu.LogoPublicId = request.LogoPublicId;
            edu.DisplayOrder = request.DisplayOrder;
            edu.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();
            await _mediaCleanup.DeleteUnreferencedAsync(new[] { oldLogo });

            return MapToDto(edu);
        }

        public async Task<bool> DeleteEducationAsync(Guid id)
        {
            var edu = await _dbContext.Educations.FindAsync(id);
            if (edu == null) return false;

            var oldLogo = new MediaAssetReference(edu.LogoUrl, edu.LogoPublicId);

            _dbContext.Educations.Remove(edu);
            await _dbContext.SaveChangesAsync();
            await _mediaCleanup.DeleteUnreferencedAsync(new[] { oldLogo });
            return true;
        }

        private static EducationDto MapToDto(Education e) => new()
        {
            Id = e.Id,
            Institution = e.Institution,
            Degree = e.Degree,
            FieldOfStudy = e.FieldOfStudy,
            StartDate = e.StartDate,
            EndDate = e.EndDate,
            Description = e.Description,
            LogoUrl = e.LogoUrl,
            LogoPublicId = e.LogoPublicId,
            DisplayOrder = e.DisplayOrder
        };
    }
}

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
    public class AchievementService : IAchievementService
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly IMediaCleanupService _mediaCleanup;

        public AchievementService(ApplicationDbContext dbContext, IMediaCleanupService mediaCleanup)
        {
            _dbContext = dbContext;
            _mediaCleanup = mediaCleanup;
        }

        public async Task<List<AchievementDto>> GetAllAchievementsAsync()
        {
            var achievements = await _dbContext.Achievements
                .OrderBy(a => a.DisplayOrder)
                .ThenByDescending(a => a.Date)
                .ToListAsync();

            return achievements.Select(MapToDto).ToList();
        }

        public async Task<AchievementDto?> GetAchievementByIdAsync(Guid id)
        {
            var achievement = await _dbContext.Achievements.FindAsync(id);
            return achievement == null ? null : MapToDto(achievement);
        }

        public async Task<AchievementDto> CreateAchievementAsync(CreateAchievementRequest request)
        {
            var dateUtc = request.Date.Kind == DateTimeKind.Utc
                ? request.Date
                : DateTime.SpecifyKind(request.Date, DateTimeKind.Utc);

            var achievement = new Achievement
            {
                Title = request.Title,
                Description = request.Description,
                Organization = request.Organization,
                Date = dateUtc,
                ImageUrl = request.ImageUrl,
                ImagePublicId = request.ImagePublicId,
                CertificateUrl = request.CertificateUrl,
                DisplayOrder = request.DisplayOrder,
                CreatedAt = DateTime.UtcNow
            };

            _dbContext.Achievements.Add(achievement);
            await _dbContext.SaveChangesAsync();

            return MapToDto(achievement);
        }

        public async Task<AchievementDto?> UpdateAchievementAsync(Guid id, UpdateAchievementRequest request)
        {
            var achievement = await _dbContext.Achievements.FindAsync(id);
            if (achievement == null) return null;

            var oldMedia = new[]
            {
                new MediaAssetReference(achievement.ImageUrl, achievement.ImagePublicId),
                new MediaAssetReference(achievement.CertificateUrl)
            };

            var dateUtc = request.Date.Kind == DateTimeKind.Utc
                ? request.Date
                : DateTime.SpecifyKind(request.Date, DateTimeKind.Utc);

            achievement.Title = request.Title;
            achievement.Description = request.Description;
            achievement.Organization = request.Organization;
            achievement.Date = dateUtc;
            achievement.ImageUrl = request.ImageUrl;
            achievement.ImagePublicId = request.ImagePublicId;
            achievement.CertificateUrl = request.CertificateUrl;
            achievement.DisplayOrder = request.DisplayOrder;
            achievement.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();
            await _mediaCleanup.DeleteUnreferencedAsync(oldMedia);

            return MapToDto(achievement);
        }

        public async Task<bool> DeleteAchievementAsync(Guid id)
        {
            var achievement = await _dbContext.Achievements.FindAsync(id);
            if (achievement == null) return false;

            var oldMedia = new[]
            {
                new MediaAssetReference(achievement.ImageUrl, achievement.ImagePublicId),
                new MediaAssetReference(achievement.CertificateUrl)
            };

            _dbContext.Achievements.Remove(achievement);
            await _dbContext.SaveChangesAsync();
            await _mediaCleanup.DeleteUnreferencedAsync(oldMedia);
            return true;
        }

        private static AchievementDto MapToDto(Achievement a) => new()
        {
            Id = a.Id,
            Title = a.Title,
            Description = a.Description,
            Organization = a.Organization,
            Date = a.Date,
            ImageUrl = a.ImageUrl,
            ImagePublicId = a.ImagePublicId,
            CertificateUrl = a.CertificateUrl,
            DisplayOrder = a.DisplayOrder,
            CreatedAt = a.CreatedAt,
            UpdatedAt = a.UpdatedAt
        };
    }
}

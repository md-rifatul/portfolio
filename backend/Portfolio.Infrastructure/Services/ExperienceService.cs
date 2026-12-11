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
    public class ExperienceService : IExperienceService
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly IMediaCleanupService _mediaCleanup;

        public ExperienceService(ApplicationDbContext dbContext, IMediaCleanupService mediaCleanup)
        {
            _dbContext = dbContext;
            _mediaCleanup = mediaCleanup;
        }

        public async Task<List<ExperienceDto>> GetAllExperiencesAsync()
        {
            var experiences = await _dbContext.Experiences
                .OrderBy(e => e.DisplayOrder)
                .ThenByDescending(e => e.StartDate)
                .ToListAsync();

            return experiences.Select(MapToDto).ToList();
        }

        public async Task<ExperienceDto?> GetExperienceByIdAsync(Guid id)
        {
            var exp = await _dbContext.Experiences.FindAsync(id);
            return exp == null ? null : MapToDto(exp);
        }

        public async Task<ExperienceDto> CreateExperienceAsync(CreateExperienceRequest request)
        {
            var startUtc = request.StartDate.Kind == DateTimeKind.Utc ? request.StartDate : DateTime.SpecifyKind(request.StartDate, DateTimeKind.Utc);
            DateTime? endUtc = request.EndDate.HasValue ? (request.EndDate.Value.Kind == DateTimeKind.Utc ? request.EndDate.Value : DateTime.SpecifyKind(request.EndDate.Value, DateTimeKind.Utc)) : null;

            var exp = new Experience
            {
                Company = request.Company,
                Position = request.Position,
                EmploymentType = request.EmploymentType,
                StartDate = startUtc,
                EndDate = request.CurrentlyWorking ? null : endUtc,
                CurrentlyWorking = request.CurrentlyWorking,
                Description = request.Description,
                TechnologiesUsed = string.Join(",", request.Technologies),
                CompanyLogoUrl = request.CompanyLogoUrl,
                CompanyLogoPublicId = request.CompanyLogoPublicId,
                DisplayOrder = request.DisplayOrder
            };

            _dbContext.Experiences.Add(exp);
            await _dbContext.SaveChangesAsync();

            return MapToDto(exp);
        }

        public async Task<ExperienceDto?> UpdateExperienceAsync(Guid id, UpdateExperienceRequest request)
        {
            var exp = await _dbContext.Experiences.FindAsync(id);
            if (exp == null) return null;

            var oldLogo = new MediaAssetReference(exp.CompanyLogoUrl, exp.CompanyLogoPublicId);

            var startUtc = request.StartDate.Kind == DateTimeKind.Utc ? request.StartDate : DateTime.SpecifyKind(request.StartDate, DateTimeKind.Utc);
            DateTime? endUtc = request.EndDate.HasValue ? (request.EndDate.Value.Kind == DateTimeKind.Utc ? request.EndDate.Value : DateTime.SpecifyKind(request.EndDate.Value, DateTimeKind.Utc)) : null;

            exp.Company = request.Company;
            exp.Position = request.Position;
            exp.EmploymentType = request.EmploymentType;
            exp.StartDate = startUtc;
            exp.EndDate = request.CurrentlyWorking ? null : endUtc;
            exp.CurrentlyWorking = request.CurrentlyWorking;
            exp.Description = request.Description;
            exp.TechnologiesUsed = string.Join(",", request.Technologies);
            exp.CompanyLogoUrl = request.CompanyLogoUrl;
            exp.CompanyLogoPublicId = request.CompanyLogoPublicId;
            exp.DisplayOrder = request.DisplayOrder;
            exp.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();
            await _mediaCleanup.DeleteUnreferencedAsync(new[] { oldLogo });

            return MapToDto(exp);
        }

        public async Task<bool> DeleteExperienceAsync(Guid id)
        {
            var exp = await _dbContext.Experiences.FindAsync(id);
            if (exp == null) return false;

            var oldLogo = new MediaAssetReference(exp.CompanyLogoUrl, exp.CompanyLogoPublicId);

            _dbContext.Experiences.Remove(exp);
            await _dbContext.SaveChangesAsync();
            await _mediaCleanup.DeleteUnreferencedAsync(new[] { oldLogo });
            return true;
        }

        private static ExperienceDto MapToDto(Experience e) => new()
        {
            Id = e.Id,
            Company = e.Company,
            Position = e.Position,
            EmploymentType = e.EmploymentType,
            StartDate = e.StartDate,
            EndDate = e.EndDate,
            CurrentlyWorking = e.CurrentlyWorking,
            Description = e.Description,
            CompanyLogoUrl = e.CompanyLogoUrl,
            CompanyLogoPublicId = e.CompanyLogoPublicId,
            DisplayOrder = e.DisplayOrder,
            Technologies = e.TechnologiesUsed.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList()
        };
    }
}

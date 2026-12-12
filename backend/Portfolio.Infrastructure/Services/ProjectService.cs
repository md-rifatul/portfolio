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
    public class ProjectService : IProjectService
    {
        private readonly ApplicationDbContext _dbContext;
        private readonly IMediaCleanupService _mediaCleanup;

        public ProjectService(ApplicationDbContext dbContext, IMediaCleanupService mediaCleanup)
        {
            _dbContext = dbContext;
            _mediaCleanup = mediaCleanup;
        }

        public async Task<List<ProjectDto>> GetAllProjectsAsync(bool includeDrafts = false, bool featuredOnly = false, bool summary = false)
        {
            var query = _dbContext.Projects
                .AsNoTracking()
                .Include(p => p.ProjectTechnologies)
                .ThenInclude(pt => pt.Technology)
                .AsQueryable();

            if (!includeDrafts)
            {
                query = query.Where(p => p.IsPublished);
            }

            if (featuredOnly)
            {
                query = query.Where(p => p.IsFeatured);
            }

            var ordered = query.OrderBy(p => p.DisplayOrder).ThenByDescending(p => p.CreatedAt);
            if (summary)
            {
                // Read card data without loading every long project description.
                return await ordered.Select(p => new ProjectDto
                {
                    Id = p.Id,
                    Title = p.Title,
                    Slug = p.Slug,
                    ShortDescription = p.ShortDescription,
                    ThumbnailUrl = p.ThumbnailUrl,
                    ThumbnailPublicId = p.ThumbnailPublicId,
                    GithubUrl = p.GithubUrl,
                    LiveUrl = p.LiveUrl,
                    IsFeatured = p.IsFeatured,
                    IsPublished = p.IsPublished,
                    DisplayOrder = p.DisplayOrder,
                    CreatedAt = p.CreatedAt,
                    UpdatedAt = p.UpdatedAt,
                    ImageUrls = p.ImageUrls,
                    Technologies = p.ProjectTechnologies
                        .Where(pt => pt.Technology != null && pt.Technology.Name != "")
                        .Select(pt => pt.Technology!.Name).ToList()
                }).ToListAsync();
            }

            var projects = await ordered.ToListAsync();

            return projects.Select(MapToDto).ToList();
        }

        public async Task<ProjectDto?> GetProjectBySlugAsync(string slug)
        {
            var project = await _dbContext.Projects
                .Include(p => p.ProjectTechnologies)
                .ThenInclude(pt => pt.Technology)
                .FirstOrDefaultAsync(p => p.Slug.ToLower() == slug.ToLower());

            return project == null ? null : MapToDto(project);
        }

        public async Task<ProjectDto?> GetProjectByIdAsync(Guid id)
        {
            var project = await _dbContext.Projects
                .Include(p => p.ProjectTechnologies)
                .ThenInclude(pt => pt.Technology)
                .FirstOrDefaultAsync(p => p.Id == id);

            return project == null ? null : MapToDto(project);
        }

        public async Task<ProjectDto> CreateProjectAsync(CreateProjectRequest request)
        {
            var slug = string.IsNullOrWhiteSpace(request.Slug)
                ? GenerateSlug(request.Title)
                : request.Slug.ToLower().Trim();

            var project = new Project
            {
                Title = request.Title,
                Slug = slug,
                ShortDescription = request.ShortDescription,
                FullDescription = request.FullDescription,
                ThumbnailUrl = request.ThumbnailUrl,
                ThumbnailPublicId = request.ThumbnailPublicId,
                GithubUrl = request.GithubUrl,
                LiveUrl = request.LiveUrl,
                IsFeatured = request.IsFeatured,
                IsPublished = request.IsPublished,
                DisplayOrder = request.DisplayOrder,
                ImageUrls = request.ImageUrls ?? new List<string>(),
                CreatedAt = DateTime.UtcNow
            };

            await AttachTechnologiesAsync(project, request.Technologies);

            _dbContext.Projects.Add(project);
            await _dbContext.SaveChangesAsync();

            return (await GetProjectByIdAsync(project.Id))!;
        }

        public async Task<ProjectDto?> UpdateProjectAsync(Guid id, UpdateProjectRequest request)
        {
            var project = await _dbContext.Projects
                .Include(p => p.ProjectTechnologies)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (project == null) return null;

            var oldMedia = new List<MediaAssetReference> { new(project.ThumbnailUrl, project.ThumbnailPublicId) };
            oldMedia.AddRange(project.ImageUrls.Select(url => new MediaAssetReference(url)));

            var slug = string.IsNullOrWhiteSpace(request.Slug)
                ? GenerateSlug(request.Title)
                : request.Slug.ToLower().Trim();

            project.Title = request.Title;
            project.Slug = slug;
            project.ShortDescription = request.ShortDescription;
            project.FullDescription = request.FullDescription;
            project.ThumbnailUrl = request.ThumbnailUrl;
            project.ThumbnailPublicId = request.ThumbnailPublicId;
            project.GithubUrl = request.GithubUrl;
            project.LiveUrl = request.LiveUrl;
            project.IsFeatured = request.IsFeatured;
            project.IsPublished = request.IsPublished;
            project.DisplayOrder = request.DisplayOrder;
            project.ImageUrls = request.ImageUrls ?? new List<string>();
            project.UpdatedAt = DateTime.UtcNow;

            _dbContext.ProjectTechnologies.RemoveRange(project.ProjectTechnologies);
            await AttachTechnologiesAsync(project, request.Technologies);

            await _dbContext.SaveChangesAsync();

            await _mediaCleanup.DeleteUnreferencedAsync(oldMedia);
            await RemoveUnusedTechnologiesAsync();

            return await GetProjectByIdAsync(project.Id);
        }

        public async Task<bool> DeleteProjectAsync(Guid id)
        {
            var project = await _dbContext.Projects
                .Include(current => current.ProjectTechnologies)
                .FirstOrDefaultAsync(current => current.Id == id);
            if (project == null) return false;

            var oldMedia = new List<MediaAssetReference> { new(project.ThumbnailUrl, project.ThumbnailPublicId) };
            oldMedia.AddRange(project.ImageUrls.Select(url => new MediaAssetReference(url)));

            _dbContext.ProjectTechnologies.RemoveRange(project.ProjectTechnologies);
            _dbContext.Projects.Remove(project);
            await _dbContext.SaveChangesAsync();
            await _mediaCleanup.DeleteUnreferencedAsync(oldMedia);
            await RemoveUnusedTechnologiesAsync();
            return true;
        }

        private async Task RemoveUnusedTechnologiesAsync()
        {
            var unused = await _dbContext.Technologies
                .Where(technology => !technology.ProjectTechnologies.Any())
                .ToListAsync();
            if (unused.Count == 0) return;
            _dbContext.Technologies.RemoveRange(unused);
            await _dbContext.SaveChangesAsync();
        }

        private async Task AttachTechnologiesAsync(Project project, List<string> techNames)
        {
            foreach (var techName in techNames.Select(t => t.Trim()).Where(t => !string.IsNullOrEmpty(t)))
            {
                var tech = await _dbContext.Technologies.FirstOrDefaultAsync(t => t.Name.ToLower() == techName.ToLower());
                if (tech == null)
                {
                    tech = new Technology { Name = techName };
                    _dbContext.Technologies.Add(tech);
                    await _dbContext.SaveChangesAsync();
                }

                project.ProjectTechnologies.Add(new ProjectTechnology
                {
                    Project = project,
                    Technology = tech
                });
            }
        }

        private static ProjectDto MapToDto(Project p) => new()
        {
            Id = p.Id,
            Title = p.Title,
            Slug = p.Slug,
            ShortDescription = p.ShortDescription,
            FullDescription = p.FullDescription,
            ThumbnailUrl = p.ThumbnailUrl,
            ThumbnailPublicId = p.ThumbnailPublicId,
            GithubUrl = p.GithubUrl,
            LiveUrl = p.LiveUrl,
            IsFeatured = p.IsFeatured,
            IsPublished = p.IsPublished,
            DisplayOrder = p.DisplayOrder,
            CreatedAt = p.CreatedAt,
            UpdatedAt = p.UpdatedAt,
            ImageUrls = p.ImageUrls ?? new List<string>(),
            Technologies = p.ProjectTechnologies.Select(pt => pt.Technology?.Name ?? "").Where(t => !string.IsNullOrEmpty(t)).ToList()
        };

        private static string GenerateSlug(string phrase)
        {
            var str = phrase.ToLower().Trim();
            str = System.Text.RegularExpressions.Regex.Replace(str, @"[^a-z0-9\s-]", "");
            str = System.Text.RegularExpressions.Regex.Replace(str, @"\s+", " ").Trim();
            return System.Text.RegularExpressions.Regex.Replace(str, @"\s", "-");
        }
    }
}

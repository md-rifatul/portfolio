using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Portfolio.Application.DTOs;

namespace Portfolio.Application.Interfaces
{
    public interface IProjectService
    {
        Task<List<ProjectDto>> GetAllProjectsAsync(bool includeDrafts = false, bool featuredOnly = false, bool summary = false);
        Task<ProjectDto?> GetProjectBySlugAsync(string slug);
        Task<ProjectDto?> GetProjectByIdAsync(Guid id);
        Task<ProjectDto> CreateProjectAsync(CreateProjectRequest request);
        Task<ProjectDto?> UpdateProjectAsync(Guid id, UpdateProjectRequest request);
        Task<bool> DeleteProjectAsync(Guid id);
    }
}

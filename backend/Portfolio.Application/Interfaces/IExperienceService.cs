using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Portfolio.Application.DTOs;

namespace Portfolio.Application.Interfaces
{
    public interface IExperienceService
    {
        Task<List<ExperienceDto>> GetAllExperiencesAsync();
        Task<ExperienceDto?> GetExperienceByIdAsync(Guid id);
        Task<ExperienceDto> CreateExperienceAsync(CreateExperienceRequest request);
        Task<ExperienceDto?> UpdateExperienceAsync(Guid id, UpdateExperienceRequest request);
        Task<bool> DeleteExperienceAsync(Guid id);
    }
}

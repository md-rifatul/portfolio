using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Portfolio.Application.DTOs;

namespace Portfolio.Application.Interfaces
{
    public interface IEducationService
    {
        Task<List<EducationDto>> GetAllEducationAsync();
        Task<EducationDto?> GetEducationByIdAsync(Guid id);
        Task<EducationDto> CreateEducationAsync(CreateEducationRequest request);
        Task<EducationDto?> UpdateEducationAsync(Guid id, UpdateEducationRequest request);
        Task<bool> DeleteEducationAsync(Guid id);
    }
}

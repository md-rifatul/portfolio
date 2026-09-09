using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Portfolio.Application.DTOs;

namespace Portfolio.Application.Interfaces
{
    public interface ISkillService
    {
        Task<List<SkillCategoryDto>> GetGroupedSkillsAsync();
        Task<SkillDto> AddSkillAsync(CreateSkillRequest request);
        Task<SkillDto?> UpdateSkillAsync(Guid id, UpdateSkillRequest request);
        Task<bool> DeleteSkillAsync(Guid id);
        Task<SkillCategoryDto> AddCategoryAsync(CreateSkillCategoryRequest request);
        Task<SkillCategoryDto?> UpdateCategoryAsync(Guid categoryId, CreateSkillCategoryRequest request);
        Task<bool> DeleteCategoryAsync(Guid categoryId);
    }
}

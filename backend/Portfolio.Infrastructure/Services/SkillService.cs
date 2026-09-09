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
    public class SkillService : ISkillService
    {
        private readonly ApplicationDbContext _dbContext;

        public SkillService(ApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<List<SkillCategoryDto>> GetGroupedSkillsAsync()
        {
            var categories = await _dbContext.SkillCategories
                .Include(c => c.Skills)
                .OrderBy(c => c.DisplayOrder)
                .ToListAsync();

            return categories.Select(c => new SkillCategoryDto
            {
                Id = c.Id,
                Name = c.Name,
                DisplayOrder = c.DisplayOrder,
                Skills = c.Skills
                    .OrderBy(s => s.DisplayOrder)
                    .Select(s => new SkillDto
                    {
                        Id = s.Id,
                        CategoryId = s.CategoryId,
                        CategoryName = c.Name,
                        Name = s.Name,
                        Proficiency = s.Proficiency,
                        DisplayOrder = s.DisplayOrder
                    }).ToList()
            }).ToList();
        }

        public async Task<SkillDto> AddSkillAsync(CreateSkillRequest request)
        {
            var category = await _dbContext.SkillCategories.FindAsync(request.CategoryId)
                ?? throw new KeyNotFoundException("Skill category not found.");

            var skill = new Skill
            {
                CategoryId = request.CategoryId,
                Name = request.Name,
                Proficiency = request.Proficiency,
                DisplayOrder = request.DisplayOrder
            };

            _dbContext.Skills.Add(skill);
            await _dbContext.SaveChangesAsync();

            return new SkillDto
            {
                Id = skill.Id,
                CategoryId = skill.CategoryId,
                CategoryName = category.Name,
                Name = skill.Name,
                Proficiency = skill.Proficiency,
                DisplayOrder = skill.DisplayOrder
            };
        }

        public async Task<SkillDto?> UpdateSkillAsync(Guid id, UpdateSkillRequest request)
        {
            var skill = await _dbContext.Skills.Include(s => s.Category).FirstOrDefaultAsync(s => s.Id == id);
            if (skill == null) return null;

            var category = await _dbContext.SkillCategories.FindAsync(request.CategoryId);

            skill.CategoryId = request.CategoryId;
            skill.Name = request.Name;
            skill.Proficiency = request.Proficiency;
            skill.DisplayOrder = request.DisplayOrder;
            skill.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            return new SkillDto
            {
                Id = skill.Id,
                CategoryId = skill.CategoryId,
                CategoryName = category?.Name ?? skill.Category?.Name ?? "",
                Name = skill.Name,
                Proficiency = skill.Proficiency,
                DisplayOrder = skill.DisplayOrder
            };
        }

        public async Task<bool> DeleteSkillAsync(Guid id)
        {
            var skill = await _dbContext.Skills.FindAsync(id);
            if (skill == null) return false;

            _dbContext.Skills.Remove(skill);
            await _dbContext.SaveChangesAsync();
            return true;
        }

        public async Task<SkillCategoryDto> AddCategoryAsync(CreateSkillCategoryRequest request)
        {
            var category = new SkillCategory
            {
                Name = request.Name,
                DisplayOrder = request.DisplayOrder
            };

            _dbContext.SkillCategories.Add(category);
            await _dbContext.SaveChangesAsync();

            return new SkillCategoryDto
            {
                Id = category.Id,
                Name = category.Name,
                DisplayOrder = category.DisplayOrder,
                Skills = new List<SkillDto>()
            };
        }

        public async Task<SkillCategoryDto?> UpdateCategoryAsync(Guid categoryId, CreateSkillCategoryRequest request)
        {
            var category = await _dbContext.SkillCategories.FindAsync(categoryId);
            if (category == null) return null;

            category.Name = request.Name;
            category.DisplayOrder = request.DisplayOrder;
            await _dbContext.SaveChangesAsync();

            return new SkillCategoryDto
            {
                Id = category.Id,
                Name = category.Name,
                DisplayOrder = category.DisplayOrder,
                Skills = new List<SkillDto>()
            };
        }

        public async Task<bool> DeleteCategoryAsync(Guid categoryId)
        {
            var category = await _dbContext.SkillCategories.Include(c => c.Skills).FirstOrDefaultAsync(c => c.Id == categoryId);
            if (category == null) return false;

            if (category.Skills != null && category.Skills.Any())
            {
                _dbContext.Skills.RemoveRange(category.Skills);
            }
            _dbContext.SkillCategories.Remove(category);
            await _dbContext.SaveChangesAsync();
            return true;
        }
    }
}

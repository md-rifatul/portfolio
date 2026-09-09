using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Portfolio.Application.DTOs;

namespace Portfolio.Application.Interfaces
{
    public interface IAchievementService
    {
        Task<List<AchievementDto>> GetAllAchievementsAsync();
        Task<AchievementDto?> GetAchievementByIdAsync(Guid id);
        Task<AchievementDto> CreateAchievementAsync(CreateAchievementRequest request);
        Task<AchievementDto?> UpdateAchievementAsync(Guid id, UpdateAchievementRequest request);
        Task<bool> DeleteAchievementAsync(Guid id);
    }
}

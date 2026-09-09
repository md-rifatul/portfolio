using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Portfolio.Infrastructure.Persistence;

namespace Portfolio.Infrastructure.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly ApplicationDbContext _dbContext;

        public DashboardService(ApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<DashboardStatsDto> GetStatsAsync()
        {
            var totalProjects = await _dbContext.Projects.CountAsync();
            var totalAchievements = await _dbContext.Achievements.CountAsync();
            var totalExperiences = await _dbContext.Experiences.CountAsync();
            var totalEducations = await _dbContext.Educations.CountAsync();
            var totalSkills = await _dbContext.Skills.CountAsync();
            var totalBlogPosts = await _dbContext.BlogPosts.CountAsync();
            var unreadMessages = await _dbContext.ContactMessages.CountAsync(m => !m.IsRead);

            return new DashboardStatsDto
            {
                TotalProjects = totalProjects,
                TotalAchievements = totalAchievements,
                TotalExperiences = totalExperiences,
                TotalEducations = totalEducations,
                TotalSkills = totalSkills,
                TotalBlogPosts = totalBlogPosts,
                UnreadMessages = unreadMessages
            };
        }
    }
}

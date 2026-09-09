using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;

namespace Portfolio.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AchievementsController : ControllerBase
    {
        private readonly IAchievementService _achievementService;

        public AchievementsController(IAchievementService achievementService)
        {
            _achievementService = achievementService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAchievements()
        {
            var list = await _achievementService.GetAllAchievementsAsync();
            return Ok(list);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateAchievement([FromBody] CreateAchievementRequest request)
        {
            var item = await _achievementService.CreateAchievementAsync(request);
            return Ok(item);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> UpdateAchievement(Guid id, [FromBody] UpdateAchievementRequest request)
        {
            var item = await _achievementService.UpdateAchievementAsync(id, request);
            if (item == null) return NotFound();
            return Ok(item);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeleteAchievement(Guid id)
        {
            var result = await _achievementService.DeleteAchievementAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }
    }
}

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
    public class ExperiencesController : ControllerBase
    {
        private readonly IExperienceService _experienceService;

        public ExperiencesController(IExperienceService experienceService)
        {
            _experienceService = experienceService;
        }

        [HttpGet]
        public async Task<IActionResult> GetExperiences()
        {
            var list = await _experienceService.GetAllExperiencesAsync();
            return Ok(list);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateExperience([FromBody] CreateExperienceRequest request)
        {
            var item = await _experienceService.CreateExperienceAsync(request);
            return Ok(item);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> UpdateExperience(Guid id, [FromBody] UpdateExperienceRequest request)
        {
            var item = await _experienceService.UpdateExperienceAsync(id, request);
            if (item == null) return NotFound();
            return Ok(item);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeleteExperience(Guid id)
        {
            var result = await _experienceService.DeleteExperienceAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }
    }
}

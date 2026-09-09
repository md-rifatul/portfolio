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
    public class SkillsController : ControllerBase
    {
        private readonly ISkillService _skillService;

        public SkillsController(ISkillService skillService)
        {
            _skillService = skillService;
        }

        [HttpGet]
        public async Task<IActionResult> GetSkills()
        {
            var skills = await _skillService.GetGroupedSkillsAsync();
            return Ok(skills);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> AddSkill([FromBody] CreateSkillRequest request)
        {
            var skill = await _skillService.AddSkillAsync(request);
            return Ok(skill);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> UpdateSkill(Guid id, [FromBody] UpdateSkillRequest request)
        {
            var skill = await _skillService.UpdateSkillAsync(id, request);
            if (skill == null) return NotFound();
            return Ok(skill);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeleteSkill(Guid id)
        {
            var result = await _skillService.DeleteSkillAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("categories")]
        public async Task<IActionResult> AddCategory([FromBody] CreateSkillCategoryRequest request)
        {
            var category = await _skillService.AddCategoryAsync(request);
            return Ok(category);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("categories/{id:guid}")]
        public async Task<IActionResult> UpdateCategory(Guid id, [FromBody] CreateSkillCategoryRequest request)
        {
            var category = await _skillService.UpdateCategoryAsync(id, request);
            if (category == null) return NotFound();
            return Ok(category);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("categories/{id:guid}")]
        public async Task<IActionResult> DeleteCategory(Guid id)
        {
            var result = await _skillService.DeleteCategoryAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }
    }
}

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
    public class EducationController : ControllerBase
    {
        private readonly IEducationService _educationService;

        public EducationController(IEducationService educationService)
        {
            _educationService = educationService;
        }

        [HttpGet]
        public async Task<IActionResult> GetEducation()
        {
            var list = await _educationService.GetAllEducationAsync();
            return Ok(list);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateEducation([FromBody] CreateEducationRequest request)
        {
            var item = await _educationService.CreateEducationAsync(request);
            return Ok(item);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> UpdateEducation(Guid id, [FromBody] UpdateEducationRequest request)
        {
            var item = await _educationService.UpdateEducationAsync(id, request);
            if (item == null) return NotFound();
            return Ok(item);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> DeleteEducation(Guid id)
        {
            var result = await _educationService.DeleteEducationAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }
    }
}

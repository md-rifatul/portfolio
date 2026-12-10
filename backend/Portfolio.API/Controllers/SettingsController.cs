using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;

namespace Portfolio.API.Controllers
{
    [ApiController]
    [Route("api/settings")]
    public class SettingsController : ControllerBase
    {
        private readonly IHomepageSettingsService _settingsService;

        public SettingsController(IHomepageSettingsService settingsService)
        {
            _settingsService = settingsService;
        }

        [HttpGet("homepage")]
        [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
        public async Task<ActionResult<HomepageConfigDto>> GetHomepage(CancellationToken cancellationToken)
            => Ok(await _settingsService.GetAsync(cancellationToken));

        [Authorize(Roles = "Admin")]
        [HttpPut("homepage")]
        public async Task<ActionResult<HomepageConfigDto>> UpdateHomepage([FromBody] HomepageConfigDto configuration, CancellationToken cancellationToken)
            => Ok(await _settingsService.UpdateAsync(configuration, cancellationToken));
    }
}

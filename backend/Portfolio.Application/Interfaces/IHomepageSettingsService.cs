using Portfolio.Application.DTOs;

namespace Portfolio.Application.Interfaces
{
    public interface IHomepageSettingsService
    {
        Task<HomepageConfigDto> GetAsync(CancellationToken cancellationToken = default);
        Task<HomepageConfigDto> UpdateAsync(HomepageConfigDto configuration, CancellationToken cancellationToken = default);
    }
}

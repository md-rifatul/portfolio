using System.Text.Json;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Persistence;

namespace Portfolio.Infrastructure.Services
{
    public class HomepageSettingsService : IHomepageSettingsService
    {
        private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
        private readonly ApplicationDbContext _dbContext;
        private readonly IValidator<HomepageConfigDto> _validator;
        private readonly IMediaCleanupService _mediaCleanup;

        public HomepageSettingsService(ApplicationDbContext dbContext, IValidator<HomepageConfigDto> validator, IMediaCleanupService mediaCleanup)
        {
            _dbContext = dbContext;
            _validator = validator;
            _mediaCleanup = mediaCleanup;
        }

        public async Task<HomepageConfigDto> GetAsync(CancellationToken cancellationToken = default)
        {
            var json = await _dbContext.HomepageSettings.AsNoTracking()
                .Where(settings => settings.Id == 1)
                .Select(settings => settings.ConfigurationJson)
                .SingleOrDefaultAsync(cancellationToken);

            var configuration = json is null
                ? new HomepageConfigDto()
                : JsonSerializer.Deserialize<HomepageConfigDto>(json, JsonOptions) ?? new HomepageConfigDto();
            FillMissingSectionCopy(configuration);
            return configuration;
        }

        public async Task<HomepageConfigDto> UpdateAsync(HomepageConfigDto configuration, CancellationToken cancellationToken = default)
        {
            var validation = await _validator.ValidateAsync(configuration, cancellationToken);
            if (!validation.IsValid)
                throw new ArgumentException(validation.ToString(" "));

            FillMissingSectionCopy(configuration);

            var settings = await _dbContext.HomepageSettings.SingleOrDefaultAsync(settings => settings.Id == 1, cancellationToken);
            var oldFaviconUrl = settings is null ? null : GetCustomFaviconUrl(settings.ConfigurationJson);
            if (settings is null)
            {
                settings = new HomepageSettings();
                _dbContext.HomepageSettings.Add(settings);
            }

            settings.ConfigurationJson = JsonSerializer.Serialize(configuration, JsonOptions);
            settings.UpdatedAt = DateTime.UtcNow;
            await _dbContext.SaveChangesAsync(cancellationToken);
            await _mediaCleanup.DeleteUnreferencedAsync(new[] { new MediaAssetReference(oldFaviconUrl) }, cancellationToken);
            return configuration;
        }

        private static void FillMissingSectionCopy(HomepageConfigDto configuration)
        {
            // Older stored configurations need the new section copy defaults too.
            var copy = HomepageConfigDto.CreateDefaultSectionCopy();
            if (configuration.SectionCopy is not null)
                foreach (var section in configuration.SectionCopy)
                    if (copy.ContainsKey(section.Key) && section.Value is not null)
                        copy[section.Key] = section.Value;
            configuration.SectionCopy = copy;
        }

        private static string? GetCustomFaviconUrl(string configurationJson)
        {
            try
            {
                using var document = JsonDocument.Parse(configurationJson);
                return document.RootElement.TryGetProperty("customFaviconUrl", out var favicon)
                    && favicon.ValueKind == JsonValueKind.String
                        ? favicon.GetString()
                        : null;
            }
            catch (JsonException)
            {
                return null;
            }
        }
    }
}

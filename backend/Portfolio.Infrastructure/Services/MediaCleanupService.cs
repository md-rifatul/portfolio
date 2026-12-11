using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Portfolio.Application.Interfaces;
using Portfolio.Infrastructure.Persistence;

namespace Portfolio.Infrastructure.Services;

public sealed partial class MediaCleanupService : IMediaCleanupService
{
    private readonly ApplicationDbContext _dbContext;
    private readonly ICloudinaryService _storage;
    private readonly ILogger<MediaCleanupService> _logger;
    private readonly string? _cloudinaryCloudName;

    public MediaCleanupService(ApplicationDbContext dbContext, ICloudinaryService storage, IConfiguration configuration, ILogger<MediaCleanupService> logger)
    {
        _dbContext = dbContext;
        _storage = storage;
        _cloudinaryCloudName = configuration["Cloudinary:CloudName"];
        _logger = logger;
    }

    public async Task DeleteUnreferencedAsync(IEnumerable<MediaAssetReference> assets, CancellationToken cancellationToken = default)
    {
        var candidates = assets
            .Select(asset => TryGetStoredAsset(asset.Url, out var storedAsset) ? storedAsset : null)
            .Where(asset => asset is not null)
            .Cast<StoredAsset>()
            .DistinctBy(asset => asset.StorageId, StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (candidates.Count == 0) return;

        List<MediaAssetReference> references;
        List<string?> inlineContent;
        try
        {
            (references, inlineContent) = await GetStoredReferencesAsync(cancellationToken);
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception exception)
        {
            _logger.LogWarning(exception, "Skipping media cleanup because stored media references could not be checked safely.");
            return;
        }
        foreach (var candidate in candidates)
        {
            var isStillUsed = inlineContent.Any(content => content?.Contains(candidate.FileName, StringComparison.OrdinalIgnoreCase) == true)
                || references.Any(reference =>
                    (TryGetStoredAsset(reference.Url, out var storedReference)
                        && string.Equals(storedReference.StorageId, candidate.StorageId, StringComparison.OrdinalIgnoreCase))
                    || string.Equals(reference.PublicId?.Trim(), candidate.PublicId, StringComparison.OrdinalIgnoreCase)
                    || string.Equals(Path.GetFileName(reference.PublicId?.Trim()), candidate.FileName, StringComparison.OrdinalIgnoreCase));

            if (isStillUsed) continue;
            if (!await _storage.DeleteImageAsync(candidate.PublicId))
                _logger.LogWarning("Could not delete unreferenced portfolio media {MediaId}.", candidate.PublicId);
        }
    }

    private async Task<(List<MediaAssetReference> References, List<string?> InlineContent)> GetStoredReferencesAsync(CancellationToken cancellationToken)
    {
        var references = new List<MediaAssetReference>();
        var inlineContent = new List<string?>();

        var profiles = await _dbContext.Profiles.AsNoTracking()
            .Select(profile => new { profile.ProfileImageUrl, profile.PublicId, profile.ResumeUrl, profile.ShortBio, profile.LongBio })
            .ToListAsync(cancellationToken);
        references.AddRange(profiles.Select(profile => new MediaAssetReference(profile.ProfileImageUrl, profile.PublicId)));
        references.AddRange(profiles.Select(profile => new MediaAssetReference(profile.ResumeUrl)));
        inlineContent.AddRange(profiles.SelectMany(profile => new[] { profile.ShortBio, profile.LongBio }));

        var projects = await _dbContext.Projects.AsNoTracking()
            .Select(project => new { project.ThumbnailUrl, project.ThumbnailPublicId, project.ImageUrls, project.ShortDescription, project.FullDescription })
            .ToListAsync(cancellationToken);
        foreach (var project in projects)
        {
            references.Add(new MediaAssetReference(project.ThumbnailUrl, project.ThumbnailPublicId));
            references.AddRange(project.ImageUrls.Select(url => new MediaAssetReference(url)));
            inlineContent.Add(project.ShortDescription);
            inlineContent.Add(project.FullDescription);
        }

        var achievements = await _dbContext.Achievements.AsNoTracking()
            .Select(achievement => new { achievement.ImageUrl, achievement.ImagePublicId, achievement.CertificateUrl, achievement.Description })
            .ToListAsync(cancellationToken);
        foreach (var achievement in achievements)
        {
            references.Add(new MediaAssetReference(achievement.ImageUrl, achievement.ImagePublicId));
            references.Add(new MediaAssetReference(achievement.CertificateUrl));
            inlineContent.Add(achievement.Description);
        }

        var experiences = await _dbContext.Experiences.AsNoTracking()
            .Select(experience => new { experience.CompanyLogoUrl, experience.CompanyLogoPublicId, experience.Description })
            .ToListAsync(cancellationToken);
        references.AddRange(experiences.Select(experience => new MediaAssetReference(experience.CompanyLogoUrl, experience.CompanyLogoPublicId)));
        inlineContent.AddRange(experiences.Select(experience => experience.Description));

        var educations = await _dbContext.Educations.AsNoTracking()
            .Select(education => new { education.LogoUrl, education.LogoPublicId, education.Description })
            .ToListAsync(cancellationToken);
        references.AddRange(educations.Select(education => new MediaAssetReference(education.LogoUrl, education.LogoPublicId)));
        inlineContent.AddRange(educations.Select(education => education.Description));

        var posts = await _dbContext.BlogPosts.AsNoTracking()
            .Select(post => new { post.FeaturedImageUrl, post.FeaturedImagePublicId, post.ImageUrls, post.Excerpt, post.Content })
            .ToListAsync(cancellationToken);
        foreach (var post in posts)
        {
            references.Add(new MediaAssetReference(post.FeaturedImageUrl, post.FeaturedImagePublicId));
            references.AddRange(post.ImageUrls.Select(url => new MediaAssetReference(url)));
            inlineContent.Add(post.Excerpt);
            inlineContent.Add(post.Content);
        }

        var settings = await _dbContext.HomepageSettings.AsNoTracking()
            .Where(settings => settings.Id == 1)
            .Select(settings => settings.ConfigurationJson)
            .SingleOrDefaultAsync(cancellationToken);
        if (!string.IsNullOrWhiteSpace(settings))
        {
            try
            {
                using var document = JsonDocument.Parse(settings);
                inlineContent.Add(settings);
                if (document.RootElement.TryGetProperty("customFaviconUrl", out var favicon)
                    && favicon.ValueKind == JsonValueKind.String)
                    references.Add(new MediaAssetReference(favicon.GetString()));
            }
            catch (JsonException)
            {
                // A malformed legacy setting must never make us delete media still in use.
                throw new InvalidOperationException("Homepage settings contain malformed JSON.");
            }
        }

        return (references, inlineContent);
    }

    private bool TryGetStoredAsset(string? url, out StoredAsset asset)
    {
        asset = default!;
        if (string.IsNullOrWhiteSpace(url)) return false;

        var trimmedUrl = url.Trim();
        if (trimmedUrl.StartsWith("//", StringComparison.Ordinal)) return false;
        string path;
        string? host = null;
        if (Uri.TryCreate(trimmedUrl, UriKind.Absolute, out var absoluteUri))
        {
            host = absoluteUri.Host;
            path = Uri.UnescapeDataString(absoluteUri.AbsolutePath);
        }
        else
        {
            path = Uri.UnescapeDataString(url.Trim().Split('?', '#')[0]);
        }

        var parts = path.Split('/', StringSplitOptions.RemoveEmptyEntries);
        if (host?.Equals("res.cloudinary.com", StringComparison.OrdinalIgnoreCase) == true)
        {
            if (string.IsNullOrWhiteSpace(_cloudinaryCloudName)
                || parts.Length < 3
                || !parts[0].Equals(_cloudinaryCloudName, StringComparison.OrdinalIgnoreCase)) return false;
            var uploadIndex = Array.FindIndex(parts, part => part.Equals("upload", StringComparison.OrdinalIgnoreCase));
            if (uploadIndex < 0) return false;
            var folderIndex = Array.FindIndex(parts, uploadIndex + 1, part => part.Equals("portfolio_cms", StringComparison.Ordinal));
            if (folderIndex < 0 || folderIndex + 1 != parts.Length - 1) return false;

            var fileName = parts[^1];
            if (!GeneratedWebpFileRegex().IsMatch(fileName)) return false;
            var id = fileName[..^".webp".Length];
            asset = new StoredAsset($"cloudinary:portfolio_cms/{id}", $"portfolio_cms/{id}", fileName);
            return true;
        }

        if (host is not null && host is not ("localhost" or "127.0.0.1" or "::1")) return false;
        if (parts.Length < 2 || !parts[0].Equals("uploads", StringComparison.OrdinalIgnoreCase)) return false;

        var isResume = parts.Length == 3 && parts[1].Equals("resumes", StringComparison.OrdinalIgnoreCase);
        if (!isResume && parts.Length != 2) return false;
        var localFileName = parts[^1];
        var validImage = GeneratedWebpFileRegex().IsMatch(localFileName);
        var validResume = isResume && GeneratedResumeFileRegex().IsMatch(localFileName);
        if (!validImage && !validResume) return false;

        var localId = isResume ? $"resumes/{localFileName}" : localFileName;
        asset = new StoredAsset($"local:{localId}", localId, localFileName);
        return true;
    }

    [GeneratedRegex("^[a-f0-9]{32}\\.webp$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex GeneratedWebpFileRegex();

    [GeneratedRegex("^CV_[a-f0-9]{32}\\.pdf$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex GeneratedResumeFileRegex();

    private sealed record StoredAsset(string StorageId, string PublicId, string FileName);
}

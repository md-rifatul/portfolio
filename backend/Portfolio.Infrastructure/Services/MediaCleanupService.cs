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
        await DeleteIfUnreferencedAsync(assets, cancellationToken);
    }

    public async Task<MediaDeletionStatus> DeleteIfUnreferencedAsync(IEnumerable<MediaAssetReference> assets, CancellationToken cancellationToken = default, IEnumerable<MediaAssetReference>? additionalReferences = null)
    {
        var candidates = assets
            .Select(asset => TryGetStoredAsset(asset.Url, out var storedAsset) ? storedAsset : null)
            .Where(asset => asset is not null)
            .Cast<StoredAsset>()
            .DistinctBy(asset => asset.StorageId, StringComparer.Ordinal)
            .ToList();
        if (candidates.Count == 0) return MediaDeletionStatus.External;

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
            return MediaDeletionStatus.Failed;
        }
        if (additionalReferences is not null) references.AddRange(additionalReferences);
        // Check every reference before deleting anything. A shared asset stays available.
        var unreferenced = candidates.Where(candidate => !IsStillUsed(candidate, references, inlineContent)).ToList();
        var retained = unreferenced.Count < candidates.Count;
        foreach (var candidate in unreferenced)
        {
            if (!await _storage.DeleteImageAsync(candidate.PublicId))
            {
                _logger.LogWarning("Could not delete unreferenced portfolio media {MediaId}.", candidate.PublicId);
                return MediaDeletionStatus.Failed;
            }
        }
        return retained ? MediaDeletionStatus.Retained : MediaDeletionStatus.Deleted;
    }

    private bool IsStillUsed(StoredAsset candidate, IEnumerable<MediaAssetReference> references, IEnumerable<string?> inlineContent)
        => inlineContent.Any(content => content?.Contains(candidate.FileName, StringComparison.Ordinal) == true
                || (candidate.StorageId.StartsWith("cloudinary:", StringComparison.Ordinal)
                    && content?.Contains(candidate.PublicId, StringComparison.Ordinal) == true))
            || references.Any(reference =>
                (TryGetStoredAsset(reference.Url, out var storedReference)
                    && string.Equals(storedReference.StorageId, candidate.StorageId, StringComparison.Ordinal))
                || string.Equals(reference.PublicId?.Trim(), candidate.PublicId, StringComparison.Ordinal));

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
            if (absoluteUri.Scheme is not ("http" or "https")) return false;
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
                || parts.Length < 5
                || !parts[0].Equals(_cloudinaryCloudName, StringComparison.OrdinalIgnoreCase)) return false;
            if (parts[1] != "image" || parts[2] != "upload") return false;
            var folderIndex = Array.FindIndex(parts, 3, part => part.Equals("portfolio_cms", StringComparison.Ordinal));
            if (folderIndex < 0 || folderIndex == parts.Length - 1) return false;

            var fileName = parts[^1];
            // Cloudinary's older uploads have generated non-GUID public IDs and
            // may include transformations, nested folders or a different format.
            var publicIdParts = parts[folderIndex..];
            if (publicIdParts.Any(part => !CloudinaryIdSegmentRegex().IsMatch(part) || part is "." or "..")) return false;
            publicIdParts[^1] = CloudinaryImageExtensionRegex().Replace(fileName, "");
            if (publicIdParts[^1].Length == 0) return false;
            var publicId = string.Join('/', publicIdParts);
            asset = new StoredAsset($"cloudinary:{publicId}", publicId, fileName);
            return true;
        }

        if (host is not null && host is not ("localhost" or "127.0.0.1" or "::1")) return false;
        if (parts.Length < 2 || !parts[0].Equals("uploads", StringComparison.OrdinalIgnoreCase)) return false;

        var isResume = parts.Length == 3 && parts[1].Equals("resumes", StringComparison.OrdinalIgnoreCase);
        if (!isResume && parts.Length != 2) return false;
        var localFileName = parts[^1];
        var validImage = GeneratedLocalFileRegex().IsMatch(localFileName);
        var validResume = isResume && GeneratedResumeFileRegex().IsMatch(localFileName);
        if (!validImage && !validResume) return false;

        var localId = isResume ? $"resumes/{localFileName}" : localFileName;
        asset = new StoredAsset($"local:{localId}", localId, localFileName);
        return true;
    }

    [GeneratedRegex("^[a-f0-9]{32}\\.(?:webp|jpe?g|png|gif|bmp|tiff?|avif|pdf)$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex GeneratedLocalFileRegex();

    [GeneratedRegex("^CV_[a-f0-9]{32}\\.pdf$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex GeneratedResumeFileRegex();

    [GeneratedRegex("^[a-zA-Z0-9_.-]+$", RegexOptions.CultureInvariant)]
    private static partial Regex CloudinaryIdSegmentRegex();

    [GeneratedRegex("\\.(?:webp|png|jpe?g|gif|avif|svg|ico|bmp|tiff?|pdf)$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex CloudinaryImageExtensionRegex();

    private sealed record StoredAsset(string StorageId, string PublicId, string FileName);
}

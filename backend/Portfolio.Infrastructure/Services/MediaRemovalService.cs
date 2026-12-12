using System.Text.Json.Nodes;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Portfolio.Domain.Common;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Persistence;

namespace Portfolio.Infrastructure.Services;

/// <summary>Removes one media association without publishing the rest of an editor draft.</summary>
public sealed class MediaRemovalService(ApplicationDbContext dbContext, IMediaCleanupService mediaCleanup)
{
    public async Task<MediaDeletionStatus> RemoveAsync(RemoveMediaRequest request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        if (string.IsNullOrWhiteSpace(request.Url) && string.IsNullOrWhiteSpace(request.SavedUrl))
            throw new ArgumentException("Choose a picture to remove.");

        if (request.OwnerType == "upload")
            return await mediaCleanup.DeleteIfUnreferencedAsync(new[] { new MediaAssetReference(request.Url) }, cancellationToken, PreservedReferences(request));

        if (request.SavedUrl is null)
            throw new ArgumentException("The saved picture URL is required. Reload the editor and try again.");

        await using var transaction = dbContext.Database.IsRelational()
            ? await dbContext.Database.BeginTransactionAsync(cancellationToken)
            : null;
        var plan = await CreatePlanAsync(request, cancellationToken);
        var saved = false;
        try
        {
            plan.Apply();
            await dbContext.SaveChangesAsync(cancellationToken);
            saved = true;

            // Discard a replacement draft first, so a failure cannot delete the published
            // picture before the database removal is rolled back.
            var candidates = new[]
            {
                new MediaAssetReference(request.Url, SameUrl(request.Url, plan.SavedAsset.Url) ? plan.SavedAsset.PublicId : null),
                plan.SavedAsset
            };
            var status = await mediaCleanup.DeleteIfUnreferencedAsync(candidates, cancellationToken, PreservedReferences(request));
            if (status == MediaDeletionStatus.Failed)
            {
                await RestoreAsync(plan, transaction, saved);
                return status;
            }

            // Storage deletion is irreversible. A browser disconnect after that point
            // must not roll the database back to a URL whose picture was deleted.
            if (transaction is not null) await transaction.CommitAsync(CancellationToken.None);
            return status;
        }
        catch
        {
            await RestoreAsync(plan, transaction, saved);
            throw;
        }
    }

    private async Task RestoreAsync(RemovalPlan plan, IDbContextTransaction? transaction, bool saved)
    {
        if (transaction is not null) await transaction.RollbackAsync(CancellationToken.None);
        plan.Restore();
        if (transaction is null && saved)
        {
            await dbContext.SaveChangesAsync(CancellationToken.None);
        }
        else if (plan.Owner is not null)
        {
            // Rollback restores the database; also reset the request-scoped tracked copy.
            var entry = dbContext.Entry(plan.Owner);
            entry.OriginalValues.SetValues(entry.CurrentValues);
            entry.State = EntityState.Unchanged;
        }
    }

    private async Task<RemovalPlan> CreatePlanAsync(RemoveMediaRequest request, CancellationToken cancellationToken)
    {
        switch (request.OwnerType, request.Field)
        {
            case ("profile", "profileImage"):
            case ("profile", "resume"):
            {
                var profile = await dbContext.Profiles.FirstOrDefaultAsync(profile => !request.OwnerId.HasValue || profile.Id == request.OwnerId, cancellationToken)
                    ?? throw MissingOwner();
                return request.Field == "profileImage"
                    ? Single(profile, profile.ProfileImageUrl, profile.PublicId, request.SavedUrl!, (url, id) => { profile.ProfileImageUrl = url; profile.PublicId = id; })
                    : Single(profile, profile.ResumeUrl, "", request.SavedUrl!, (url, _) => profile.ResumeUrl = url);
            }
            case ("project", "thumbnail"):
            case ("project", "gallery"):
            {
                var project = await dbContext.Projects.SingleOrDefaultAsync(project => project.Id == RequireOwnerId(request), cancellationToken)
                    ?? throw MissingOwner();
                return request.Field == "thumbnail"
                    ? Single(project, project.ThumbnailUrl, project.ThumbnailPublicId, request.SavedUrl!, (url, id) => { project.ThumbnailUrl = url; project.ThumbnailPublicId = id; })
                    : Gallery(project, project.ImageUrls, request.SavedUrl!, urls => project.ImageUrls = urls);
            }
            case ("blog", "featuredImage"):
            case ("blog", "gallery"):
            {
                var post = await dbContext.BlogPosts.SingleOrDefaultAsync(post => post.Id == RequireOwnerId(request), cancellationToken)
                    ?? throw MissingOwner();
                return request.Field == "featuredImage"
                    ? Single(post, post.FeaturedImageUrl, post.FeaturedImagePublicId, request.SavedUrl!, (url, id) => { post.FeaturedImageUrl = url; post.FeaturedImagePublicId = id; })
                    : Gallery(post, post.ImageUrls, request.SavedUrl!, urls => post.ImageUrls = urls);
            }
            case ("achievement", "image"):
            {
                var achievement = await dbContext.Achievements.SingleOrDefaultAsync(achievement => achievement.Id == RequireOwnerId(request), cancellationToken)
                    ?? throw MissingOwner();
                return Single(achievement, achievement.ImageUrl, achievement.ImagePublicId, request.SavedUrl!, (url, id) => { achievement.ImageUrl = url; achievement.ImagePublicId = id; });
            }
            case ("experience", "companyLogo"):
            {
                var experience = await dbContext.Experiences.SingleOrDefaultAsync(experience => experience.Id == RequireOwnerId(request), cancellationToken)
                    ?? throw MissingOwner();
                return Single(experience, experience.CompanyLogoUrl, experience.CompanyLogoPublicId, request.SavedUrl!, (url, id) => { experience.CompanyLogoUrl = url; experience.CompanyLogoPublicId = id; });
            }
            case ("education", "logo"):
            {
                var education = await dbContext.Educations.SingleOrDefaultAsync(education => education.Id == RequireOwnerId(request), cancellationToken)
                    ?? throw MissingOwner();
                return Single(education, education.LogoUrl, education.LogoPublicId, request.SavedUrl!, (url, id) => { education.LogoUrl = url; education.LogoPublicId = id; });
            }
            case ("homepage", "favicon"):
                return await FaviconAsync(request.SavedUrl!, cancellationToken);
            default:
                throw new ArgumentException("This picture field cannot be removed.");
        }
    }

    private static RemovalPlan Single(BaseEntity owner, string url, string publicId, string expectedUrl, Action<string, string> setMedia)
    {
        EnsureCurrent(url, expectedUrl);
        var previousUpdatedAt = owner.UpdatedAt;
        return new(owner, new(url, publicId),
            () => { setMedia("", ""); owner.UpdatedAt = DateTime.UtcNow; },
            () => { setMedia(url, publicId); owner.UpdatedAt = previousUpdatedAt; });
    }

    private static RemovalPlan Gallery(BaseEntity owner, List<string> urls, string expectedUrl, Action<List<string>> setMedia)
    {
        if (!string.IsNullOrEmpty(expectedUrl) && !urls.Any(url => SameUrl(url, expectedUrl)))
            throw ChangedPicture();
        var previous = urls.ToList();
        var previousUpdatedAt = owner.UpdatedAt;
        return new(owner, new(expectedUrl),
            () =>
            {
                if (string.IsNullOrEmpty(expectedUrl)) return;
                setMedia(previous.Where(url => !SameUrl(url, expectedUrl)).ToList());
                owner.UpdatedAt = DateTime.UtcNow;
            },
            () => { setMedia(previous); owner.UpdatedAt = previousUpdatedAt; });
    }

    private async Task<RemovalPlan> FaviconAsync(string expectedUrl, CancellationToken cancellationToken)
    {
        var settings = await dbContext.HomepageSettings.SingleOrDefaultAsync(settings => settings.Id == 1, cancellationToken);
        if (settings is null)
        {
            EnsureCurrent("", expectedUrl);
            return new(null, new(""), () => { }, () => { });
        }

        var previousJson = settings.ConfigurationJson;
        var configuration = JsonNode.Parse(previousJson) as JsonObject
            ?? throw new InvalidOperationException("Browser icon settings could not be read. Reload the editor and try again.");
        var url = configuration["customFaviconUrl"]?.GetValue<string>() ?? "";
        EnsureCurrent(url, expectedUrl);
        configuration["customFaviconUrl"] = "";
        var previousUpdatedAt = settings.UpdatedAt;
        return new(settings, new(url),
            () => { settings.ConfigurationJson = configuration.ToJsonString(); settings.UpdatedAt = DateTime.UtcNow; },
            () => { settings.ConfigurationJson = previousJson; settings.UpdatedAt = previousUpdatedAt; });
    }

    private static Guid RequireOwnerId(RemoveMediaRequest request)
        => request.OwnerId is { } id && id != Guid.Empty ? id : throw new ArgumentException("The item ID is required to remove its picture.");

    private static bool SameUrl(string? first, string? second)
        => string.Equals(first?.Trim() ?? "", second?.Trim() ?? "", StringComparison.Ordinal);

    private static IEnumerable<MediaAssetReference> PreservedReferences(RemoveMediaRequest request)
        => (request.PreserveUrls ?? new()).Select(url => new MediaAssetReference(url));

    private static void EnsureCurrent(string currentUrl, string expectedUrl)
    {
        if (!SameUrl(currentUrl, expectedUrl)) throw ChangedPicture();
    }

    private static InvalidOperationException ChangedPicture()
        => new("This picture changed after the editor was opened. Reload the editor before removing it.");

    private static KeyNotFoundException MissingOwner()
        => new("The item containing this picture no longer exists.");

    private sealed record RemovalPlan(object? Owner, MediaAssetReference SavedAsset, Action Apply, Action Restore);
}

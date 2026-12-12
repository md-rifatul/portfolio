namespace Portfolio.Application.Interfaces;

public sealed record MediaAssetReference(string? Url, string? PublicId = null);

public enum MediaDeletionStatus { Deleted, Retained, External, Failed }

public interface IMediaCleanupService
{
    Task DeleteUnreferencedAsync(IEnumerable<MediaAssetReference> assets, CancellationToken cancellationToken = default);
    Task<MediaDeletionStatus> DeleteIfUnreferencedAsync(IEnumerable<MediaAssetReference> assets, CancellationToken cancellationToken = default, IEnumerable<MediaAssetReference>? additionalReferences = null);
}

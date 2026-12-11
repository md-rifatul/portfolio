namespace Portfolio.Application.Interfaces;

public sealed record MediaAssetReference(string? Url, string? PublicId = null);

public interface IMediaCleanupService
{
    Task DeleteUnreferencedAsync(IEnumerable<MediaAssetReference> assets, CancellationToken cancellationToken = default);
}

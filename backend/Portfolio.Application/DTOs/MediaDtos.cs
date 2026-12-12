namespace Portfolio.Application.DTOs;

public sealed class RemoveMediaRequest
{
    public string OwnerType { get; set; } = string.Empty;
    public Guid? OwnerId { get; set; }
    public string Field { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public string? SavedUrl { get; set; }
    public List<string> PreserveUrls { get; set; } = new();
}

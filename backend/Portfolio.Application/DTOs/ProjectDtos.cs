using System;
using System.Collections.Generic;

namespace Portfolio.Application.DTOs
{
    public class ProjectDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string ShortDescription { get; set; } = string.Empty;
        public string FullDescription { get; set; } = string.Empty;
        public string ThumbnailUrl { get; set; } = string.Empty;
        public string ThumbnailPublicId { get; set; } = string.Empty;
        public string GithubUrl { get; set; } = string.Empty;
        public string LiveUrl { get; set; } = string.Empty;
        public bool IsFeatured { get; set; }
        public bool IsPublished { get; set; }
        public int DisplayOrder { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public List<string> ImageUrls { get; set; } = new();
        public List<string> Technologies { get; set; } = new();
    }

    public class CreateProjectRequest
    {
        public string Title { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string ShortDescription { get; set; } = string.Empty;
        public string FullDescription { get; set; } = string.Empty;
        public string ThumbnailUrl { get; set; } = string.Empty;
        public string ThumbnailPublicId { get; set; } = string.Empty;
        public string GithubUrl { get; set; } = string.Empty;
        public string LiveUrl { get; set; } = string.Empty;
        public bool IsFeatured { get; set; } = false;
        public bool IsPublished { get; set; } = true;
        public int DisplayOrder { get; set; } = 0;
        public List<string> ImageUrls { get; set; } = new();
        public List<string> Technologies { get; set; } = new();
    }

    public class UpdateProjectRequest : CreateProjectRequest
    {
    }
}

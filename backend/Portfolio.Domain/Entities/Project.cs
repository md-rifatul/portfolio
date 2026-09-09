using System;
using System.Collections.Generic;
using Portfolio.Domain.Common;

namespace Portfolio.Domain.Entities
{
    public class Project : BaseEntity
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

        public List<string> ImageUrls { get; set; } = new List<string>();

        public ICollection<ProjectTechnology> ProjectTechnologies { get; set; } = new List<ProjectTechnology>();
    }
}

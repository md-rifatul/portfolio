using System;
using System.Collections.Generic;
using Portfolio.Domain.Common;

namespace Portfolio.Domain.Entities
{
    public class BlogPost : BaseEntity
    {
        public string Title { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string Excerpt { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string FeaturedImageUrl { get; set; } = string.Empty;
        public string FeaturedImagePublicId { get; set; } = string.Empty;
        public bool IsPublished { get; set; } = false;
        public DateTime? PublishedAt { get; set; }

        public List<string> ImageUrls { get; set; } = new List<string>();

        public Guid? CategoryId { get; set; }
        public Category? Category { get; set; }

        public ICollection<BlogPostTag> BlogPostTags { get; set; } = new List<BlogPostTag>();
    }
}

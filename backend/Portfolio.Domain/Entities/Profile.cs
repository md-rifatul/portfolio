using System;
using Portfolio.Domain.Common;

namespace Portfolio.Domain.Entities
{
    public class Profile : BaseEntity
    {
        public string Name { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string ShortBio { get; set; } = string.Empty;
        public string LongBio { get; set; } = string.Empty;
        public string ProfileImageUrl { get; set; } = string.Empty;
        public string PublicId { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public string ResumeUrl { get; set; } = string.Empty;
        public string GithubUrl { get; set; } = string.Empty;
        public string LinkedinUrl { get; set; } = string.Empty;
        public string FacebookUrl { get; set; } = string.Empty;
        public string TwitterUrl { get; set; } = string.Empty;
        public string WebsiteUrl { get; set; } = string.Empty;
    }
}

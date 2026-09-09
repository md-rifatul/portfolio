using System;
using Portfolio.Domain.Common;

namespace Portfolio.Domain.Entities
{
    public class Education : BaseEntity
    {
        public string Institution { get; set; } = string.Empty;
        public string Degree { get; set; } = string.Empty;
        public string FieldOfStudy { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string Description { get; set; } = string.Empty;
        public string LogoUrl { get; set; } = string.Empty;
        public string LogoPublicId { get; set; } = string.Empty;
        public int DisplayOrder { get; set; } = 0;
    }
}

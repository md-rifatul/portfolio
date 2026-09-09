using System;
using Portfolio.Domain.Common;

namespace Portfolio.Domain.Entities
{
    public class Experience : BaseEntity
    {
        public string Company { get; set; } = string.Empty;
        public string Position { get; set; } = string.Empty;
        public string EmploymentType { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public bool CurrentlyWorking { get; set; } = false;
        public string Description { get; set; } = string.Empty;
        public string TechnologiesUsed { get; set; } = string.Empty;
        public string CompanyLogoUrl { get; set; } = string.Empty;
        public string CompanyLogoPublicId { get; set; } = string.Empty;
        public int DisplayOrder { get; set; } = 0;
    }
}

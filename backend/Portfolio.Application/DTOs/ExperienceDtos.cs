using System;
using System.Collections.Generic;

namespace Portfolio.Application.DTOs
{
    public class ExperienceDto
    {
        public Guid Id { get; set; }
        public string Company { get; set; } = string.Empty;
        public string Position { get; set; } = string.Empty;
        public string EmploymentType { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public bool CurrentlyWorking { get; set; }
        public string Description { get; set; } = string.Empty;
        public List<string> Technologies { get; set; } = new();
        public string CompanyLogoUrl { get; set; } = string.Empty;
        public string CompanyLogoPublicId { get; set; } = string.Empty;
        public int DisplayOrder { get; set; }
    }

    public class CreateExperienceRequest
    {
        public string Company { get; set; } = string.Empty;
        public string Position { get; set; } = string.Empty;
        public string EmploymentType { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public bool CurrentlyWorking { get; set; } = false;
        public string Description { get; set; } = string.Empty;
        public List<string> Technologies { get; set; } = new();
        public string CompanyLogoUrl { get; set; } = string.Empty;
        public string CompanyLogoPublicId { get; set; } = string.Empty;
        public int DisplayOrder { get; set; } = 0;
    }

    public class UpdateExperienceRequest : CreateExperienceRequest
    {
    }
}

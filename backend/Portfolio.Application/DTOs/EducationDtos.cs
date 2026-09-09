using System;

namespace Portfolio.Application.DTOs
{
    public class EducationDto
    {
        public Guid Id { get; set; }
        public string Institution { get; set; } = string.Empty;
        public string Degree { get; set; } = string.Empty;
        public string FieldOfStudy { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string Description { get; set; } = string.Empty;
        public string LogoUrl { get; set; } = string.Empty;
        public string LogoPublicId { get; set; } = string.Empty;
        public int DisplayOrder { get; set; }
    }

    public class CreateEducationRequest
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

    public class UpdateEducationRequest : CreateEducationRequest
    {
    }
}

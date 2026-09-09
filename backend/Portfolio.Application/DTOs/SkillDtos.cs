using System;
using System.Collections.Generic;

namespace Portfolio.Application.DTOs
{
    public class SkillCategoryDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int DisplayOrder { get; set; }
        public List<SkillDto> Skills { get; set; } = new();
    }

    public class SkillDto
    {
        public Guid Id { get; set; }
        public Guid CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public int Proficiency { get; set; }
        public int DisplayOrder { get; set; }
    }

    public class CreateSkillCategoryRequest
    {
        public string Name { get; set; } = string.Empty;
        public int DisplayOrder { get; set; } = 0;
    }

    public class CreateSkillRequest
    {
        public Guid CategoryId { get; set; }
        public string Name { get; set; } = string.Empty;
        public int Proficiency { get; set; } = 80;
        public int DisplayOrder { get; set; } = 0;
    }

    public class UpdateSkillRequest
    {
        public Guid CategoryId { get; set; }
        public string Name { get; set; } = string.Empty;
        public int Proficiency { get; set; }
        public int DisplayOrder { get; set; }
    }
}

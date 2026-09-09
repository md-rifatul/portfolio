using System;
using Portfolio.Domain.Common;

namespace Portfolio.Domain.Entities
{
    public class Skill : BaseEntity
    {
        public string Name { get; set; } = string.Empty;
        public int Proficiency { get; set; } = 80;
        public int DisplayOrder { get; set; } = 0;

        public Guid CategoryId { get; set; }
        public SkillCategory? Category { get; set; }
    }
}

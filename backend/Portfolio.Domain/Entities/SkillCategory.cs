using System.Collections.Generic;
using Portfolio.Domain.Common;

namespace Portfolio.Domain.Entities
{
    public class SkillCategory : BaseEntity
    {
        public string Name { get; set; } = string.Empty;
        public int DisplayOrder { get; set; } = 0;

        public ICollection<Skill> Skills { get; set; } = new List<Skill>();
    }
}

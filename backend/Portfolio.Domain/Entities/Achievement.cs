using System;
using Portfolio.Domain.Common;

namespace Portfolio.Domain.Entities
{
    public class Achievement : BaseEntity
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Organization { get; set; } = string.Empty;
        public DateTime Date { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public string ImagePublicId { get; set; } = string.Empty;
        public string CertificateUrl { get; set; } = string.Empty;
        public int DisplayOrder { get; set; } = 0;
    }
}

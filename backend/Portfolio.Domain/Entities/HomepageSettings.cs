namespace Portfolio.Domain.Entities
{
    /// <summary>A single shared configuration for every visitor of the portfolio.</summary>
    public class HomepageSettings
    {
        public int Id { get; set; } = 1;
        public string ConfigurationJson { get; set; } = "{}";
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}

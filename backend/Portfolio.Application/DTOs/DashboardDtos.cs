namespace Portfolio.Application.DTOs
{
    public class DashboardStatsDto
    {
        public int TotalProjects { get; set; }
        public int TotalAchievements { get; set; }
        public int TotalExperiences { get; set; }
        public int TotalEducations { get; set; }
        public int TotalSkills { get; set; }
        public int TotalBlogPosts { get; set; }
        public int UnreadMessages { get; set; }
    }

    public class UploadImageResponse
    {
        public bool Success { get; set; }
        public string Url { get; set; } = string.Empty;
        public string PublicId { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
    }
}

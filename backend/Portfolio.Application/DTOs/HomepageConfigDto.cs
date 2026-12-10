namespace Portfolio.Application.DTOs
{
    public class HomepageConfigDto
    {
        public static readonly string[] SectionIds = { "hero", "about", "projects", "experience", "education", "skills", "achievements", "blog", "contact" };
        public List<string> SectionOrder { get; set; } = new(SectionIds);
        public Dictionary<string, HomepageSectionCopyDto> SectionCopy { get; set; } = CreateDefaultSectionCopy();
        public string AvailabilityText { get; set; } = string.Empty;
        public bool IsAvailableForWork { get; set; } = false;
        public string PrimaryCtaLabel { get; set; } = "View projects";
        public string SecondaryCtaLabel { get; set; } = "View résumé";
        public bool ShowHero { get; set; } = true;
        public bool ShowAbout { get; set; } = true;
        public bool ShowExperience { get; set; } = true;
        public bool ShowEducation { get; set; } = true;
        public bool ShowProjects { get; set; } = true;
        public bool ShowSkills { get; set; } = true;
        public bool ShowAchievements { get; set; } = true;
        public bool ShowBlog { get; set; } = true;
        public bool ShowContact { get; set; } = true;
        public int MaxProjects { get; set; } = 4;
        public int MaxExperiences { get; set; } = 2;
        public int MaxEducations { get; set; } = 2;
        public int MaxAchievements { get; set; } = 3;
        public int MaxBlogPosts { get; set; } = 3;
        public int MaxSkillCategories { get; set; } = 6;
        public List<string> HighlightedProjectIds { get; set; } = new();
        public List<string> HighlightedExperienceIds { get; set; } = new();
        public List<string> HighlightedEducationIds { get; set; } = new();
        public List<string> HighlightedAchievementIds { get; set; } = new();
        public List<string> HighlightedBlogIds { get; set; } = new();
        public List<string> HighlightedSkillCategoryIds { get; set; } = new();
        public string CustomFaviconUrl { get; set; } = string.Empty;

        public static Dictionary<string, HomepageSectionCopyDto> CreateDefaultSectionCopy() => new()
        {
            ["hero"] = new("", "", "", ""),
            ["about"] = new("", "About", "", ""),
            ["projects"] = new("", "Projects", "", ""),
            ["experience"] = new("", "Experience", "", ""),
            ["education"] = new("", "Education", "", ""),
            ["skills"] = new("", "Skills & technologies", "", ""),
            ["achievements"] = new("", "Achievements", "", ""),
            ["blog"] = new("", "Writing", "", ""),
            ["contact"] = new("", "Contact", "", ""),
        };
    }

    public class HomepageSectionCopyDto
    {
        public string Eyebrow { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Accent { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;

        public HomepageSectionCopyDto() { }

        public HomepageSectionCopyDto(string eyebrow, string title, string accent, string description)
        {
            Eyebrow = eyebrow;
            Title = title;
            Accent = accent;
            Description = description;
        }
    }
}

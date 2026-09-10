export interface HomepageConfig {
  showHero: boolean;
  showAbout: boolean;
  showExperience: boolean;
  showEducation: boolean;
  showProjects: boolean;
  showSkills: boolean;
  showAchievements: boolean;
  showBlog: boolean;
  showContact: boolean;
  maxProjects: number;
  maxExperiences: number;
  maxEducations: number;
  maxAchievements: number;
  maxBlogPosts: number;
  highlightedProjectIds: string[];
  highlightedExperienceIds: string[];
  highlightedEducationIds: string[];
  highlightedAchievementIds: string[];
  highlightedBlogIds: string[];
  highlightedSkillCategoryIds: string[];
  customFaviconUrl?: string;
}

export const defaultHomepageConfig: HomepageConfig = {
  showHero: true,
  showAbout: true,
  showExperience: true,
  showEducation: true,
  showProjects: true,
  showSkills: true,
  showAchievements: true,
  showBlog: true,
  showContact: true,
  maxProjects: 4,
  maxExperiences: 2,
  maxEducations: 2,
  maxAchievements: 3,
  maxBlogPosts: 3,
  highlightedProjectIds: [],
  highlightedExperienceIds: [],
  highlightedEducationIds: [],
  highlightedAchievementIds: [],
  highlightedBlogIds: [],
  highlightedSkillCategoryIds: [],
};

export const getHomepageConfig = (): HomepageConfig => {
  if (typeof window === "undefined") return defaultHomepageConfig;
  try {
    const saved = localStorage.getItem("portfolio_homepage_config");
    if (!saved) return defaultHomepageConfig;
    const parsed = JSON.parse(saved);
    return {
      ...defaultHomepageConfig,
      ...parsed,
      highlightedProjectIds: parsed.highlightedProjectIds || [],
      highlightedExperienceIds: parsed.highlightedExperienceIds || [],
      highlightedEducationIds: parsed.highlightedEducationIds || [],
      highlightedAchievementIds: parsed.highlightedAchievementIds || [],
      highlightedBlogIds: parsed.highlightedBlogIds || [],
      highlightedSkillCategoryIds: parsed.highlightedSkillCategoryIds || [],
      customFaviconUrl: parsed.customFaviconUrl || "",
    };
  } catch {
    return defaultHomepageConfig;
  }
};

export const saveHomepageConfig = (config: HomepageConfig): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("portfolio_homepage_config", JSON.stringify(config));
    window.dispatchEvent(new Event("portfolio_homepage_config_changed"));
  } catch (err) {
    console.error("Failed to save homepage config", err);
  }
};

import "server-only";
import { cache } from "react";
import { defaultHomepageConfig, normalizeHomepageConfig, type HomepageConfig } from "@/lib/homepageConfig";
import type { Profile } from "@/types/api";
import type { Achievement, BlogPost, Education, Experience, Project, SkillCategory } from "@/types/api";
import { selectHomepageItems } from "@/lib/homepageConfig";
import { getVisibleHomepageConfig } from "@/lib/portfolio-content";

const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Request-scoped memoization shares profile/settings between the layout, metadata and page.
export const getPublicData = cache(async <T>(endpoint: string): Promise<T | null> => {
  try {
    const response = await fetch(`${apiUrl}${endpoint}`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    if (!response.ok) return null;
    return await response.json() as T;
  } catch {
    return null;
  }
});

export const getPublicProfile = () => getPublicData<Profile>("/profile");
export const getPublicHomepageConfig = cache(async () => {
  const config = await getPublicData<HomepageConfig>("/settings/homepage");
  return config ? normalizeHomepageConfig(config) : defaultHomepageConfig;
});

export async function getPublicHomepageVisibility(config: HomepageConfig, profile: Profile | null): Promise<HomepageConfig> {
  const [projects, experiences, educations, skillCategories, achievements, blogPosts] = await Promise.all([
    config.showProjects && config.maxProjects > 0 ? getPublicData<Project[]>("/projects") : [],
    config.showExperience && config.maxExperiences > 0 ? getPublicData<Experience[]>("/experiences") : [],
    config.showEducation && config.maxEducations > 0 ? getPublicData<Education[]>("/education") : [],
    config.showSkills && config.maxSkillCategories > 0 ? getPublicData<SkillCategory[]>("/skills") : [],
    config.showAchievements && config.maxAchievements > 0 ? getPublicData<Achievement[]>("/achievements") : [],
    config.showBlog && config.maxBlogPosts > 0 ? getPublicData<BlogPost[]>("/blog") : [],
  ]);
  return getVisibleHomepageConfig(config, profile, {
    projects: selectHomepageItems((projects || []).filter(item => item.isPublished), config.highlightedProjectIds, config.maxProjects).length,
    experiences: selectHomepageItems(experiences || [], config.highlightedExperienceIds, config.maxExperiences).length,
    educations: selectHomepageItems(educations || [], config.highlightedEducationIds, config.maxEducations).length,
    skillCategories: selectHomepageItems((skillCategories || []).filter(category => category.skills.length > 0), config.highlightedSkillCategoryIds, config.maxSkillCategories).length,
    achievements: selectHomepageItems(achievements || [], config.highlightedAchievementIds, config.maxAchievements).length,
    blogPosts: selectHomepageItems((blogPosts || []).filter(item => item.isPublished), config.highlightedBlogIds, config.maxBlogPosts).length,
  });
}

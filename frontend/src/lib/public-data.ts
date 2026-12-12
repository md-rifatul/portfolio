import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { readPublicApi } from "@/lib/public-api";
import { defaultHomepageConfig, normalizeHomepageConfig, type HomepageConfig } from "@/lib/homepageConfig";
import type { Profile } from "@/types/api";
import type { Achievement, BlogPost, Education, Experience, Project, SkillCategory } from "@/types/api";
import { selectHomepageItems } from "@/lib/homepageConfig";
import { getVisibleHomepageConfig } from "@/lib/portfolio-content";

// Request memoization shares layout/page reads; the persistent public cache also
// serves new visitors immediately and keeps good data through transient API failures.
export const getPublicData = cache(async <T>(endpoint: string): Promise<T | null> => {
  // Let Next's prerendering boundary propagate; it must not become fallback data.
  await connection();
  try {
    return await readPublicApi<T>(endpoint);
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
    config.showProjects && config.maxProjects > 0 ? getPublicData<Project[]>("/projects?summary=true") : [],
    config.showExperience && config.maxExperiences > 0 ? getPublicData<Experience[]>("/experiences") : [],
    config.showEducation && config.maxEducations > 0 ? getPublicData<Education[]>("/education") : [],
    config.showSkills && config.maxSkillCategories > 0 ? getPublicData<SkillCategory[]>("/skills") : [],
    config.showAchievements && config.maxAchievements > 0 ? getPublicData<Achievement[]>("/achievements") : [],
    config.showBlog && config.maxBlogPosts > 0 ? getPublicData<BlogPost[]>("/blog?summary=true") : [],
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

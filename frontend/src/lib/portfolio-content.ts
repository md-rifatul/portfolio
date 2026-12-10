import type { HomepageConfig } from "./homepageConfig";
import type { Profile } from "../types/api";

export function hasProfileContent(profile: Profile | null): boolean {
  return Boolean(profile && [profile.name, profile.title, profile.shortBio, profile.longBio, profile.profileImageUrl].some(value => value?.trim()));
}

export function hasContactContent(profile: Profile | null): boolean {
  return Boolean(profile && [profile.email, profile.phone, profile.githubUrl, profile.linkedinUrl, profile.facebookUrl, profile.twitterUrl, profile.websiteUrl].some(value => value?.trim()));
}

export function getVisibleHomepageConfig(config: HomepageConfig, profile: Profile | null, counts: {
  projects: number; experiences: number; educations: number; skillCategories: number; achievements: number; blogPosts: number;
}): HomepageConfig {
  return {
    ...config,
    showHero: config.showHero && (hasProfileContent(profile) || Boolean(config.sectionCopy.hero.title || config.sectionCopy.hero.accent || config.sectionCopy.hero.description)),
    showAbout: config.showAbout && Boolean(profile?.longBio?.trim() || profile?.shortBio?.trim() || config.sectionCopy.about.description),
    showContact: config.showContact && hasContactContent(profile),
    showProjects: config.showProjects && config.maxProjects > 0 && counts.projects > 0,
    showExperience: config.showExperience && config.maxExperiences > 0 && counts.experiences > 0,
    showEducation: config.showEducation && config.maxEducations > 0 && counts.educations > 0,
    showSkills: config.showSkills && config.maxSkillCategories > 0 && counts.skillCategories > 0,
    showAchievements: config.showAchievements && config.maxAchievements > 0 && counts.achievements > 0,
    showBlog: config.showBlog && config.maxBlogPosts > 0 && counts.blogPosts > 0,
  };
}

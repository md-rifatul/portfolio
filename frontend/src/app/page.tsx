import { selectHomepageItems } from "@/lib/homepageConfig";
import HomePage from "@/components/HomePage";
import { getPublicData, getPublicHomepageConfig, getPublicProfile } from "@/lib/public-data";
import type { Achievement, BlogPost, Category, Education, Experience, Project, SkillCategory } from "@/types/api";

export default async function Page() {
  const [profile, config] = await Promise.all([getPublicProfile(), getPublicHomepageConfig()]);
  const [projects, skillCategories, achievements, experiences, educations, blogPosts, blogCategories] = await Promise.all([
    config.showProjects && config.maxProjects > 0 ? getPublicData<Project[]>("/projects") : [],
    config.showSkills && config.maxSkillCategories > 0 ? getPublicData<SkillCategory[]>("/skills") : [],
    config.showAchievements && config.maxAchievements > 0 ? getPublicData<Achievement[]>("/achievements") : [],
    config.showExperience && config.maxExperiences > 0 ? getPublicData<Experience[]>("/experiences") : [],
    config.showEducation && config.maxEducations > 0 ? getPublicData<Education[]>("/education") : [],
    config.showBlog && config.maxBlogPosts > 0 ? getPublicData<BlogPost[]>("/blog") : [],
    config.showBlog && config.maxBlogPosts > 0 ? getPublicData<Category[]>("/blog/categories") : [],
  ]);
  return <HomePage initialData={{
    profile, config,
    projects: selectHomepageItems((projects || []).filter((project) => project.isPublished).sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.displayOrder - b.displayOrder), config.highlightedProjectIds, config.maxProjects).map((project) => ({ ...project, fullDescription: "" })),
    skillCategories: selectHomepageItems((skillCategories || []).filter(category => category.skills.length > 0), config.highlightedSkillCategoryIds, config.maxSkillCategories),
    achievements: selectHomepageItems(achievements || [], config.highlightedAchievementIds, config.maxAchievements),
    experiences: selectHomepageItems(experiences || [], config.highlightedExperienceIds, config.maxExperiences),
    educations: selectHomepageItems(educations || [], config.highlightedEducationIds, config.maxEducations),
    blogPosts: selectHomepageItems((blogPosts || []).filter((post) => post.isPublished), config.highlightedBlogIds, config.maxBlogPosts).map((post) => ({ ...post, content: "" })), blogCategories: blogCategories || [],
    dataUnavailable: !profile || [projects, skillCategories, achievements, experiences, educations, blogPosts].some((value) => value === null),
  }} />;
}

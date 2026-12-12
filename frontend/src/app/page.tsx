import { selectHomepageItems } from "@/lib/homepageConfig";
import HomePage from "@/components/HomePage";
import { getPublicData, getPublicHomepageConfig, getPublicProfile } from "@/lib/public-data";
import type { Achievement, BlogPost, Category, Education, Experience, Project, SkillCategory } from "@/types/api";

export default async function Page() {
  // Start independent public reads together, before settings/profile resolve.
  // React's request cache shares them with the navigation visibility checks.
  const collections = {
    projects: getPublicData<Project[]>("/projects?summary=true"),
    skillCategories: getPublicData<SkillCategory[]>("/skills"),
    achievements: getPublicData<Achievement[]>("/achievements"),
    experiences: getPublicData<Experience[]>("/experiences"),
    educations: getPublicData<Education[]>("/education"),
    blogPosts: getPublicData<BlogPost[]>("/blog?summary=true"),
    blogCategories: getPublicData<Category[]>("/blog/categories"),
  };
  const [profile, config] = await Promise.all([getPublicProfile(), getPublicHomepageConfig()]);
  const [projects, skillCategories, achievements, experiences, educations, blogPosts, blogCategories] = await Promise.all([
    config.showProjects && config.maxProjects > 0 ? collections.projects : [],
    config.showSkills && config.maxSkillCategories > 0 ? collections.skillCategories : [],
    config.showAchievements && config.maxAchievements > 0 ? collections.achievements : [],
    config.showExperience && config.maxExperiences > 0 ? collections.experiences : [],
    config.showEducation && config.maxEducations > 0 ? collections.educations : [],
    config.showBlog && config.maxBlogPosts > 0 ? collections.blogPosts : [],
    config.showBlog && config.maxBlogPosts > 0 ? collections.blogCategories : [],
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

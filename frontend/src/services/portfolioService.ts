import { fetchApi, uploadFileApi } from "@/lib/api-client";
import {
  Profile,
  SkillCategory,
  Project,
  Achievement,
  Experience,
  Education,
  BlogPost,
  Category,
  ContactMessage,
  DashboardStats,
  AuthResponse,
} from "@/types/api";

export interface RemoveMediaRequest {
  ownerType: "profile" | "project" | "blog" | "achievement" | "homepage" | "upload";
  ownerId?: string;
  field: "profileImage" | "resume" | "thumbnail" | "gallery" | "featuredImage" | "image" | "favicon";
  url: string;
  savedUrl?: string;
  preserveUrls?: string[];
}

export interface RemoveMediaResult {
  success: boolean;
  storageStatus: "deleted" | "retained" | "external";
}

// Public & Admin APIs
export const portfolioService = {
  // Auth
  login: (data: { email: string; password: string }) =>
    fetchApi<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getCurrentUser: () => fetchApi<{ id: string; email: string; fullName: string }>("/auth/me"),

  // Profile
  getProfile: () => fetchApi<Profile>("/profile"),
  updateProfile: (data: Partial<Profile>) =>
    fetchApi<Profile>("/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // Skills
  getSkills: () => fetchApi<SkillCategory[]>("/skills"),
  createSkillCategory: (data: { name: string; displayOrder?: number }) =>
    fetchApi<SkillCategory>("/skills/categories", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateSkillCategory: (id: string, data: { name: string; displayOrder?: number }) =>
    fetchApi<SkillCategory>(`/skills/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteSkillCategory: (id: string) =>
    fetchApi<void>(`/skills/categories/${id}`, {
      method: "DELETE",
    }),
  createSkill: (data: { categoryId: string; name: string; proficiency: number; displayOrder: number }) =>
    fetchApi<unknown>("/skills", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateSkill: (id: string, data: unknown) =>
    fetchApi<unknown>(`/skills/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteSkill: (id: string) =>
    fetchApi<void>(`/skills/${id}`, {
      method: "DELETE",
    }),

  // Projects
  getProjects: (featured = false) => fetchApi<Project[]>(`/projects?summary=true${featured ? "&featured=true" : ""}`),
  getAdminProjects: () => fetchApi<Project[]>("/projects/admin"),
  getProjectBySlug: (slug: string) => fetchApi<Project>(`/projects/${slug}`),
  createProject: (data: unknown) =>
    fetchApi<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateProject: (id: string, data: unknown) =>
    fetchApi<Project>(`/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteProject: (id: string) =>
    fetchApi<void>(`/projects/${id}`, {
      method: "DELETE",
    }),

  // Achievements
  getAchievements: () => fetchApi<Achievement[]>("/achievements"),
  createAchievement: (data: unknown) =>
    fetchApi<Achievement>("/achievements", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateAchievement: (id: string, data: unknown) =>
    fetchApi<Achievement>(`/achievements/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteAchievement: (id: string) =>
    fetchApi<void>(`/achievements/${id}`, {
      method: "DELETE",
    }),

  // Experiences
  getExperiences: () => fetchApi<Experience[]>("/experiences"),
  createExperience: (data: unknown) =>
    fetchApi<Experience>("/experiences", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateExperience: (id: string, data: unknown) =>
    fetchApi<Experience>(`/experiences/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteExperience: (id: string) =>
    fetchApi<void>(`/experiences/${id}`, {
      method: "DELETE",
    }),

  // Education
  getEducation: () => fetchApi<Education[]>("/education"),
  createEducation: (data: unknown) =>
    fetchApi<Education>("/education", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateEducation: (id: string, data: unknown) =>
    fetchApi<Education>(`/education/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteEducation: (id: string) =>
    fetchApi<void>(`/education/${id}`, {
      method: "DELETE",
    }),

  // Blog
  getBlogPosts: () => fetchApi<BlogPost[]>("/blog?summary=true"),
  getAdminBlogPosts: () => fetchApi<BlogPost[]>("/blog/admin"),
  getBlogPostBySlug: (slug: string) => fetchApi<BlogPost>(`/blog/${slug}`),
  getBlogCategories: () => fetchApi<Category[]>("/blog/categories"),
  createBlogCategory: (data: { name: string; slug?: string }) =>
    fetchApi<Category>("/blog/categories", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  createBlogPost: (data: unknown) =>
    fetchApi<BlogPost>("/blog", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateBlogPost: (id: string, data: unknown) =>
    fetchApi<BlogPost>(`/blog/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteBlogPost: (id: string) =>
    fetchApi<void>(`/blog/${id}`, {
      method: "DELETE",
    }),

  // Contact
  submitContact: (data: { name: string; email: string; subject: string; message: string }) =>
    fetchApi<ContactMessage>("/contact", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getMessages: () => fetchApi<ContactMessage[]>("/contact"),
  markMessageRead: (id: string) =>
    fetchApi<unknown>(`/contact/${id}/read`, {
      method: "PATCH",
    }),
  deleteMessage: (id: string) =>
    fetchApi<void>(`/contact/${id}`, {
      method: "DELETE",
    }),

  // Dashboard
  getDashboardStats: () => fetchApi<DashboardStats>("/dashboard/stats"),

  // Image Upload
  uploadImage: (file: File) => uploadFileApi(file),
  removeMedia: (data: RemoveMediaRequest) => fetchApi<RemoveMediaResult>("/upload/remove", {
    method: "POST",
    signal: AbortSignal.timeout(60000),
    body: JSON.stringify(data),
  }),
};

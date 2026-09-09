export interface Profile {
  id: string;
  name: string;
  title: string;
  shortBio: string;
  longBio: string;
  profileImageUrl: string;
  publicId: string;
  email: string;
  phone: string;
  location: string;
  resumeUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  websiteUrl: string;
  updatedAt: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  displayOrder: number;
  skills: Skill[];
}

export interface Skill {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  proficiency: number;
  displayOrder: number;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailUrl: string;
  thumbnailPublicId: string;
  githubUrl: string;
  liveUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt?: string;
  imageUrls: string[];
  technologies: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  organization: string;
  date: string;
  imageUrl: string;
  imagePublicId: string;
  certificateUrl: string;
  displayOrder: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  employmentType: string;
  startDate: string;
  endDate?: string;
  currentlyWorking: boolean;
  description: string;
  technologies: string[];
  companyLogoUrl: string;
  companyLogoPublicId: string;
  displayOrder: number;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
  description: string;
  logoUrl: string;
  logoPublicId: string;
  displayOrder: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImageUrl: string;
  featuredImagePublicId: string;
  isPublished: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt?: string;
  categoryId?: string;
  categoryName: string;
  tags: string[];
  imageUrls?: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  postCount: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalProjects: number;
  totalAchievements: number;
  totalExperiences: number;
  totalEducations: number;
  totalSkills: number;
  totalBlogPosts: number;
  unreadMessages: number;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  expiration: string;
  user?: {
    id: string;
    email: string;
    fullName: string;
  };
}

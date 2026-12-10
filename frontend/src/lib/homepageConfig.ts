import { fetchApi } from "@/lib/api-client";

export const homepageSectionIds = ["hero", "about", "projects", "experience", "education", "skills", "achievements", "blog", "contact"] as const;
export type HomepageSectionId = typeof homepageSectionIds[number];
export interface HomepageSectionCopy {
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
}

export interface HomepageConfig {
  sectionOrder: HomepageSectionId[];
  sectionCopy: Record<HomepageSectionId, HomepageSectionCopy>;
  availabilityText: string;
  isAvailableForWork: boolean;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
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
  maxSkillCategories: number;
  highlightedProjectIds: string[];
  highlightedExperienceIds: string[];
  highlightedEducationIds: string[];
  highlightedAchievementIds: string[];
  highlightedBlogIds: string[];
  highlightedSkillCategoryIds: string[];
  customFaviconUrl?: string;
}

export const defaultHomepageConfig: HomepageConfig = {
  sectionOrder: [...homepageSectionIds],
  sectionCopy: {
    hero: { eyebrow: "", title: "", accent: "", description: "" },
    about: { eyebrow: "", title: "About", accent: "", description: "" },
    projects: { eyebrow: "", title: "Projects", accent: "", description: "" },
    experience: { eyebrow: "", title: "Experience", accent: "", description: "" },
    education: { eyebrow: "", title: "Education", accent: "", description: "" },
    skills: { eyebrow: "", title: "Skills & technologies", accent: "", description: "" },
    achievements: { eyebrow: "", title: "Achievements", accent: "", description: "" },
    blog: { eyebrow: "", title: "Writing", accent: "", description: "" },
    contact: { eyebrow: "", title: "Contact", accent: "", description: "" },
  },
  availabilityText: "",
  isAvailableForWork: false,
  primaryCtaLabel: "View projects",
  secondaryCtaLabel: "View résumé",
  customFaviconUrl: "",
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
  maxSkillCategories: 6,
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
    return normalizeHomepageConfig(JSON.parse(saved));
  } catch {
    return defaultHomepageConfig;
  }
};

export function normalizeHomepageConfig(value: Partial<HomepageConfig> | null | undefined): HomepageConfig {
  value = value && typeof value === "object" ? value : {};
  const config = { ...defaultHomepageConfig };
  for (const key of Object.keys(config) as (keyof HomepageConfig)[]) {
    const candidate = value[key];
    if (key.startsWith("show") && typeof candidate === "boolean") Object.assign(config, { [key]: candidate });
    if (key.startsWith("max") && typeof candidate === "number" && Number.isFinite(candidate)) Object.assign(config, { [key]: Math.max(0, Math.min(24, Math.floor(candidate))) });
    if (key.startsWith("highlighted") && Array.isArray(candidate)) Object.assign(config, { [key]: [...new Set(candidate.filter((id): id is string => typeof id === "string"))] });
  }
  config.customFaviconUrl = typeof value.customFaviconUrl === "string" ? value.customFaviconUrl : "";
  const validOrder = Array.isArray(value.sectionOrder)
    ? value.sectionOrder.filter((id): id is HomepageSectionId => homepageSectionIds.includes(id))
    : [];
  config.sectionOrder = [...new Set([...validOrder, ...homepageSectionIds])];
  const text = (candidate: unknown, fallback: string, limit: number) => typeof candidate === "string"
    ? candidate.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, limit)
    : fallback;
  config.sectionCopy = Object.fromEntries(homepageSectionIds.map((id) => {
    const saved = value.sectionCopy?.[id];
    const defaults = defaultHomepageConfig.sectionCopy[id];
    return [id, {
      eyebrow: text(saved?.eyebrow, defaults.eyebrow, 120),
      title: text(saved?.title, defaults.title, 240),
      accent: text(saved?.accent, defaults.accent, 160),
      description: text(saved?.description, defaults.description, 1600),
    }];
  })) as Record<HomepageSectionId, HomepageSectionCopy>;
  config.availabilityText = text(value.availabilityText, defaultHomepageConfig.availabilityText, 120) || defaultHomepageConfig.availabilityText;
  config.isAvailableForWork = typeof value.isAvailableForWork === "boolean" ? value.isAvailableForWork : defaultHomepageConfig.isAvailableForWork;
  config.primaryCtaLabel = text(value.primaryCtaLabel, defaultHomepageConfig.primaryCtaLabel, 60) || defaultHomepageConfig.primaryCtaLabel;
  config.secondaryCtaLabel = text(value.secondaryCtaLabel, defaultHomepageConfig.secondaryCtaLabel, 60) || defaultHomepageConfig.secondaryCtaLabel;
  return config;
}

function publishConfig(config: HomepageConfig) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("portfolio_homepage_config", JSON.stringify(config));
  } catch { /* The API remains authoritative when browser storage is unavailable. */ }
  window.dispatchEvent(new Event("portfolio_homepage_config_changed"));
}

export async function loadHomepageConfig(): Promise<HomepageConfig> {
  const config = normalizeHomepageConfig(await fetchApi<HomepageConfig>("/settings/homepage"));
  publishConfig(config);
  return config;
}

export async function saveHomepageConfig(config: HomepageConfig): Promise<HomepageConfig> {
  const saved = normalizeHomepageConfig(await fetchApi<HomepageConfig>("/settings/homepage", {
    method: "PUT",
    body: JSON.stringify(normalizeHomepageConfig(config)),
  }));
  publishConfig(saved);
  return saved;
}

export { selectHomepageItems } from "./homepage-selection";

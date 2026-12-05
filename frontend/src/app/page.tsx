"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  Building2,
  CalendarDays,
  Check,
  Copy,
  Download,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import ProjectCardImage from "@/components/ProjectCardImage";
import { ResumeModal } from "@/components/ResumeModal";
import { resolveMediaUrl } from "@/lib/api-client";
import {
  defaultHomepageConfig,
  getHomepageConfig,
  type HomepageConfig,
} from "@/lib/homepageConfig";
import { portfolioService } from "@/services/portfolioService";
import type {
  Achievement,
  BlogPost,
  Category,
  Education,
  Experience,
  Profile,
  Project,
  SkillCategory,
} from "@/types/api";

interface CertificatePreview {
  url: string;
  title: string;
  organization: string;
  date?: string;
  externalUrl?: string;
}

function formatDate(value?: string, options: Intl.DateTimeFormatOptions = { month: "short", year: "numeric" }) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-US", options);
}

function period(start?: string, end?: string, current?: boolean) {
  const from = formatDate(start);
  const to = current || !end ? "Present" : formatDate(end);
  return [from, to].filter(Boolean).join(" — ");
}

let lastConfigStorageValue: string | null | undefined;
let lastConfigSnapshot: HomepageConfig = defaultHomepageConfig;

function getHomepageConfigSnapshot() {
  if (typeof window === "undefined") return defaultHomepageConfig;
  let storageValue: string | null = null;
  try {
    storageValue = window.localStorage.getItem("portfolio_homepage_config");
  } catch {
    return defaultHomepageConfig;
  }
  if (storageValue === lastConfigStorageValue) return lastConfigSnapshot;
  lastConfigStorageValue = storageValue;
  lastConfigSnapshot = getHomepageConfig();
  return lastConfigSnapshot;
}

function subscribeToHomepageConfig(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("portfolio_homepage_config_changed", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("portfolio_homepage_config_changed", onChange);
    window.removeEventListener("storage", onChange);
  };
}

function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="section-heading reveal">
      <div>
        <p className="section-eyebrow"><span />{eyebrow}</p>
        <h2>{title}{accent && <> <em>{accent}</em></>}</h2>
        {description && <p className="section-description">{description}</p>}
      </div>
      {href && linkLabel && (
        <Link className="text-link" href={href}>
          {linkLabel}<ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const config = useSyncExternalStore(
    subscribeToHomepageConfig,
    getHomepageConfigSnapshot,
    () => defaultHomepageConfig,
  );
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skillCategories, setSkillCategories] = useState<SkillCategory[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [blogCategories, setBlogCategories] = useState<Category[]>([]);
  const [activeBlogCategory, setActiveBlogCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState("");
  const [contactForm, setContactForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [contactSending, setContactSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activePreview, setActivePreview] = useState<CertificatePreview | null>(null);
  const [activeAchievementDetail, setActiveAchievementDetail] = useState<Achievement | null>(null);
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>(".reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [loading, config]);

  useEffect(() => {
    const updateTime = () => setCurrentTime(new Date().toLocaleTimeString("en-US", {
      timeZone: "Asia/Dhaka",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }));
    updateTime();
    const interval = window.setInterval(updateTime, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActivePreview(null);
        setActiveAchievementDetail(null);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      const [prof, projs, skills, achs, exps, edus, blogs, cats] = await Promise.all([
        portfolioService.getProfile().catch(() => null),
        portfolioService.getProjects(true).catch(() => []),
        portfolioService.getSkills().catch(() => []),
        portfolioService.getAchievements().catch(() => []),
        portfolioService.getExperiences().catch(() => []),
        portfolioService.getEducation().catch(() => []),
        portfolioService.getBlogPosts().catch(() => []),
        portfolioService.getBlogCategories().catch(() => []),
      ]);
      if (cancelled) return;
      setProfile(prof);
      setProjects(projs);
      setSkillCategories(skills);
      setAchievements(achs);
      setExperiences(exps);
      setEducations(edus);
      setBlogPosts(blogs);
      setBlogCategories(cats);
      setLoading(false);
    }
    loadData();
    return () => { cancelled = true; };
  }, []);

  const openCertificate = (achievement: Achievement, event?: MouseEvent) => {
    event?.stopPropagation();
    const url = achievement.imageUrl || achievement.certificateUrl;
    if (!url) return;
    const isExternal = achievement.certificateUrl && !achievement.imageUrl &&
      !/\.(jpeg|jpg|png|webp|gif)(?:[?#].*)?$/i.test(achievement.certificateUrl);
    if (isExternal) {
      window.open(achievement.certificateUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setActivePreview({
      url,
      title: achievement.title,
      organization: achievement.organization,
      date: formatDate(achievement.date),
      externalUrl: achievement.certificateUrl || undefined,
    });
  };

  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) return;
    setContactSending(true);
    setContactError("");
    try {
      await portfolioService.submitContact(contactForm);
      setContactSent(true);
      setContactForm({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      setContactError(error instanceof Error ? error.message : "Unable to send your message. Please try again.");
    } finally {
      setContactSending(false);
    }
  };

  if (loading) {
    return (
      <div className="portfolio-loading" role="status" aria-live="polite">
        <span className="loading-mark">RI</span>
        <span>Loading portfolio</span>
      </div>
    );
  }

  const name = profile?.name || "Md. Rifatul Islam";
  const title = profile?.title || "Software Engineer";
  const location = profile?.location || "Dhaka, Bangladesh";
  const shortBio = profile?.shortBio || "Software Engineer specializing in enterprise backend systems with ASP.NET Core, EF Core, Clean Architecture, and modern Next.js/React frontends.";
  const aboutText = profile?.longBio || shortBio;
  const email = profile?.email || "rifatul.ism@gmail.com";
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = "mailto:" + email;
    }
  };
  const imageUrl = profile?.profileImageUrl ? resolveMediaUrl(profile.profileImageUrl) : "/avatar.jpg";
  const username = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const highlightedProjects = config.highlightedProjectIds.length
    ? projects.filter((item) => config.highlightedProjectIds.includes(item.id))
    : [];
  const displayedProjects = (highlightedProjects.length ? highlightedProjects : projects).slice(0, config.maxProjects);
  const highlightedExperiences = config.highlightedExperienceIds.length
    ? experiences.filter((item) => config.highlightedExperienceIds.includes(item.id))
    : [];
  const displayedExperiences = (highlightedExperiences.length ? highlightedExperiences : experiences).slice(0, config.maxExperiences);
  const highlightedEducation = config.highlightedEducationIds.length
    ? educations.filter((item) => config.highlightedEducationIds.includes(item.id))
    : [];
  const displayedEducations = (highlightedEducation.length ? highlightedEducation : educations).slice(0, config.maxEducations);
  const highlightedAchievements = config.highlightedAchievementIds.length
    ? achievements.filter((item) => config.highlightedAchievementIds.includes(item.id))
    : [];
  const displayedAchievements = (highlightedAchievements.length ? highlightedAchievements : achievements).slice(0, config.maxAchievements);
  const filteredBlogPosts = activeBlogCategory === "all"
    ? blogPosts
    : blogPosts.filter((item) => item.categoryName?.toLowerCase() === activeBlogCategory.toLowerCase());
  const highlightedPosts = config.highlightedBlogIds.length
    ? filteredBlogPosts.filter((item) => config.highlightedBlogIds.includes(item.id))
    : [];
  const displayedBlogPosts = (highlightedPosts.length ? highlightedPosts : filteredBlogPosts).slice(0, config.maxBlogPosts);
  const highlightedSkillCategories = config.highlightedSkillCategoryIds.length
    ? skillCategories.filter((item) => config.highlightedSkillCategoryIds.includes(item.id))
    : [];
  const displayedSkillCategories = (highlightedSkillCategories.length ? highlightedSkillCategories : skillCategories).slice(0, 4);
  const socialLinks: { label: string; href: string; icon: ReactNode }[] = [];
  if (profile?.githubUrl) socialLinks.push({ label: "GitHub", href: profile.githubUrl, icon: <GithubIcon className="social-icon" /> });
  if (profile?.linkedinUrl) socialLinks.push({ label: "LinkedIn", href: profile.linkedinUrl, icon: <LinkedinIcon className="social-icon" /> });

  return (
    <div className="portfolio-page" id="top">
      {config.showHero && (
        <section className="portfolio-hero">
          <div className="site-wrap hero-layout">
            <div className="hero-copy">
              <p className="hero-eyebrow"><span className="eyebrow-rule" />Portfolio <span className="eyebrow-slash">/</span> {title}</p>
              <h1>Engineering robust backend systems <em>&amp; scalable web apps.</em></h1>
              <p className="hero-intro">{shortBio}</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#projects">View selected work<ArrowDown size={16} aria-hidden="true" /></a>
                <a className="button button-quiet" href="#contact">Contact me<ArrowUpRight size={16} aria-hidden="true" /></a>
                <button className="icon-button resume-trigger" type="button" onClick={() => setIsResumeOpen(true)} aria-label="View resume">
                  <Download size={17} aria-hidden="true" />
                </button>
              </div>
              <div className="hero-index"><span>Scroll to explore</span><span className="index-line" /></div>
            </div>
            <div className="hero-visual reveal">
              <div className="portrait-frame">
                <img src={imageUrl} alt={name} className="portrait-image" />
                <div className="portrait-caption"><span>01 / PROFILE</span><span>{location}</span></div>
              </div>
              <div className="hero-note">
                <span className="note-mark"><Sparkles size={15} aria-hidden="true" /></span>
                <div><strong>{name}</strong><span>{title}</span></div>
                <span className="note-time">{currentTime} <small>BDT</small></span>
              </div>
              <span className="hero-orbit" aria-hidden="true">RI</span>
            </div>
          </div>
          <div className="hero-bottom site-wrap">
            <span>Based in {location}</span>
            <span>Thoughtful engineering · Useful software</span>
            <a href="#about">More about me <ArrowDown size={14} aria-hidden="true" /></a>
          </div>
        </section>
      )}

      {config.showAbout && (
        <section className="content-section about-section" id="about">
          <div className="site-wrap about-layout">
            <div className="about-label reveal"><p className="section-eyebrow"><span />A little introduction</p><span className="about-number">01</span></div>
            <div className="about-content reveal">
              <h2>Good software starts with <em>good questions.</em></h2>
              <p className="about-copy">{aboutText}</p>
              <div className="about-bottom">
                <div className="about-facts">
                  <div><span>Role</span><strong>{title}</strong></div>
                  <div><span>Location</span><strong>{location}</strong></div>
                </div>
                <Link href="/about" className="text-link">Read more about me<ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {config.showProjects && (
        <section className="content-section projects-section" id="projects">
          <div className="site-wrap">
            <SectionHeading eyebrow="Selected work" title="Ideas made" accent="real." description="A selection of projects and experiments from my portfolio." href="/projects" linkLabel="All projects" />
            {displayedProjects.length ? (
              <div className="project-grid">
                {displayedProjects.map((project, index) => (
                  <article className={"project-card reveal" + (index === 0 ? " project-card-featured" : "")} key={project.id}>
                    <div className="project-image-link">
                      <div className="project-image-wrap"><ProjectCardImage thumbnailUrl={project.thumbnailUrl} imageUrls={project.imageUrls || []} title={project.title} /></div>
                      <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
                      <Link href={"/projects/" + project.slug} className="project-arrow" aria-label={"View " + project.title}><ArrowUpRight size={20} aria-hidden="true" /></Link>
                    </div>
                    <div className="project-body">
                      <div className="project-heading"><div><p className="project-kicker">{project.isFeatured ? "Featured project" : "Project"}</p><h3><Link href={"/projects/" + project.slug}>{project.title}</Link></h3></div></div>
                      <p className="project-description">{project.shortDescription || project.fullDescription}</p>
                      <div className="project-footer">
                        <div className="tag-list">{project.technologies?.slice(0, 4).map((tech) => <span className="tech-tag" key={tech}>{tech}</span>)}</div>
                        <div className="project-links">
                          {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={project.title + " on GitHub"}><GithubIcon className="social-icon" /></a>}
                          {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={project.title + " live demo"}><ExternalLink size={16} aria-hidden="true" /></a>}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : <div className="empty-state">Projects will appear here as they are published.</div>}
            <div className="section-end-link"><Link href="/projects" className="button button-outline">Explore all projects<ArrowRight size={16} aria-hidden="true" /></Link></div>
          </div>
        </section>
      )}

      {config.showExperience && experiences.length > 0 && (
        <section className="content-section experience-section" id="experience">
          <div className="site-wrap">
            <SectionHeading eyebrow="Experience" title="The work behind" accent="the work." href="/experience" linkLabel="Full experience" />
            <div className="timeline-list">
              {displayedExperiences.map((item, index) => (
                <article className="timeline-item reveal" key={item.id}>
                  <div className="timeline-marker"><span>{String(index + 1).padStart(2, "0")}</span></div>
                  <div className="timeline-main">
                    <div className="timeline-date">{period(item.startDate, item.endDate, item.currentlyWorking)}</div>
                    <div className="timeline-details"><h3>{item.position}</h3><p className="timeline-organization"><Building2 size={15} aria-hidden="true" />{item.company}{item.employmentType ? <span>· {item.employmentType}</span> : null}</p>{item.description && <p className="timeline-description">{item.description}</p>}{item.technologies && item.technologies.length > 0 && <div className="tag-list">{item.technologies.map((tech) => <span className="tech-tag" key={tech}>{tech}</span>)}</div>}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {config.showEducation && educations.length > 0 && (
        <section className="content-section education-section" id="education">
          <div className="site-wrap">
            <SectionHeading eyebrow="Education" title="Foundations for" accent="what’s next." href="/education" linkLabel="Academic profile" />
            <div className="education-grid">
              {displayedEducations.map((item) => (
                <article className="education-card reveal" key={item.id}>
                  <div className="education-icon"><GraduationCap size={22} aria-hidden="true" /></div>
                  <p className="education-period">{period(item.startDate, item.endDate)}</p>
                  <h3>{item.degree}</h3>
                  {item.fieldOfStudy && <p className="education-field">{item.fieldOfStudy}</p>}
                  <p className="education-school">{item.institution}</p>
                  {item.description && <p className="education-description">{item.description}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {config.showSkills && skillCategories.length > 0 && (
        <section className="content-section skills-section" id="skills">
          <div className="site-wrap">
            <SectionHeading eyebrow="Technical toolkit" title="Tools for" accent="the job." description="Technologies and skills currently represented in my toolkit." href="/skills" linkLabel="All skills" />
            <div className="skills-grid">
              {displayedSkillCategories.map((category, index) => (
                <article className="skill-category reveal" key={category.id}>
                  <div className="skill-category-heading"><span className="skill-index">0{index + 1}</span><h3>{category.name}</h3><span className="skill-count">{category.skills.length} skills</span></div>
                  <div className="skill-list">{category.skills.map((skill) => <div className="skill-row" key={skill.id}><span>{skill.name}</span><span className="skill-level">{skill.proficiency}%</span></div>)}</div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {config.showAchievements && achievements.length > 0 && (
        <section className="content-section recognition-section" id="achievements">
          <div className="site-wrap">
            <SectionHeading eyebrow="Recognition" title="Milestones and" accent="recognition." href="/achievements" linkLabel="All achievements" />
            <div className="recognition-grid">
              {displayedAchievements.map((item, index) => (
                <article className="recognition-card reveal" key={item.id}>
                  <button className="recognition-content" type="button" onClick={() => setActiveAchievementDetail(item)}>
                    <span className="recognition-icon"><Award size={21} aria-hidden="true" /></span>
                    <span className="recognition-number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="recognition-title">{item.title}</span>
                    <span className="recognition-org">{item.organization}</span>
                    {item.date && <span className="recognition-date"><CalendarDays size={14} aria-hidden="true" />{formatDate(item.date)}</span>}
                    {item.description && <span className="recognition-description">{item.description}</span>}
                  </button>
                  {(item.imageUrl || item.certificateUrl) && <button type="button" className="certificate-link" onClick={(event) => openCertificate(item, event)}>View certificate<ArrowUpRight size={14} aria-hidden="true" /></button>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {config.showBlog && blogPosts.length > 0 && (
        <section className="content-section writing-section" id="writing">
          <div className="site-wrap">
            <SectionHeading eyebrow="Notes & writing" title="Ideas worth" accent="sharing." href="/blog" linkLabel="Visit the blog" />
            {blogCategories.length > 0 && <div className="category-filters" aria-label="Filter articles by category"><button type="button" className={activeBlogCategory === "all" ? "filter-chip is-active" : "filter-chip"} onClick={() => setActiveBlogCategory("all")}>All writing</button>{blogCategories.map((category) => <button type="button" className={activeBlogCategory === category.name.toLowerCase() ? "filter-chip is-active" : "filter-chip"} key={category.id} onClick={() => setActiveBlogCategory(category.name.toLowerCase())}>{category.name}</button>)}</div>}
            <div className="writing-list">
              {displayedBlogPosts.map((post, index) => (
                <article className="writing-item reveal" key={post.id}>
                  <span className="writing-number">{String(index + 1).padStart(2, "0")}</span>
                  <div className="writing-meta"><span>{post.categoryName || "Article"}</span><span>{formatDate(post.publishedAt || post.createdAt)}</span></div>
                  <div className="writing-body"><h3><Link href={"/blog/" + post.slug}>{post.title}</Link></h3><p>{post.excerpt}</p></div>
                  <Link className="writing-arrow" href={"/blog/" + post.slug} aria-label={"Read " + post.title}><ArrowUpRight size={20} aria-hidden="true" /></Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {config.showContact && (
        <section className="content-section contact-section" id="contact">
          <div className="site-wrap contact-layout">
            <div className="contact-copy reveal">
              <p className="section-eyebrow"><span />Get in touch</p>
              <h2>Have a good problem to solve? <em>Let’s talk.</em></h2>
              <p className="contact-intro">For project inquiries, collaboration, or a simple hello, send me a message.</p>
              <div className="contact-details">
                <div className="contact-email-row"><Mail size={17} aria-hidden="true" /><a href={"mailto:" + email}>{email}</a><button type="button" onClick={copyEmail} aria-label="Copy email address"><Copy size={15} aria-hidden="true" /></button></div>
                {profile?.phone && <a className="contact-secondary" href={"tel:" + profile.phone}>{profile.phone}</a>}
                <span className="contact-secondary"><MapPin size={15} aria-hidden="true" />{location}</span>
              </div>
              {copiedEmail && <p className="copy-feedback" role="status"><Check size={14} aria-hidden="true" /> Email copied to clipboard</p>}
              <div className="contact-socials">
                {socialLinks.map((item) => <a href={item.href} target="_blank" rel="noopener noreferrer" key={item.label}>{item.icon}{item.label}<ArrowUpRight size={13} aria-hidden="true" /></a>)}
                {profile?.facebookUrl && <a href={profile.facebookUrl} target="_blank" rel="noopener noreferrer">Facebook<ArrowUpRight size={13} aria-hidden="true" /></a>}
                {profile?.twitterUrl && <a href={profile.twitterUrl} target="_blank" rel="noopener noreferrer">X / Twitter<ArrowUpRight size={13} aria-hidden="true" /></a>}
                {profile?.websiteUrl && <a href={profile.websiteUrl} target="_blank" rel="noopener noreferrer">Website<ArrowUpRight size={13} aria-hidden="true" /></a>}
              </div>
            </div>
            <div className="contact-form-panel reveal">
              {contactSent ? (
                <div className="form-success"><span><Check size={24} aria-hidden="true" /></span><h3>Message sent.</h3><p>Thank you for reaching out. I’ll be in touch.</p><button type="button" className="text-link" onClick={() => setContactSent(false)}>Send another message<ArrowRight size={15} aria-hidden="true" /></button></div>
              ) : (
                <form onSubmit={handleContactSubmit} className="contact-form">
                  <div className="form-header"><span>01 — MESSAGE</span><span>Usually reply by email</span></div>
                  {contactError && <p className="form-error" role="alert">{contactError}</p>}
                  <div className="form-row"><label>Name<input type="text" autoComplete="name" required value={contactForm.name} onChange={(event) => setContactForm({ ...contactForm, name: event.target.value })} placeholder="Your name" /></label><label>Email<input type="email" autoComplete="email" required value={contactForm.email} onChange={(event) => setContactForm({ ...contactForm, email: event.target.value })} placeholder="you@example.com" /></label></div>
                  <label>Subject <span className="optional-label">(optional)</span><input type="text" value={contactForm.subject} onChange={(event) => setContactForm({ ...contactForm, subject: event.target.value })} placeholder="What’s this about?" /></label>
                  <label>Message<textarea required rows={5} value={contactForm.message} onChange={(event) => setContactForm({ ...contactForm, message: event.target.value })} placeholder="Tell me a little about it…" /></label>
                  <button type="submit" className="button button-primary submit-button" disabled={contactSending}>{contactSending ? "Sending message…" : "Send message"}<ArrowUpRight size={16} aria-hidden="true" /></button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="portfolio-bottom site-wrap"><span>{username}</span><span>Dhaka local time · {currentTime || "—"}</span><a href="#top">Back to top <ArrowUpRight size={14} aria-hidden="true" /></a></div>

      {activePreview && (
        <div className="portfolio-modal-backdrop" role="presentation" onClick={() => setActivePreview(null)}>
          <div className="certificate-modal" role="dialog" aria-modal="true" aria-labelledby="certificate-title" onClick={(event) => event.stopPropagation()}>
            <div className="modal-heading"><div><h2 id="certificate-title">{activePreview.title}</h2><p>{activePreview.organization}{activePreview.date ? " · " + activePreview.date : ""}</p></div><div className="modal-actions">{activePreview.externalUrl && <a href={activePreview.externalUrl} target="_blank" rel="noopener noreferrer" aria-label="Open certificate link"><ExternalLink size={17} aria-hidden="true" /></a>}<button type="button" onClick={() => setActivePreview(null)} aria-label="Close certificate"><X size={19} aria-hidden="true" /></button></div></div>
            <img src={activePreview.url} alt={activePreview.title} />
          </div>
        </div>
      )}

      {activeAchievementDetail && (
        <div className="portfolio-modal-backdrop" role="presentation" onClick={() => setActiveAchievementDetail(null)}>
          <div className="achievement-modal" role="dialog" aria-modal="true" aria-labelledby="achievement-title" onClick={(event) => event.stopPropagation()}>
            <div className="modal-heading"><div><p className="section-eyebrow"><span />{activeAchievementDetail.organization}</p><h2 id="achievement-title">{activeAchievementDetail.title}</h2></div><button type="button" onClick={() => setActiveAchievementDetail(null)} aria-label="Close achievement details"><X size={19} aria-hidden="true" /></button></div>
            {activeAchievementDetail.date && <p className="education-period">{formatDate(activeAchievementDetail.date, { month: "long", year: "numeric" })}</p>}
            <p className="achievement-full-description">{activeAchievementDetail.description || ""}</p>
            <div className="modal-footer">{(activeAchievementDetail.imageUrl || activeAchievementDetail.certificateUrl) && <button type="button" className="button button-primary" onClick={() => { const item = activeAchievementDetail; setActiveAchievementDetail(null); openCertificate(item); }}>View certificate<ArrowUpRight size={15} aria-hidden="true" /></button>}{activeAchievementDetail.certificateUrl && <a className="text-link" href={activeAchievementDetail.certificateUrl} target="_blank" rel="noopener noreferrer">Verification link<ExternalLink size={15} aria-hidden="true" /></a>}</div>
          </div>
        </div>
      )}

      <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} resumeUrl={profile?.resumeUrl} name={profile?.name || name} />
    </div>
  );
}

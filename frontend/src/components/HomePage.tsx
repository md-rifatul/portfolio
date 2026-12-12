"use client";

import { Fragment, useEffect, useRef, useState, useTransition, type FormEvent, type MouseEvent, type ReactNode } from "react";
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
  Code2,
  Terminal,
  X,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import ProjectCardImage from "@/components/ProjectCardImage";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
const ResumeModal = dynamic(() => import("@/components/ResumeModal").then((module) => module.ResumeModal));
import { resolveMediaUrl } from "@/lib/api-client";
import { getVisibleHomepageConfig } from "@/lib/portfolio-content";
import {
  selectHomepageItems,
  type HomepageConfig,
  type HomepageSectionId,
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

function PortfolioModal({ children, label, onClose }: { children: ReactNode; label: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { dialog?.close(); document.body.style.overflow = previous; };
  }, []);
  return <dialog ref={ref} className="native-portfolio-dialog" aria-labelledby={label} onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>{children}</dialog>;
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
        {eyebrow && <p className="section-eyebrow"><span />{eyebrow}</p>}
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

export interface HomePageData {
  config: HomepageConfig;
  profile: Profile | null;
  projects: Project[];
  skillCategories: SkillCategory[];
  achievements: Achievement[];
  experiences: Experience[];
  educations: Education[];
  blogPosts: BlogPost[];
  blogCategories: Category[];
  dataUnavailable: boolean;
}

export default function HomePage({ initialData }: { initialData: HomePageData }) {
  const { profile, projects, skillCategories, achievements, experiences, educations, blogPosts, blogCategories } = initialData;
  const config = initialData.config;
  const copy = config.sectionCopy;
  const router = useRouter();
  const recoveryAttempts = useRef(0);
  const [recovering, startRecovery] = useTransition();
  useEffect(() => {
    if (!initialData.dataUnavailable) {
      recoveryAttempts.current = 0;
      return;
    }
    if (recovering || recoveryAttempts.current >= 3) return;

    // A first visit can arrive while the API is starting. Recover without
    // requiring a reload, with bounded retries and no background/offline polling.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      if (!navigator.onLine || document.visibilityState !== "visible") return;
      timer = setTimeout(() => {
        recoveryAttempts.current += 1;
        startRecovery(() => router.refresh());
      }, [3000, 8000, 20000][recoveryAttempts.current]);
    };
    schedule();
    window.addEventListener("online", schedule);
    window.addEventListener("offline", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("online", schedule);
      window.removeEventListener("offline", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [initialData.dataUnavailable, recovering, router]);
  useEffect(() => {
    const update = (event: Event) => {
      if (event instanceof StorageEvent && event.key !== "portfolio_homepage_config") return;
      router.refresh();
    };
    window.addEventListener("portfolio_homepage_config_changed", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("portfolio_homepage_config_changed", update);
      window.removeEventListener("storage", update);
    };
  }, [router]);
  const [activeBlogCategory, setActiveBlogCategory] = useState("all");
  const [contactForm, setContactForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [contactSending, setContactSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activePreview, setActivePreview] = useState<CertificatePreview | null>(null);
  const [activeAchievementDetail, setActiveAchievementDetail] = useState<Achievement | null>(null);
  const [isResumeOpen, setIsResumeOpen] = useState(false);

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
      await portfolioService.submitContact({ name: contactForm.name.trim(), email: contactForm.email.trim(), subject: contactForm.subject.trim(), message: contactForm.message.trim() });
      setContactSent(true);
      setContactForm({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      setContactError(error instanceof Error ? error.message : "Unable to send your message. Please try again.");
    } finally {
      setContactSending(false);
    }
  };

  const name = profile?.name?.trim() || "";
  const title = profile?.title?.trim() || "";
  const location = profile?.location?.trim() || "";
  const shortBio = profile?.shortBio?.trim() || "";
  const aboutText = profile?.longBio || shortBio;
  const email = profile?.email?.trim() || "";
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = "mailto:" + email;
    }
  };
  const imageUrl = profile?.profileImageUrl ? resolveMediaUrl(profile.profileImageUrl) : "";
  const displayedProjects = selectHomepageItems(projects, config.highlightedProjectIds, config.maxProjects);
  const displayedExperiences = selectHomepageItems(experiences, config.highlightedExperienceIds, config.maxExperiences);
  const displayedEducations = selectHomepageItems(educations, config.highlightedEducationIds, config.maxEducations);
  const displayedAchievements = selectHomepageItems(achievements, config.highlightedAchievementIds, config.maxAchievements);
  const displayedSkillCategories = selectHomepageItems(skillCategories, config.highlightedSkillCategoryIds, config.maxSkillCategories);
  const selectedPosts = selectHomepageItems(blogPosts, config.highlightedBlogIds, config.maxBlogPosts);
  const visible = getVisibleHomepageConfig(config, profile, { projects: displayedProjects.length, experiences: displayedExperiences.length, educations: displayedEducations.length, skillCategories: displayedSkillCategories.length, achievements: displayedAchievements.length, blogPosts: selectedPosts.length });
  const displayedBlogPosts = activeBlogCategory === "all" ? selectedPosts : selectedPosts.filter((post) => post.categoryName?.toLowerCase() === activeBlogCategory);
  const socialLinks: { label: string; href: string; icon: ReactNode }[] = [];
  if (profile?.githubUrl) socialLinks.push({ label: "GitHub", href: profile.githubUrl, icon: <GithubIcon className="social-icon" /> });
  if (profile?.linkedinUrl) socialLinks.push({ label: "LinkedIn", href: profile.linkedinUrl, icon: <LinkedinIcon className="social-icon" /> });

  const homepageSections: Record<HomepageSectionId, ReactNode> = {
      hero: visible.showHero && (
        <section className="portfolio-hero" id="hero">
          <div className={`site-wrap hero-layout${imageUrl ? "" : " hero-layout-text"}`}>
            <div className="hero-copy">
              {copy.hero.eyebrow && <p className="hero-eyebrow"><span className="eyebrow-rule" />{copy.hero.eyebrow}</p>}
              {(copy.hero.title || copy.hero.accent || name) && <h1><span className="hero-headline">{copy.hero.title || name}</span>{copy.hero.accent && <em>{copy.hero.accent}</em>}</h1>}
              {title && <p className="hero-role"><Code2 size={17} aria-hidden="true" />{title}</p>}
              {(copy.hero.description || shortBio) && <p className="hero-intro">{copy.hero.description || shortBio}</p>}
              <div className="hero-actions">
                {visible.showProjects && <a className="button button-primary" href="#projects">{config.primaryCtaLabel}<ArrowUpRight size={17} aria-hidden="true" /></a>}
                {profile?.resumeUrl && <button className="button button-quiet" type="button" onClick={() => setIsResumeOpen(true)}>{config.secondaryCtaLabel}<Download size={16} aria-hidden="true" /></button>}
              </div>
              {config.availabilityText && <div className={`hero-availability ${config.isAvailableForWork ? "is-available" : ""}`}><span className="status-dot" /><span>{config.availabilityText}</span></div>}
              {socialLinks.length > 0 && <div className="hero-socials">{socialLinks.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`${name} on ${social.label}`}>{social.icon}<span>{social.label}</span><ArrowUpRight size={13} aria-hidden="true" /></a>)}</div>}
            </div>
            {imageUrl && <div className="hero-visual reveal">
              <div className="portrait-frame">
                <Image src={imageUrl} alt={name ? `${name} — profile portrait` : "Profile portrait"} className="portrait-image" fill sizes="(max-width: 760px) 80vw, 420px" preload unoptimized />
                {location && <div className="portrait-caption"><MapPin size={13} aria-hidden="true" /><span>{location}</span></div>}
              </div>
              {(title || location) && <div className="hero-note">
                <span className="note-mark"><Terminal size={18} aria-hidden="true" /></span>
                <div>{title && <strong>{title}</strong>}{location && <span>{location}</span>}</div>
              </div>}
              <span className="hero-orbit" aria-hidden="true"><Code2 size={28} /></span>
              <span className="hero-spark" aria-hidden="true"><Sparkles size={34} /></span>
            </div>}
          </div>
          {(location || displayedSkillCategories.length > 0 || visible.showAbout) && <div className="hero-bottom site-wrap">
            {location && <span>{location}</span>}
            <span className="hero-stack">{displayedSkillCategories.flatMap(category => category.skills).slice(0, 5).map((skill, index) => <Fragment key={skill.id}>{index > 0 && <i />}<span>{skill.name}</span></Fragment>)}</span>
            {visible.showAbout && <a href="#about">About <ArrowDown size={14} aria-hidden="true" /></a>}
          </div>}
        </section>
      ),

      about: visible.showAbout && (
        <section className="content-section about-section" id="about">
          <div className="site-wrap about-layout">
            <div className="about-label reveal">{copy.about.eyebrow && <p className="section-eyebrow"><span />{copy.about.eyebrow}</p>}<span className="about-number" aria-hidden="true">01</span></div>
            <div className="about-content reveal">
              <h2>{copy.about.title} {copy.about.accent && <em>{copy.about.accent}</em>}</h2>
              <p className="about-copy">{copy.about.description || aboutText}</p>
              <div className="about-bottom">
                <div className="about-facts">
                  {title && <div><span>Role</span><strong>{title}</strong></div>}
                  {location && <div><span>Location</span><strong>{location}</strong></div>}
                </div>
                <Link href="/about" className="text-link">More about me<ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </section>
      ),

      projects: visible.showProjects && (
        <section className="content-section projects-section" id="projects">
          <div className="site-wrap">
            <SectionHeading {...copy.projects} href="/projects" linkLabel="All projects" />
            {displayedProjects.length ? (
              <div className="project-grid">
                {displayedProjects.map((project, index) => (
                  <article className={"project-card reveal" + (index === 0 ? " project-card-featured" : "")} key={project.id}>
                    <div className="project-image-link">
                      <ProjectCardImage thumbnailUrl={project.thumbnailUrl} imageUrls={project.imageUrls || []} title={project.title} />
                      <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
                    </div>
                    <div className="project-body">
                      <div className="project-heading"><div><p className="project-kicker">{project.isFeatured ? "Featured project" : "Project"}</p><h3><Link href={"/projects/" + project.slug}>{project.title}</Link></h3></div><Link href={"/projects/" + project.slug} className="project-arrow" aria-label={"View " + project.title}><ArrowUpRight size={20} aria-hidden="true" /></Link></div>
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
      ),

      experience: config.showExperience && displayedExperiences.length > 0 && (
        <section className="content-section experience-section" id="experience">
          <div className="site-wrap">
            <SectionHeading {...copy.experience} href="/experience" linkLabel="Full experience" />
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
      ),

      education: config.showEducation && displayedEducations.length > 0 && (
        <section className="content-section education-section" id="education">
          <div className="site-wrap">
            <SectionHeading {...copy.education} href="/education" linkLabel="Academic profile" />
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
      ),

      skills: config.showSkills && displayedSkillCategories.length > 0 && (
        <section className="content-section skills-section" id="skills">
          <div className="site-wrap">
            <SectionHeading {...copy.skills} href="/skills" linkLabel="All skills" />
            <div className="skills-grid">
              {displayedSkillCategories.map((category, index) => (
                <article className="skill-category reveal" key={category.id}>
                  <div className="skill-category-heading"><span className="skill-index">0{index + 1}</span><h3>{category.name}</h3><span className="skill-count">{category.skills.length} skills</span></div>
                  <ul className="skill-tags" aria-label={`${category.name} skills`}>{category.skills.map((skill) => <li className="skill-tag" key={skill.id}>{skill.name}</li>)}</ul>
                </article>
              ))}
            </div>
          </div>
        </section>
      ),

      achievements: config.showAchievements && displayedAchievements.length > 0 && (
        <section className="content-section recognition-section" id="achievements">
          <div className="site-wrap">
            <SectionHeading {...copy.achievements} href="/achievements" linkLabel="All achievements" />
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
      ),

      blog: config.showBlog && selectedPosts.length > 0 && (
        <section className="content-section writing-section" id="writing">
          <div className="site-wrap">
            <SectionHeading {...copy.blog} href="/blog" linkLabel="Visit the blog" />
            {blogCategories.length > 0 && <div className="category-filters" aria-label="Filter articles by category"><button type="button" className={activeBlogCategory === "all" ? "filter-chip is-active" : "filter-chip"} onClick={() => setActiveBlogCategory("all")}>All writing</button>{blogCategories.map((category) => <button type="button" className={activeBlogCategory === category.name.toLowerCase() ? "filter-chip is-active" : "filter-chip"} key={category.id} onClick={() => setActiveBlogCategory(category.name.toLowerCase())}>{category.name}</button>)}</div>}
            {displayedBlogPosts.length === 0 && <p className="writing-empty" role="status">No featured articles in this category yet.</p>}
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
      ),

      contact: visible.showContact && (
        <section className="content-section contact-section" id="contact">
          <div className="site-wrap contact-layout">
            <div className="contact-copy reveal">
              {copy.contact.eyebrow && <p className="section-eyebrow"><span />{copy.contact.eyebrow}</p>}
              <h2>{copy.contact.title} {copy.contact.accent && <em>{copy.contact.accent}</em>}</h2>
              {copy.contact.description && <p className="contact-intro">{copy.contact.description}</p>}
              <div className="contact-details">
                {email && <div className="contact-email-row"><Mail size={17} aria-hidden="true" /><a href={"mailto:" + email}>{email}</a><button type="button" onClick={copyEmail} aria-label="Copy email address"><Copy size={15} aria-hidden="true" /></button></div>}
                {profile?.phone && <a className="contact-secondary" href={"tel:" + profile.phone}>{profile.phone}</a>}
                {location && <span className="contact-secondary"><MapPin size={15} aria-hidden="true" />{location}</span>}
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
                  <div className="form-header"><span>MESSAGE</span></div>
                  {contactError && <p className="form-error" role="alert">{contactError}</p>}
                  <div className="form-row"><label>Name<input name="name" type="text" autoComplete="name" maxLength={100} required value={contactForm.name} onChange={(event) => setContactForm({ ...contactForm, name: event.target.value })} placeholder="Your name" /></label><label>Email<input name="email" type="email" autoComplete="email" required value={contactForm.email} onChange={(event) => setContactForm({ ...contactForm, email: event.target.value })} placeholder="you@example.com" /></label></div>
                  <label>Subject<input name="subject" type="text" required maxLength={200} value={contactForm.subject} onChange={(event) => setContactForm({ ...contactForm, subject: event.target.value })} placeholder="What’s this about?" /></label>
                  <label>Message<textarea name="message" required minLength={10} rows={5} value={contactForm.message} onChange={(event) => setContactForm({ ...contactForm, message: event.target.value })} placeholder="Tell me a little about it…" /></label>
                  <button type="submit" className="button button-primary submit-button" disabled={contactSending}>{contactSending ? "Sending message…" : "Send message"}<ArrowUpRight size={16} aria-hidden="true" /></button>
                </form>
              )}
            </div>
          </div>
        </section>
      ),
  };

  return (
    <div className="portfolio-page" id="top">
      {initialData.dataUnavailable && <p className="data-notice" role="status">Some portfolio content is temporarily unavailable. Please try again shortly.</p>}
      {config.sectionOrder.some(section => Boolean(homepageSections[section])) ? config.sectionOrder.map(section => <Fragment key={section}>{homepageSections[section]}</Fragment>) : <section className="portfolio-empty site-wrap"><span className="portfolio-empty-mark" aria-hidden="true"><Code2 size={30} strokeWidth={1.4} /></span><p className="section-eyebrow">PORTFOLIO</p><h1>{initialData.dataUnavailable ? "Unable to load portfolio." : "Content is on its way."}</h1><p>{initialData.dataUnavailable ? "Please try again shortly." : "This portfolio has no published content yet."}</p>{initialData.dataUnavailable && <button type="button" className="button button-outline" onClick={() => router.refresh()}>Try again<ArrowRight size={16} aria-hidden="true" /></button>}</section>}

      {activePreview && (
        <PortfolioModal label="certificate-title" onClose={() => setActivePreview(null)}>
          <div className="certificate-modal">
            <div className="modal-heading"><div><h2 id="certificate-title">{activePreview.title}</h2><p>{activePreview.organization}{activePreview.date ? " · " + activePreview.date : ""}</p></div><div className="modal-actions">{activePreview.externalUrl && <a href={activePreview.externalUrl} target="_blank" rel="noopener noreferrer" aria-label="Open certificate link"><ExternalLink size={17} aria-hidden="true" /></a>}<button type="button" onClick={() => setActivePreview(null)} aria-label="Close certificate"><X size={19} aria-hidden="true" /></button></div></div>
            {/* Certificate images keep their original resolution for legibility. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={resolveMediaUrl(activePreview.url)} alt={activePreview.title} />
          </div>
        </PortfolioModal>
      )}

      {activeAchievementDetail && (
        <PortfolioModal label="achievement-title" onClose={() => setActiveAchievementDetail(null)}>
          <div className="achievement-modal">
            <div className="modal-heading"><div><p className="section-eyebrow"><span />{activeAchievementDetail.organization}</p><h2 id="achievement-title">{activeAchievementDetail.title}</h2></div><button type="button" onClick={() => setActiveAchievementDetail(null)} aria-label="Close achievement details"><X size={19} aria-hidden="true" /></button></div>
            {activeAchievementDetail.date && <p className="education-period">{formatDate(activeAchievementDetail.date, { month: "long", year: "numeric" })}</p>}
            <p className="achievement-full-description">{activeAchievementDetail.description || ""}</p>
            <div className="modal-footer">{(activeAchievementDetail.imageUrl || activeAchievementDetail.certificateUrl) && <button type="button" className="button button-primary" onClick={() => { const item = activeAchievementDetail; setActiveAchievementDetail(null); openCertificate(item); }}>View certificate<ArrowUpRight size={15} aria-hidden="true" /></button>}{activeAchievementDetail.certificateUrl && <a className="text-link" href={activeAchievementDetail.certificateUrl} target="_blank" rel="noopener noreferrer">Verification link<ExternalLink size={15} aria-hidden="true" /></a>}</div>
          </div>
        </PortfolioModal>
      )}

      {isResumeOpen && profile?.resumeUrl && <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} resumeUrl={profile.resumeUrl} name={name} />}
    </div>
  );
}

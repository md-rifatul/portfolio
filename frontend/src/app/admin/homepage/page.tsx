"use client";

import { useEffect, useState, type ComponentType } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpRight, Award, BookOpen, Briefcase, Check, ChevronDown, Code2, Eye, FolderGit2, GraduationCap, Info, LayoutTemplate, Loader2, Mail, Palette, RefreshCw, RotateCcw, Save, Search, Settings2, Sparkles, User } from "lucide-react";
import { defaultHomepageConfig, loadHomepageConfig, saveHomepageConfig, type HomepageConfig, type HomepageSectionId } from "@/lib/homepageConfig";
import { portfolioService } from "@/services/portfolioService";

type ToggleKey = "showHero" | "showAbout" | "showExperience" | "showEducation" | "showProjects" | "showSkills" | "showAchievements" | "showBlog" | "showContact";
type LimitKey = "maxProjects" | "maxExperiences" | "maxEducations" | "maxAchievements" | "maxBlogPosts" | "maxSkillCategories";
type SelectionKey = "highlightedProjectIds" | "highlightedExperienceIds" | "highlightedEducationIds" | "highlightedAchievementIds" | "highlightedBlogIds" | "highlightedSkillCategoryIds";
type ContentItem = { id: string; title: string; subtitle: string };
type Section = { id: HomepageSectionId; key: ToggleKey; label: string; description: string; icon: ComponentType<{ size?: number; strokeWidth?: number }>; limit?: LimitKey; selection?: SelectionKey; href: string };
const sections: Section[] = [
  { id: "hero", key: "showHero", label: "Introduction", description: "Your opening words and first impression.", icon: Sparkles, href: "/admin/profile" },
  { id: "about", key: "showAbout", label: "About you", description: "The person behind the work.", icon: User, href: "/admin/profile" },
  { id: "projects", key: "showProjects", label: "Selected work", description: "Make your best projects the focal point.", icon: FolderGit2, limit: "maxProjects", selection: "highlightedProjectIds", href: "/admin/projects" },
  { id: "experience", key: "showExperience", label: "Experience", description: "Your professional journey, thoughtfully told.", icon: Briefcase, limit: "maxExperiences", selection: "highlightedExperienceIds", href: "/admin/experience" },
  { id: "education", key: "showEducation", label: "Education", description: "The foundations of your craft.", icon: GraduationCap, limit: "maxEducations", selection: "highlightedEducationIds", href: "/admin/education" },
  { id: "skills", key: "showSkills", label: "Tools & technologies", description: "The skills you bring to the table.", icon: Code2, limit: "maxSkillCategories", selection: "highlightedSkillCategoryIds", href: "/admin/skills" },
  { id: "achievements", key: "showAchievements", label: "Achievements", description: "A little recognition for the journey.", icon: Award, limit: "maxAchievements", selection: "highlightedAchievementIds", href: "/admin/achievements" },
  { id: "blog", key: "showBlog", label: "From the journal", description: "Ideas, lessons and things worth sharing.", icon: BookOpen, limit: "maxBlogPosts", selection: "highlightedBlogIds", href: "/admin/blog" },
  { id: "contact", key: "showContact", label: "Let’s connect", description: "Leave the door open to new possibilities.", icon: Mail, href: "/admin/profile" },
];

function TextFields({ section, config, onChange }: { section: Section; config: HomepageConfig; onChange: (next: HomepageConfig) => void }) {
  const copy = config.sectionCopy[section.id];
  const update = (key: keyof typeof copy, value: string) => onChange({ ...config, sectionCopy: { ...config.sectionCopy, [section.id]: { ...copy, [key]: value } } });
  return <div className="studio-copy-fields">
    <div className="studio-field"><label htmlFor={`${section.id}-eyebrow`}>Small heading <span>Optional</span></label><input id={`${section.id}-eyebrow`} maxLength={120} value={copy.eyebrow} onChange={event => update("eyebrow", event.target.value)} placeholder={section.id === "hero" ? "Leave empty for your personal greeting" : "A short introduction"} /></div>
    <div className="studio-field"><label htmlFor={`${section.id}-title`}>Main heading</label><textarea id={`${section.id}-title`} rows={section.id === "hero" ? 3 : 2} maxLength={240} value={copy.title} onChange={event => update("title", event.target.value)} aria-describedby={section.id === "hero" ? "hero-title-hint" : undefined} />{section.id === "hero" && <small id="hero-title-hint">Use a new line to create a deliberate break in your headline.</small>}</div>
    <div className="studio-field"><label htmlFor={`${section.id}-accent`}>Highlighted words <span>Optional</span></label><input id={`${section.id}-accent`} maxLength={160} value={copy.accent} onChange={event => update("accent", event.target.value)} placeholder="A little emphasis" /></div>
    <div className="studio-field"><label htmlFor={`${section.id}-description`}>Supporting text <span>Optional</span></label><textarea id={`${section.id}-description`} rows={3} maxLength={1600} value={copy.description} onChange={event => update("description", event.target.value)} placeholder={section.id === "hero" || section.id === "about" ? "Leave empty to use the biography from your profile" : "Set the scene in a few words…"} /><small>{copy.description.length.toLocaleString()} / 1,600 characters</small></div>
  </div>;
}

function FeaturedPicker({ section, config, items, onChange }: { section: Section; config: HomepageConfig; items: ContentItem[]; onChange: (next: HomepageConfig) => void }) {
  const [search, setSearch] = useState("");
  const selectionKey = section.selection!;
  const selected = config[selectionKey];
  const knownSelected = selected.map(id => items.find(item => item.id === id)).filter((item): item is ContentItem => Boolean(item));
  const toggle = (id: string) => onChange({ ...config, [selectionKey]: selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id] });
  const move = (id: string, offset: number) => {
    const next = [...selected]; const from = next.indexOf(id); const target = from + offset;
    if (from < 0 || target < 0 || target >= next.length) return;
    [next[from], next[target]] = [next[target], next[from]];
    onChange({ ...config, [selectionKey]: next });
  };
  const filtered = items.filter(item => `${item.title} ${item.subtitle}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="admin-item-picker studio-picker">
    <div className="admin-picker-heading"><span>{items.length} available {section.id === "skills" ? "categories" : "items"}</span><button type="button" disabled={!selected.length} onClick={() => onChange({ ...config, [selectionKey]: [] })}>Use automatic selection</button></div>
    {selected.filter(id => !items.some(item => item.id === id)).map(id => <div key={id} className="admin-picker-unavailable"><span>A selected item is unavailable. Its place is preserved.</span><button type="button" onClick={() => toggle(id)} aria-label="Remove unavailable selection">×</button></div>)}
    {knownSelected.length > 0 && <div className="admin-selection-order">{knownSelected.map(item => <div key={item.id}><b>{selected.indexOf(item.id) + 1}.</b><span>{item.title}</span><button type="button" disabled={selected.indexOf(item.id) === 0} onClick={() => move(item.id, -1)} aria-label={`Move ${item.title} up`}><ArrowUp size={13} /></button><button type="button" disabled={selected.indexOf(item.id) === selected.length - 1} onClick={() => move(item.id, 1)} aria-label={`Move ${item.title} down`}><ArrowDown size={13} /></button></div>)}</div>}
    <div className="admin-picker-search"><Search size={15} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Find an item…" aria-label={`Search ${section.label}`} /></div>
    <div className="admin-picker-items">{filtered.map(item => <label className="admin-picker-item" key={item.id}><input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} /><span>{item.title}<small>{item.subtitle}</small></span>{selected.includes(item.id) && <b className="admin-picker-order">{selected.indexOf(item.id) + 1}</b>}</label>)}{!filtered.length && <p className="admin-empty-small">{items.length ? "No items match your search." : "Add published content to feature it here."}</p>}</div>
    <Link href={section.href} className="admin-text-link studio-collection-link">Manage this collection <ArrowUpRight size={14} /></Link>
  </div>;
}

function SectionEditor({ section, index, total, config, items, onChange, onMove }: { section: Section; index: number; total: number; config: HomepageConfig; items: ContentItem[]; onChange: (next: HomepageConfig) => void; onMove: (id: HomepageSectionId, offset: number) => void }) {
  const [expanded, setExpanded] = useState(section.id === "hero");
  const [pickerOpen, setPickerOpen] = useState(false);
  const Icon = section.icon;
  const enabled = config[section.key];
  const selected = section.selection ? config[section.selection] : [];
  return <article id={`editor-${section.id}`} className={`admin-section-card studio-section ${enabled ? "" : "is-hidden"} ${expanded ? "is-expanded" : ""}`}>
    <div className="admin-section-top">
      <span className="admin-section-index">{String(index + 1).padStart(2, "0")}</span>
      <span className="admin-section-icon"><Icon size={20} strokeWidth={1.6} /></span>
      <button type="button" className="studio-section-heading" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls={`content-${section.id}`}><span className="admin-section-title"><strong>{section.label}</strong><small>{section.description}</small></span><ChevronDown size={16} className="studio-expand-icon" /></button>
      <div className="studio-reorder"><button type="button" disabled={index === 0} onClick={() => onMove(section.id, -1)} aria-label={`Move ${section.label} section up`}><ArrowUp size={13} /></button><button type="button" disabled={index === total - 1} onClick={() => onMove(section.id, 1)} aria-label={`Move ${section.label} section down`}><ArrowDown size={13} /></button></div>
      <button type="button" role="switch" aria-label={`Show ${section.label} on homepage`} aria-checked={enabled} className="admin-toggle" onClick={() => onChange({ ...config, [section.key]: !enabled })}><span /></button>
    </div>
    {expanded && <div id={`content-${section.id}`} className="studio-section-content">
      <div className="studio-content-label"><Settings2 size={14} /><span>SECTION CONTENT</span><span className={`studio-visibility ${enabled ? "is-visible" : ""}`}>{enabled ? "Visible on homepage" : "Hidden from homepage"}</span></div>
      <TextFields section={section} config={config} onChange={onChange} />
      {section.limit && <div className="studio-curation"><div className="admin-count-row"><label htmlFor={section.limit}>{section.id === "skills" ? "Categories to display" : "Items to display"}</label><input id={section.limit} type="number" min={0} max={24} step={1} value={config[section.limit]} onChange={event => onChange({ ...config, [section.limit as LimitKey]: Math.min(24, Math.max(0, Math.trunc(Number(event.target.value) || 0))) })} /><button className="admin-featured-expand" type="button" onClick={() => setPickerOpen(!pickerOpen)} aria-expanded={pickerOpen} aria-controls={`picker-${section.id}`}>{selected.length ? `${selected.length} selected` : "Choose featured items"}<ChevronDown size={14} /></button></div><p className="admin-featured-summary">{selected.length ? "Your selection appears in this order, up to the display limit." : "Published content is selected automatically. Choose specific items to curate this section."}</p>{pickerOpen && <div id={`picker-${section.id}`}><FeaturedPicker section={section} config={config} items={items} onChange={onChange} /></div>}</div>}
      {!section.limit && <Link href={section.href} className="admin-text-link studio-collection-link">Edit {section.id === "contact" ? "contact details" : "profile & portrait"} <ArrowUpRight size={14} /></Link>}
    </div>}
  </article>;
}

function IdentityEditor({ config, onChange }: { config: HomepageConfig; onChange: (next: HomepageConfig) => void }) {
  return <div className="studio-identity">
    <section className="admin-panel studio-settings-panel"><div className="studio-settings-heading"><span className="studio-settings-icon"><Sparkles size={21} /></span><div><h2>A warm welcome.</h2><p>Set the tone for your next conversation.</p></div></div><div className="studio-availability-row"><div><label htmlFor="availability-switch">Available for opportunities</label><p>Show your availability indicator in the introduction.</p></div><button id="availability-switch" type="button" role="switch" aria-checked={config.isAvailableForWork} className="admin-toggle" onClick={() => onChange({ ...config, isAvailableForWork: !config.isAvailableForWork })}><span /></button></div><div className="studio-field"><label htmlFor="availability-text">Availability message</label><input id="availability-text" value={config.availabilityText} maxLength={120} onChange={event => onChange({ ...config, availabilityText: event.target.value })} placeholder="Open to meaningful opportunities" /></div><div className="studio-identity-preview"><i className={config.isAvailableForWork ? "is-available" : ""} /><span>{config.availabilityText || "Your availability message"}</span><span>Preview</span></div></section>
    <section className="admin-panel studio-settings-panel"><div className="studio-settings-heading"><span className="studio-settings-icon"><ArrowUpRight size={22} /></span><div><h2>Give visitors a next step.</h2><p>Personalize the buttons in your introduction.</p></div></div><div className="studio-copy-fields"><div className="studio-field"><label htmlFor="primary-cta">Project button label</label><input id="primary-cta" value={config.primaryCtaLabel} maxLength={60} onChange={event => onChange({ ...config, primaryCtaLabel: event.target.value })} /></div><div className="studio-field"><label htmlFor="secondary-cta">Résumé button label</label><input id="secondary-cta" value={config.secondaryCtaLabel} maxLength={60} onChange={event => onChange({ ...config, secondaryCtaLabel: event.target.value })} /></div></div><p className="studio-settings-note">Your project button leads to selected work. Your résumé button opens the CV set in your profile.</p></section>
    <section className="studio-profile-callout"><span><User size={23} strokeWidth={1.5} /></span><div><h2>The details that make it yours.</h2><p>Your name, portrait, biography, social links and résumé all come from your profile.</p></div><Link href="/admin/profile" className="admin-button admin-button-light">Edit profile <ArrowUpRight size={15} /></Link></section>
  </div>;
}

export default function HomepageEditorPage() {
  const [config, setConfig] = useState<HomepageConfig>(defaultHomepageConfig);
  const [savedConfig, setSavedConfig] = useState<HomepageConfig>(defaultHomepageConfig);
  const [items, setItems] = useState<Partial<Record<SelectionKey, ContentItem[]>>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"sections" | "identity">("sections");
  const [notice, setNotice] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const dirty = JSON.stringify(config) !== JSON.stringify(savedConfig);
  const orderedSections = config.sectionOrder.map(id => sections.find(section => section.id === id)!).filter(Boolean);
  const visibleCount = sections.filter(section => config[section.key]).length;

  const load = async () => {
    setLoading(true); setNotice(null);
    const [settings, projects, experiences, education, achievements, blog, skills] = await Promise.allSettled([
      loadHomepageConfig(), portfolioService.getProjects(), portfolioService.getExperiences(), portfolioService.getEducation(), portfolioService.getAchievements(), portfolioService.getBlogPosts(), portfolioService.getSkills(),
    ]);
    if (settings.status === "fulfilled") { setConfig(settings.value); setSavedConfig(settings.value); setReady(true); }
    else setNotice({ type: "error", text: "Your homepage settings couldn’t be loaded. Reload to reconnect before making changes." });
    setItems({
      highlightedProjectIds: projects.status === "fulfilled" ? projects.value.filter(item => item.isPublished).map(item => ({ id: item.id, title: item.title, subtitle: item.technologies.join(" · ") })) : [],
      highlightedExperienceIds: experiences.status === "fulfilled" ? experiences.value.map(item => ({ id: item.id, title: item.position, subtitle: item.company })) : [],
      highlightedEducationIds: education.status === "fulfilled" ? education.value.map(item => ({ id: item.id, title: item.degree, subtitle: item.institution })) : [],
      highlightedAchievementIds: achievements.status === "fulfilled" ? achievements.value.map(item => ({ id: item.id, title: item.title, subtitle: item.organization })) : [],
      highlightedBlogIds: blog.status === "fulfilled" ? blog.value.filter(item => item.isPublished).map(item => ({ id: item.id, title: item.title, subtitle: item.categoryName })) : [],
      highlightedSkillCategoryIds: skills.status === "fulfilled" ? skills.value.map(item => ({ id: item.id, title: item.name, subtitle: `${item.skills.length} skills` })) : [],
    });
    if (settings.status === "fulfilled" && [projects, experiences, education, achievements, blog, skills].some(result => result.status === "rejected")) setNotice({ type: "error", text: "Some collections couldn’t load. Your saved selections are preserved. Reload to see all content." });
    setLoading(false);
  };
  useEffect(() => { void Promise.resolve().then(load); }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const changeConfig = (next: HomepageConfig) => { setConfig(next); setNotice(null); };
  const moveSection = (id: HomepageSectionId, offset: number) => {
    const next = [...config.sectionOrder]; const from = next.indexOf(id); const target = from + offset;
    if (from < 0 || target < 0 || target >= next.length) return;
    [next[from], next[target]] = [next[target], next[from]];
    changeConfig({ ...config, sectionOrder: next });
  };
  const publish = async () => {
    if (!ready || saving || !dirty) return;
    setSaving(true); setNotice(null);
    try {
      const saved = await saveHomepageConfig(config);
      setConfig(saved); setSavedConfig(saved);
      setNotice({ type: "success", text: "Published. Your homepage now shows these changes to every visitor." });
    } catch (error) { setNotice({ type: "error", text: error instanceof Error ? error.message : "Changes couldn’t be saved. Please try again." }); }
    finally { setSaving(false); }
  };
  const discard = () => { setConfig(savedConfig); setNotice(null); };

  return <div className="homepage-studio">
    <div className="admin-page-heading studio-page-heading"><div><p className="admin-eyebrow">YOUR WEBSITE, YOUR WAY</p><h1>Homepage studio<span className="admin-orange">.</span></h1><p>A thoughtful space for your work, your words, and your story.</p></div><Link href="/" target="_blank" rel="noopener noreferrer" className="admin-button admin-button-light"><Eye size={15} />View live site <ArrowUpRight size={14} /></Link></div>
    <div className="studio-overview-strip"><div><span className="studio-overview-icon"><LayoutTemplate size={19} strokeWidth={1.6} /></span><span><strong>Your story starts here.</strong><small>Every detail is yours to shape.</small></span></div><p><strong>{visibleCount}</strong> <span>of {sections.length} sections visible</span></p><span className={`studio-save-state ${dirty ? "is-dirty" : ""}`}><i />{dirty ? "Unpublished changes" : "All changes published"}</span></div>
    {notice && <div role={notice.type === "error" ? "alert" : "status"} className={`admin-alert admin-alert-${notice.type}`}><span>{notice.type === "success" && <Check size={15} style={{ display: "inline", marginRight: 7 }} />}{notice.text}</span>{notice.type === "error" && <button type="button" disabled={dirty || saving} onClick={() => void load()}><RefreshCw size={14} />Reload</button>}</div>}
    {loading ? <div className="admin-session" style={{ minHeight: 400 }}><span className="admin-spinner" /><p>Gathering your content…</p></div> : !ready ? <div className="admin-panel admin-empty-small">Settings are unavailable. Use Reload to reconnect to your portfolio.</div> : <>
      <div className="studio-tabs" aria-label="Homepage editor views"><button type="button" aria-pressed={tab === "sections"} onClick={() => setTab("sections")}><LayoutTemplate size={16} />Sections & content<span>{sections.length}</span></button><button type="button" aria-pressed={tab === "identity"} onClick={() => setTab("identity")}><Palette size={16} />Finishing touches</button><button type="button" className="studio-reset" onClick={() => changeConfig({ ...defaultHomepageConfig, customFaviconUrl: config.customFaviconUrl })} disabled={saving}><RotateCcw size={13} />Restore defaults</button></div>
      <div className="admin-editor-layout"><fieldset disabled={saving} className="admin-editor-sections"><legend className="sr-only">{tab === "sections" ? "Homepage sections and content" : "Homepage finishing touches"}</legend>{tab === "sections" ? <><p className="studio-editor-instruction">Use the arrows to arrange your page. Open a section to edit its words and featured content.</p>{orderedSections.map((section, index) => <SectionEditor key={section.id} section={section} index={index} total={orderedSections.length} config={config} items={section.selection ? items[section.selection] || [] : []} onChange={changeConfig} onMove={moveSection} />)}</> : <IdentityEditor config={config} onChange={changeConfig} />}</fieldset>
        <aside className="admin-editor-aside studio-aside"><div className="admin-panel"><p className="admin-eyebrow">THE BIG PICTURE</p><h2>Your homepage, in order.</h2><div className="studio-page-map" aria-label="Homepage section order">{orderedSections.map((section, index) => <div key={section.id} className={`studio-map-section ${config[section.key] ? "" : "is-hidden"}`}><span>{String(index + 1).padStart(2, "0")}</span><section.icon size={14} /><span>{section.label}</span>{config[section.key] ? <i /> : <small>Off</small>}</div>)}</div><div className="studio-map-caption"><Eye size={13} /><span>Published settings are visible to everyone.</span></div><Link href="/" target="_blank" rel="noopener noreferrer" className="admin-button admin-button-dark studio-live-link">Open live homepage <ArrowUpRight size={15} /></Link></div><div className="admin-editor-tip"><Info size={19} /><h3>Make room for your best work.</h3><p>Choose exactly what to feature, arrange it in your own order, and set a display limit. An empty selection uses automatic ordering. A limit of 0 hides that collection.</p></div></aside>
      </div>
      <div className="admin-editor-bottom studio-publish-bar"><div className="studio-publish-status"><span className={dirty ? "is-dirty" : ""}>{dirty ? <span className="studio-dirty-dot" /> : <Check size={16} />}</span><div><strong>{dirty ? "Ready when you are." : "Your homepage is up to date."}</strong><p>{dirty ? "Publish your changes to make them live." : "Your latest changes are visible to visitors."}</p></div></div><div className="admin-editor-actions"><button type="button" className="admin-button admin-button-light" disabled={!dirty || saving} onClick={discard}>Discard changes</button><button type="button" className="admin-button admin-button-orange" disabled={!dirty || saving} onClick={() => void publish()}>{saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}{saving ? "Publishing…" : "Publish changes"}</button></div></div>
    </>}
  </div>;
}

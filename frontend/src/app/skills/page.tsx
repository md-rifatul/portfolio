"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import type { SkillCategory } from "@/types/api";
import { Code2 } from "lucide-react";

export default function SkillsPage() {
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    let active = true;
    portfolioService.getSkills().then(value => {
      if (active) setCategories(value.filter(category => category.skills.some(skill => skill.name?.trim())));
    }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  const filtered = activeCategory === "all" ? categories : categories.filter(category => category.id === activeCategory);
  return <div className="inner-page"><div className="site-wrap">
    <div className="secondary-page-heading"><p className="section-eyebrow"><span />Toolkit</p><h1>Skills & technologies</h1><p className="secondary-page-description">The languages, frameworks, and tools I work with.</p></div>
    {categories.length > 0 && <div className="secondary-skill-filters" aria-label="Filter skills by category">
      <button type="button" aria-pressed={activeCategory === "all"} onClick={() => setActiveCategory("all")}>All categories</button>
      {categories.map(category => <button type="button" key={category.id} aria-pressed={activeCategory === category.id} onClick={() => setActiveCategory(category.id)}>{category.name}</button>)}
    </div>}
    {loading ? <p className="secondary-empty" role="status">Loading skills…</p> : error ? <div className="secondary-empty" role="alert"><h2>Skills temporarily unavailable</h2><p>Please try again in a moment.</p><button className="button button-outline" onClick={() => { setError(false); setLoading(true); setAttempt(value => value + 1); }}>Try again</button></div> : !filtered.length ? <p className="secondary-empty">Skills have not been published yet.</p> : <div className="secondary-skill-grid">
      {filtered.map((category, index) => <section className="secondary-skill-category" key={category.id}>
        <div className="secondary-skill-category-heading"><span><Code2 size={20} strokeWidth={1.6} /></span><span className="secondary-skill-index">{String(index + 1).padStart(2, "0")}</span></div>
        <h2>{category.name}</h2>
        <ul className="secondary-skill-tags" aria-label={category.name}>{category.skills.filter(skill => skill.name?.trim()).map(skill => <li key={skill.id}>{skill.name}</li>)}</ul>
      </section>)}
    </div>}
  </div></div>;
}

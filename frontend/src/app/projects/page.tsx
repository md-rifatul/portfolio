"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import type { Project } from "@/types/api";
import { ArrowUpRight, Code2, Search, ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/ui/Icons";
import ProjectCardImage from "@/components/ProjectCardImage";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTech, setSelectedTech] = useState("all");

  useEffect(() => {
    let cancelled = false;
    portfolioService.getProjects()
      .then(data => { if (!cancelled) setProjects(data.filter(project => project.isPublished)); })
      .catch(() => { if (!cancelled) setLoadError(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [retryKey]);

  const allTechnologies = Array.from(new Set(projects.flatMap(project => project.technologies || []))).filter(Boolean);
  const query = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(query)
      || project.shortDescription.toLowerCase().includes(query)
      || project.technologies?.some(technology => technology.toLowerCase().includes(query));
    const matchesTech = selectedTech === "all"
      || project.technologies?.some(technology => technology.toLowerCase() === selectedTech.toLowerCase());
    return matchesSearch && matchesTech;
  });

  return <div className="inner-page projects-page"><div className="site-wrap">
    <header className="secondary-page-heading">
      <p className="section-eyebrow"><span />Engineering portfolio</p>
      <h1>Software & architecture <span>projects</span></h1>
      <p className="section-description">Published work, with project details and the technologies behind it.</p>
    </header>

    {projects.length > 0 && <div className="collection-project-toolbar">
      <label className="collection-project-search">
        <Search size={18} aria-hidden="true" />
        <input type="search" aria-label="Search projects" placeholder="Search projects or technologies…" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} />
      </label>
      {allTechnologies.length > 0 && <div className="collection-project-filters" aria-label="Filter projects by technology">
        <button type="button" aria-pressed={selectedTech === "all"} onClick={() => setSelectedTech("all")}>All projects <span>{projects.length}</span></button>
        {allTechnologies.slice(0, 6).map(technology => <button type="button" key={technology} aria-pressed={selectedTech === technology} onClick={() => setSelectedTech(technology)}>{technology}</button>)}
      </div>}
    </div>}

    {loading ? <div className="collection-project-grid" role="status" aria-label="Loading projects">
      {[1, 2].map(index => <div className="collection-project-card collection-project-skeleton" key={index}><div className="skeleton-shimmer" /><div className="skeleton-shimmer" /><div className="skeleton-shimmer" /></div>)}
    </div> : loadError ? <div className="secondary-empty" role="alert">
      <h2>Projects temporarily unavailable</h2><p>Please try again in a moment.</p>
      <button type="button" className="button button-outline" onClick={() => { setLoading(true); setLoadError(false); setRetryKey(value => value + 1); }}>Try again</button>
    </div> : !filteredProjects.length ? <div className="secondary-empty" role="status">
      <Code2 size={32} className="collection-empty-icon" aria-hidden="true" />
      <h2>No projects found</h2>
      <p>{projects.length ? "No projects match your search. Try another keyword or clear the filters." : "Projects have not been published yet."}</p>
      {projects.length > 0 && <button type="button" className="button button-outline" onClick={() => { setSearchQuery(""); setSelectedTech("all"); }}>Clear filters</button>}
    </div> : <>
      <p className="collection-result-count" role="status">{filteredProjects.length} {filteredProjects.length === 1 ? "project" : "projects"}{query || selectedTech !== "all" ? " found" : " in the collection"}</p>
      <div className="collection-project-grid">
        {filteredProjects.map(project => <article key={project.id} className="collection-project-card group">
          <ProjectCardImage thumbnailUrl={project.thumbnailUrl} imageUrls={project.imageUrls} title={project.title} />
          <div className="collection-project-body">
            {project.technologies?.length > 0 && <div className="collection-project-tags">
              {project.technologies.slice(0, 3).map(technology => <span key={technology}>{technology}</span>)}
              {project.technologies.length > 3 && <span className="collection-project-more">+{project.technologies.length - 3}</span>}
            </div>}
            <h2><Link href={`/projects/${project.slug}`}>{project.title}</Link></h2>
            <p className="collection-project-description">{project.shortDescription}</p>
            <div className="collection-project-footer">
              <Link href={`/projects/${project.slug}`} className="collection-project-detail">View project<ArrowUpRight size={17} aria-hidden="true" /></Link>
              <div className="collection-project-links">
                {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.title} repository`} title="View repository"><GithubIcon className="social-icon" /></a>}
                {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} live demo`} title="Live demo"><ExternalLink size={17} /></a>}
              </div>
            </div>
          </div>
        </article>)}
      </div>
    </>}
  </div></div>;
}

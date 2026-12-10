"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import type { Experience } from "@/types/api";
import { Calendar, Building2 } from "lucide-react";

const formatDate = (date: string) => new Date(date).toLocaleDateString("en-US", { month: "short", year: "numeric" });

export default function ExperiencePage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    portfolioService.getExperiences()
      .then(value => { if (active) setExperiences(value); })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retryKey]);

  return <div className="inner-page experience-page"><div className="site-wrap">
    <header className="secondary-page-heading">
      <p className="section-eyebrow"><span />Career history</p>
      <h1>Professional <span>experience</span></h1>
      <p className="section-description">Professional roles, responsibilities, and the work behind them.</p>
    </header>

    {loading ? <div className="career-loading" role="status" aria-label="Loading experience"><div className="skeleton-shimmer" /><div className="skeleton-shimmer" /></div>
      : loadError ? <div className="secondary-empty" role="alert"><h2>Experience temporarily unavailable</h2><p>Please try again in a moment.</p><button type="button" className="button button-outline" onClick={() => { setLoading(true); setLoadError(false); setRetryKey(value => value + 1); }}>Try again</button></div>
      : !experiences.length ? <p className="secondary-empty">Work experience has not been published yet.</p>
      : <ol className="career-list">
        {experiences.map(experience => <li className="career-entry" key={experience.id}>
          <div className="career-period">
            <Calendar size={15} aria-hidden="true" />
            <p><time dateTime={experience.startDate}>{formatDate(experience.startDate)}</time><span aria-hidden="true"> — </span>{experience.currentlyWorking || !experience.endDate ? "Present" : <time dateTime={experience.endDate}>{formatDate(experience.endDate)}</time>}</p>
          </div>
          <article className="career-card">
            <div className="career-card-header">
              {(experience.employmentType?.trim() || experience.currentlyWorking) && <div className="career-badges">
                {experience.employmentType?.trim() && <span>{experience.employmentType}</span>}
                {experience.currentlyWorking && <span className="career-current"><i aria-hidden="true" />Current role</span>}
              </div>}
              <h2>{experience.position}</h2>
              <p className="career-company"><Building2 size={17} aria-hidden="true" /><span>{experience.company}</span></p>
            </div>
            {experience.description?.trim() && <p className="career-description">{experience.description}</p>}
            {experience.technologies?.length > 0 && <div className="career-stack"><span>Technologies</span><ul aria-label="Technologies used">{experience.technologies.map(technology => <li key={technology}>{technology}</li>)}</ul></div>}
          </article>
        </li>)}
      </ol>}
  </div></div>;
}

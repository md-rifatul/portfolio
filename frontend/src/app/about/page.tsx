"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { resolveMediaUrl } from "@/lib/api-client";
import type { Profile } from "@/types/api";
import { Mail, Phone, MapPin, ArrowUpRight, Eye } from "lucide-react";
import { ResumeModal } from "@/components/ResumeModal";
import { hasContactContent } from "@/lib/portfolio-content";

export default function AboutPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [failedImage, setFailedImage] = useState("");

  useEffect(() => {
    let active = true;
    portfolioService.getProfile().then(value => { if (active) setProfile(value); })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  const hasProfile = profile && [profile.name, profile.title, profile.shortBio, profile.longBio, profile.profileImageUrl, profile.email, profile.phone, profile.location, profile.resumeUrl].some(value => value?.trim());
  const portrait = profile?.profileImageUrl?.trim();
  const biography = profile?.longBio?.trim() || profile?.shortBio?.trim();
  return <div className="inner-page"><div className="site-wrap">
    <div className="secondary-page-heading"><p className="section-eyebrow"><span />Profile</p><h1>About</h1></div>
    {loading ? <p className="secondary-empty" role="status">Loading profile…</p> : error ? <div className="secondary-empty" role="alert"><h2>Profile temporarily unavailable</h2><p>Please try again in a moment.</p><button className="button button-outline" onClick={() => { setError(false); setLoading(true); setAttempt(value => value + 1); }}>Try again</button></div> : !hasProfile ? <p className="secondary-empty">Profile details have not been published yet.</p> : <div className={`secondary-profile-grid ${portrait && portrait !== failedImage ? "has-portrait" : ""}`}>
      {portrait && portrait !== failedImage && <div className="secondary-profile-portrait">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={resolveMediaUrl(portrait)} alt={profile.name?.trim() || "Profile portrait"} width={600} height={720} decoding="async" onError={() => setFailedImage(portrait)} />
      </div>}
      <div className="secondary-profile-content">
        {profile.name?.trim() && <h2>{profile.name}</h2>}
        {profile.title?.trim() && <p className="secondary-profile-role">{profile.title}</p>}
        {biography && <p className="secondary-profile-biography">{biography}</p>}
        {[profile.email, profile.phone, profile.location].some(value => value?.trim()) && <div className="secondary-profile-details">
          {profile.email?.trim() && <a href={`mailto:${profile.email}`}><Mail size={17} /><span>{profile.email}</span></a>}
          {profile.phone?.trim() && <a href={`tel:${profile.phone}`}><Phone size={17} /><span>{profile.phone}</span></a>}
          {profile.location?.trim() && <p><MapPin size={17} /><span>{profile.location}</span></p>}
        </div>}
        <div className="secondary-profile-actions">
          {profile.resumeUrl?.trim() && <button type="button" className="button button-primary" onClick={() => setIsResumeOpen(true)}>View résumé<Eye size={16} /></button>}
          {hasContactContent(profile) && <Link href="/contact" className="text-link">Get in touch<ArrowUpRight size={16} /></Link>}
        </div>
      </div>
    </div>}
    {profile?.resumeUrl?.trim() && <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} resumeUrl={profile.resumeUrl} name={profile.name} />}
  </div></div>;
}

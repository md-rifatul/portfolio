/* eslint-disable @next/next/no-img-element -- Admin previews display images from user-selected external hosts. */
"use client";

import type { ChangeEvent } from "react";
import { ExternalLink, FileText, Image as ImageIcon, Loader2, Trash2, Upload } from "lucide-react";
import { resolveMediaUrl } from "@/lib/api-client";

interface ImageAssetFieldProps {
  label: string;
  url?: string | null;
  disabled?: boolean;
  uploading?: boolean;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove?: () => void;
  accept?: string;
}

export function ImageAssetField({ label, url, disabled = false, uploading = false, onFileChange, onRemove, accept = "image/*" }: ImageAssetFieldProps) {
  return (
    <div className="admin-media-field">
      <div className="admin-media-preview">
        {url ? <img src={resolveMediaUrl(url)} alt={label + " preview"} /> : <ImageIcon size={22} strokeWidth={1.5} aria-hidden="true" />}
      </div>
      <div className="admin-media-copy">
        <strong>{label}</strong>
        <span>{uploading ? "Uploading image…" : url ? "Image selected" : "No image selected"}</span>
      </div>
      <div className="admin-media-actions">
        <label className="admin-media-button admin-media-button-primary">
          {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
          {uploading ? "Uploading" : url ? "Replace" : "Upload"}
          <input type="file" accept={accept} disabled={disabled || uploading} onChange={onFileChange} />
        </label>
        {url && onRemove && (
          <button className="admin-media-button admin-media-button-remove" type="button" disabled={disabled} onClick={onRemove}>
            <Trash2 size={15} /> Remove
          </button>
        )}
      </div>
    </div>
  );
}

interface DocumentAssetFieldProps {
  label: string;
  url?: string | null;
  disabled?: boolean;
  uploading?: boolean;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove?: () => void;
  fileLabel?: string;
}

export function DocumentAssetField({ label, url, disabled = false, uploading = false, onFileChange, onRemove, fileLabel = "Upload file" }: DocumentAssetFieldProps) {
  return (
    <div className="admin-document-field">
      <span className="admin-document-icon"><FileText size={19} strokeWidth={1.6} /></span>
      <div className="admin-media-copy">
        <strong>{label}</strong>
        <span>{uploading ? "Uploading file…" : url ? "File ready" : "No file selected"}</span>
      </div>
      <div className="admin-media-actions">
        {url && <a className="admin-media-button admin-media-button-secondary" href={resolveMediaUrl(url)} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Open</a>}
        <label className="admin-media-button admin-media-button-primary">
          {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
          {uploading ? "Uploading" : fileLabel}
          <input type="file" accept=".pdf,application/pdf" disabled={disabled || uploading} onChange={onFileChange} />
        </label>
        {url && onRemove && <button className="admin-media-button admin-media-button-remove" type="button" disabled={disabled} onClick={onRemove}><Trash2 size={15} /> Remove</button>}
      </div>
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, Toggle, inputClass } from "@/components/admin/ui";

export type ProjectInput = {
  name: string;
  summary: string;
  description: string;
  role: string | null;
  techStack: string[];
  highlights: string[];
  repoUrl: string;
  liveUrl: string | null;
  published: boolean;
  featured: boolean;
};

export function ProjectForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel,
}: {
  initial?: Partial<ProjectInput>;
  onSubmit: (values: ProjectInput) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}) {
  const [values, setValues] = useState({
    name: initial?.name ?? "",
    summary: initial?.summary ?? "",
    description: initial?.description ?? "",
    role: initial?.role ?? "",
    techStack: initial?.techStack?.join(", ") ?? "",
    highlights: initial?.highlights?.join("\n") ?? "",
    repoUrl: initial?.repoUrl ?? "",
    liveUrl: initial?.liveUrl ?? "",
    published: initial?.published ?? true,
    featured: initial?.featured ?? false,
  });
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) =>
    setValues((v) => ({ ...v, [key]: value }));
  const split = (text: string, by: string) =>
    text.split(by).map((s) => s.trim()).filter(Boolean);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    await onSubmit({
      ...values,
      liveUrl: values.liveUrl.trim() || null,
      techStack: split(values.techStack, ","),
      highlights: split(values.highlights, "\n"),
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <input required className={inputClass} value={values.name} onChange={(e) => set("name", e.target.value)} />
        </Field>
        <Field label="Your role (optional)">
          <input className={inputClass} value={values.role} onChange={(e) => set("role", e.target.value)} />
        </Field>
      </div>
      <Field label="Summary" hint="One sentence, shown on the project card.">
        <textarea required rows={2} className={inputClass} value={values.summary} onChange={(e) => set("summary", e.target.value)} />
      </Field>
      <Field label="Description" hint="Shown on the project's own page.">
        <textarea required rows={5} className={inputClass} value={values.description} onChange={(e) => set("description", e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Repository link">
          <input required type="url" className={inputClass} value={values.repoUrl} onChange={(e) => set("repoUrl", e.target.value)} />
        </Field>
        <Field label="Live link (optional)">
          <input type="url" className={inputClass} value={values.liveUrl} onChange={(e) => set("liveUrl", e.target.value)} />
        </Field>
      </div>
      <Field label="Tech stack" hint="Separate with commas.">
        <input className={inputClass} placeholder="Laravel, PHP, MySQL" value={values.techStack} onChange={(e) => set("techStack", e.target.value)} />
      </Field>
      <Field label="Highlights" hint="One per line.">
        <textarea rows={4} className={inputClass} value={values.highlights} onChange={(e) => set("highlights", e.target.value)} />
      </Field>
      <div className="flex flex-wrap gap-x-6">
        <Toggle label="Visible on site" checked={values.published} onChange={(v) => set("published", v)} />
        <Toggle label="Show on home page" checked={values.featured} onChange={(v) => set("featured", v)} />
      </div>
      <div className="flex justify-end gap-2 border-t border-[var(--surface-border)] pt-4">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary" busy={saving}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

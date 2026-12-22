"use client";

import { useState, type FormEvent } from "react";
import type { Profile } from "@prisma/client";
import { githubAvatarUrl } from "@/lib/github";
import { api, errorMessage } from "@/components/admin/api";
import { Button, Field, inputClass, useToast } from "@/components/admin/ui";

export function ProfileForm({
  profile,
  onSaved,
}: {
  profile: Profile;
  onSaved: (profile: Profile) => void;
}) {
  const [values, setValues] = useState({
    name: profile.name,
    role: profile.role,
    tagline: profile.tagline,
    bio: profile.bio,
    githubUsername: profile.githubUsername,
    contactEmail: profile.contactEmail,
    location: profile.location ?? "",
  });
  const [avatarMode, setAvatarMode] = useState<"github" | "custom">(
    profile.avatarSource === "CUSTOM" ? "custom" : "github"
  );
  const [customAvatarUrl, setCustomAvatarUrl] = useState(
    profile.avatarSource === "CUSTOM" ? profile.avatarUrl : ""
  );
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const previewUrl =
    avatarMode === "github"
      ? githubAvatarUrl(values.githubUsername || profile.githubUsername)
      : customAvatarUrl || profile.avatarUrl;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api<Profile>("/api/profile", "PATCH", {
        ...values,
        githubUrl: `https://github.com/${values.githubUsername}`,
        avatarMode,
        avatarUrl: avatarMode === "custom" ? customAvatarUrl : undefined,
      });
      onSaved(updated);
      toast("Profile saved");
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid max-w-2xl gap-5">
      <div className="flex items-center gap-4">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[var(--surface-border)] bg-[var(--bg-subtle)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary external URL, not known ahead of time */}
          <img
            src={previewUrl}
            alt="Profile preview"
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.visibility = "hidden";
            }}
          />
        </div>
        <div className="flex flex-col gap-1.5 text-xs">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              className="accent-[var(--color-accent-500)]"
              name="avatarMode"
              checked={avatarMode === "github"}
              onChange={() => setAvatarMode("github")}
            />
            Sync from GitHub avatar (updates automatically)
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              className="accent-[var(--color-accent-500)]"
              name="avatarMode"
              checked={avatarMode === "custom"}
              onChange={() => setAvatarMode("custom")}
            />
            Use a custom image URL
          </label>
          {avatarMode === "custom" && (
            <input
              type="url"
              placeholder="https://..."
              className={`${inputClass} mt-1`}
              value={customAvatarUrl}
              onChange={(e) => setCustomAvatarUrl(e.target.value)}
            />
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name">
          <input
            required
            className={inputClass}
            value={values.name}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
          />
        </Field>
        <Field label="Role / headline">
          <input
            required
            className={inputClass}
            value={values.role}
            onChange={(e) => setValues((v) => ({ ...v, role: e.target.value }))}
          />
        </Field>
      </div>

      <Field label="Intro" hint="The first sentence becomes the big heading on your home page. The rest goes underneath.">
        <textarea
          required
          rows={3}
          className={inputClass}
          value={values.tagline}
          onChange={(e) => setValues((v) => ({ ...v, tagline: e.target.value }))}
        />
      </Field>

      <Field label="Bio">
        <textarea
          required
          rows={6}
          className={inputClass}
          value={values.bio}
          onChange={(e) => setValues((v) => ({ ...v, bio: e.target.value }))}
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="GitHub username">
          <input
            required
            className={inputClass}
            value={values.githubUsername}
            onChange={(e) =>
              setValues((v) => ({ ...v, githubUsername: e.target.value }))
            }
          />
        </Field>
        <Field label="Contact email">
          <input
            required
            type="email"
            className={inputClass}
            value={values.contactEmail}
            onChange={(e) =>
              setValues((v) => ({ ...v, contactEmail: e.target.value }))
            }
          />
        </Field>
      </div>

      <Field label="Location (optional)">
        <input
          className={inputClass}
          value={values.location}
          onChange={(e) => setValues((v) => ({ ...v, location: e.target.value }))}
        />
      </Field>

      <div className="mt-1 flex items-center gap-3">
        <Button type="submit" variant="primary" busy={saving}>
          Save profile
        </Button>
      </div>
    </form>
  );
}

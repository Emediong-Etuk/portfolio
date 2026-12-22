"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import clsx from "clsx";
import type { Service, Skill } from "@prisma/client";
import { api, errorMessage } from "@/components/admin/api";
import { Button, IconButton, cardClass, inputClass, useToast } from "@/components/admin/ui";

export type Content = {
  services: Pick<Service, "id" | "title" | "description">[];
  skills: Pick<Skill, "id" | "name" | "category">[];
};

let nextKey = 0;
const newId = () => `new-${nextKey++}`;

export function ContentForm({ content, onSaved }: { content: Content; onSaved: (content: Content) => void }) {
  const toast = useToast();
  const [services, setServices] = useState(content.services);
  const [skills, setSkills] = useState(content.skills);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify({ services, skills }) !== JSON.stringify(content);

  function moveService(from: number, to: number) {
    setServices((all) => {
      const next = [...all];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  }

  async function save() {
    setSaving(true);
    try {
      await api("/api/admin/content", "PUT", { services, skills });
      onSaved({ services, skills });
      toast("Services and skills saved");
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h2 className="font-display text-base font-semibold">Services</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">Shown on the home and About pages.</p>
        <div className="mt-4 grid gap-3">
          {services.map((service, i) => {
            const update = (change: Partial<typeof service>) =>
              setServices((all) => all.map((s) => (s.id === service.id ? { ...s, ...change } : s)));
            return (
              <div key={service.id} className={clsx(cardClass, "flex items-start gap-2 p-3")}>
                <div className="grid flex-1 gap-2">
                  <input
                    aria-label="Service title"
                    placeholder="Title"
                    className={clsx(inputClass, "font-medium")}
                    value={service.title}
                    onChange={(e) => update({ title: e.target.value })}
                  />
                  <textarea
                    aria-label="Service description"
                    placeholder="What you offer"
                    rows={2}
                    className={inputClass}
                    value={service.description}
                    onChange={(e) => update({ description: e.target.value })}
                  />
                </div>
                <div className="flex flex-col">
                  <IconButton label="Move up" disabled={i === 0} onClick={() => moveService(i, i - 1)}>
                    <ArrowUp size={14} />
                  </IconButton>
                  <IconButton label="Move down" disabled={i === services.length - 1} onClick={() => moveService(i, i + 1)}>
                    <ArrowDown size={14} />
                  </IconButton>
                  <IconButton
                    label={`Remove ${service.title || "service"}`}
                    onClick={() => setServices((all) => all.filter((s) => s.id !== service.id))}
                  >
                    <X size={14} />
                  </IconButton>
                </div>
              </div>
            );
          })}
        </div>
        <Button
          className="mt-3"
          onClick={() => setServices((all) => [...all, { id: newId(), title: "", description: "" }])}
        >
          <Plus size={14} /> Add service
        </Button>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <SkillGroup title="Technical skills" category="TECHNICAL" skills={skills} onChange={setSkills} />
        <SkillGroup title="Soft skills" category="SOFT" skills={skills} onChange={setSkills} />
      </section>

      <div className="sticky bottom-0 -mx-1 flex items-center gap-3 border-t border-[var(--surface-border)] bg-[var(--bg)] px-1 py-4">
        <Button variant="primary" busy={saving} disabled={!dirty} onClick={save}>
          Save changes
        </Button>
        {dirty && <span className="text-xs text-[var(--text-muted)]">You have unsaved changes</span>}
      </div>
    </div>
  );
}

function SkillGroup({
  title,
  category,
  skills,
  onChange,
}: {
  title: string;
  category: Skill["category"];
  skills: Content["skills"];
  onChange: (update: (skills: Content["skills"]) => Content["skills"]) => void;
}) {
  const [name, setName] = useState("");
  return (
    <div>
      <h2 className="font-display text-base font-semibold">{title}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {skills
          .filter((s) => s.category === category)
          .map((skill) => (
            <span
              key={skill.id}
              className="flex items-center gap-1 rounded-full border border-[var(--surface-border)] bg-[var(--surface)] py-1 pl-3 pr-1 text-xs"
            >
              {skill.name}
              <button
                type="button"
                aria-label={`Remove ${skill.name}`}
                onClick={() => onChange((all) => all.filter((s) => s.id !== skill.id))}
                className="flex h-6 w-6 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]"
              >
                <X size={12} />
              </button>
            </span>
          ))}
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          onChange((all) => [...all, { id: newId(), name: name.trim(), category }]);
          setName("");
        }}
      >
        <input
          aria-label={`Add to ${title.toLowerCase()}`}
          placeholder="Add a skill"
          className={inputClass}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button type="submit" disabled={!name.trim()}>
          Add
        </Button>
      </form>
    </div>
  );
}

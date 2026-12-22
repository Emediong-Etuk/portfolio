"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import clsx from "clsx";
import type { Project } from "@prisma/client";
import { ProjectCard } from "@/components/project-card";

const MAX_FILTERS = 8;

export function ProjectExplorer({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState("");
  const [tech, setTech] = useState<string | null>(null);

  // Offer the technologies that appear in the most projects.
  const filters = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of projects.flatMap((p) => p.techStack)) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [...counts]
      .filter(([, count]) => count > 1)
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_FILTERS)
      .map(([name]) => name);
  }, [projects]);

  const q = query.trim().toLowerCase();
  const visible = projects.filter(
    (p) =>
      (!tech || p.techStack.includes(tech)) &&
      (!q || [p.name, p.summary, ...p.techStack].some((text) => text.toLowerCase().includes(q)))
  );

  return (
    <>
      <div className="mt-10 flex flex-col gap-4">
        <label className="relative block max-w-md">
          <span className="sr-only">Search projects</span>
          <Search
            size={16}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-faint)]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects"
            className="w-full rounded-full border border-[var(--surface-border)] bg-[var(--surface)] py-2.5 pl-11 pr-4 text-base outline-none transition-colors placeholder:text-[var(--text-faint)] focus:border-[var(--color-accent-400)] sm:text-sm"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by technology">
          {[null, ...filters].map((name) => (
            <button
              key={name ?? "all"}
              type="button"
              aria-pressed={tech === name}
              onClick={() => setTech(name)}
              className={clsx(
                "relative rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                tech === name
                  ? "border-transparent text-white"
                  : "border-[var(--surface-border)] text-[var(--text-muted)] hover:border-[var(--text-faint)] hover:text-[var(--text)]"
              )}
            >
              {tech === name && (
                <motion.span
                  layoutId="project-filter"
                  className="absolute -inset-px rounded-full bg-[var(--color-accent-600)]"
                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                />
              )}
              <span className="relative">{name ?? "All"}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-xs text-[var(--text-muted)]" aria-live="polite">
        {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>

      {/* min-h keeps the page from jumping while a filter narrows the list */}
      <div className="mt-4 min-h-[50vh]">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((project, i) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 8) * 0.03 } }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                transition={{ duration: 0.3 }}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {visible.length === 0 && (
          <div className="py-16 text-center text-sm text-[var(--text-muted)]">
            <p>No projects match that.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setTech(null);
              }}
              className="mt-3 font-medium text-[var(--color-accent-500)] hover:underline"
            >
              Show all projects
            </button>
          </div>
        )}
      </div>
    </>
  );
}

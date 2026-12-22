"use client";

import { useRef, useState } from "react";
import { Reorder, useDragControls } from "framer-motion";
import { ExternalLink, GripVertical, Home, Pencil, Plus, Search, Trash2 } from "lucide-react";
import clsx from "clsx";
import type { Project } from "@prisma/client";
import { api, errorMessage } from "@/components/admin/api";
import { ProjectForm, type ProjectInput } from "@/components/admin/project-form";
import { Button, ConfirmModal, IconButton, Modal, Toggle, cardClass, inputClass, useToast } from "@/components/admin/ui";

type BulkAction = "show" | "hide" | "feature" | "unfeature";

export function ProjectList({
  projects,
  onChange,
  onCreate,
  onRemove,
}: {
  projects: Project[];
  onChange: (update: (projects: Project[]) => Project[]) => void;
  onCreate: (values: ProjectInput) => Promise<boolean>;
  onRemove: (ids: string[]) => Promise<void>;
}) {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [deleting, setDeleting] = useState<string[] | null>(null);
  const savedOrder = useRef(projects.map((p) => p.id).join());

  const q = query.trim().toLowerCase();
  const visible = projects.filter(
    (p) => !q || `${p.name} ${p.summary} ${p.techStack.join(" ")}`.toLowerCase().includes(q)
  );
  const chosen = projects.filter((p) => selected.has(p.id)).map((p) => p.id);

  async function saveOrder(ordered: Project[]) {
    const ids = ordered.map((p) => p.id);
    if (ids.join() === savedOrder.current) return;
    try {
      await api("/api/projects/reorder", "PATCH", { orderedIds: ids });
      savedOrder.current = ids.join();
      toast("Order saved");
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  }

  function moveByKey(id: string, step: -1 | 1) {
    const from = projects.findIndex((p) => p.id === id);
    const to = from + step;
    if (to < 0 || to >= projects.length) return;
    const next = [...projects];
    [next[from], next[to]] = [next[to], next[from]];
    onChange(() => next);
    saveOrder(next);
  }

  async function patch(id: string, values: Partial<ProjectInput>, message: string) {
    try {
      const updated = await api<Project>(`/api/projects/${id}`, "PATCH", values);
      onChange((all) => all.map((p) => (p.id === id ? updated : p)));
      toast(message);
      return true;
    } catch (e) {
      toast(errorMessage(e), "error");
      return false;
    }
  }

  async function bulk(action: BulkAction) {
    const ids = new Set(chosen);
    try {
      await api("/api/projects/bulk", "PATCH", { ids: chosen, action });
      const change = {
        show: { published: true },
        hide: { published: false },
        feature: { featured: true },
        unfeature: { featured: false },
      }[action];
      onChange((all) => all.map((p) => (ids.has(p.id) ? { ...p, ...change } : p)));
      setSelected(new Set());
      toast(`Updated ${ids.size} ${ids.size === 1 ? "project" : "projects"}`);
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-48 flex-1">
          <span className="sr-only">Search projects</span>
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-faint)]" />
          <input
            type="search"
            placeholder="Search projects"
            className={clsx(inputClass, "pl-9")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <Button variant="primary" onClick={() => setEditing("new")}>
          <Plus size={14} /> Add manually
        </Button>
      </div>

      {chosen.length > 0 ? (
        <div className="sticky top-20 z-20 flex flex-wrap items-center gap-1 rounded-xl border border-[var(--color-accent-400)] bg-[var(--surface)] px-3 py-1.5 shadow-lg">
          <span className="mr-2 text-xs font-medium">{chosen.length} selected</span>
          <Button variant="ghost" onClick={() => bulk("show")}>Show</Button>
          <Button variant="ghost" onClick={() => bulk("hide")}>Hide</Button>
          <Button variant="ghost" onClick={() => bulk("feature")}>Add to home page</Button>
          <Button variant="ghost" onClick={() => bulk("unfeature")}>Take off home page</Button>
          <Button variant="ghost" className="!text-red-500" onClick={() => setDeleting(chosen)}>Delete</Button>
          <Button variant="ghost" className="ml-auto" onClick={() => setSelected(new Set())}>Clear</Button>
        </div>
      ) : (
        <p className="flex min-h-9 items-center text-xs text-[var(--text-muted)]">
          {q
            ? "Clear the search to change the order."
            : "Drag to reorder. The first six marked for the home page are shown there."}
        </p>
      )}

      <Reorder.Group
        axis="y"
        values={visible}
        onReorder={(next) => {
          if (!q) onChange(() => next);
        }}
        className="flex flex-col gap-2.5"
      >
        {visible.map((project) => (
          <Row
            key={project.id}
            project={project}
            canDrag={!q}
            selected={selected.has(project.id)}
            onSelect={(on) =>
              setSelected((prev) => {
                const next = new Set(prev);
                if (on) next.add(project.id);
                else next.delete(project.id);
                return next;
              })
            }
            onDrop={() => saveOrder(projects)}
            onMove={(step) => moveByKey(project.id, step)}
            onEdit={() => setEditing(project)}
            onDelete={() => setDeleting([project.id])}
            onPublish={(published) =>
              patch(project.id, { published }, published ? `${project.name} is now visible` : `${project.name} is now hidden`)
            }
            onFeature={() =>
              patch(
                project.id,
                { featured: !project.featured },
                project.featured ? `${project.name} taken off the home page` : `${project.name} added to the home page`
              )
            }
          />
        ))}
      </Reorder.Group>

      {visible.length === 0 && (
        <p className="py-10 text-center text-sm text-[var(--text-muted)]">
          {q ? "No projects match." : "No projects yet. Add one from the GitHub tab."}
        </p>
      )}

      {editing && (
        <Modal title={editing === "new" ? "Add project" : `Edit ${editing.name}`} onClose={() => setEditing(null)}>
          <ProjectForm
            initial={editing === "new" ? undefined : editing}
            submitLabel={editing === "new" ? "Add to site" : "Save changes"}
            onCancel={() => setEditing(null)}
            onSubmit={async (values) => {
              const ok =
                editing === "new" ? await onCreate(values) : await patch(editing.id, values, "Changes saved");
              if (ok) setEditing(null);
            }}
          />
        </Modal>
      )}
      {deleting && (
        <ConfirmModal
          title={
            deleting.length === 1
              ? `Delete ${projects.find((p) => p.id === deleting[0])?.name}?`
              : `Delete ${deleting.length} projects?`
          }
          message="This removes it from your site for good, along with its click history. Your GitHub repositories aren't touched."
          confirmLabel="Delete"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await onRemove(deleting);
            setSelected(new Set());
          }}
        />
      )}
    </div>
  );
}

function Row({
  project,
  canDrag,
  selected,
  onSelect,
  onDrop,
  onMove,
  onEdit,
  onDelete,
  onPublish,
  onFeature,
}: {
  project: Project;
  canDrag: boolean;
  selected: boolean;
  onSelect: (on: boolean) => void;
  onDrop: () => void;
  onMove: (step: -1 | 1) => void;
  onEdit: () => void;
  onDelete: () => void;
  onPublish: (published: boolean) => void;
  onFeature: () => void;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={project}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      whileDrag={{ scale: 1.01, boxShadow: "0 16px 40px -12px rgba(0,0,0,0.45)" }}
      className={clsx(
        cardClass,
        "relative flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-3 sm:flex-nowrap",
        selected && "!border-[var(--color-accent-400)]"
      )}
    >
      <button
        type="button"
        disabled={!canDrag}
        aria-label={`Reorder ${project.name}. Use the up and down arrow keys.`}
        title="Drag to reorder"
        onPointerDown={(e) => controls.start(e)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          onMove(e.key === "ArrowUp" ? -1 : 1);
        }}
        className="flex h-9 w-6 shrink-0 touch-none items-center justify-center text-[var(--text-faint)] hover:text-[var(--text)] enabled:!cursor-grab disabled:opacity-30"
      >
        <GripVertical size={16} />
      </button>
      <input
        type="checkbox"
        aria-label={`Select ${project.name}`}
        checked={selected}
        onChange={(e) => onSelect(e.target.checked)}
        className="h-4 w-4 shrink-0 accent-[var(--color-accent-500)]"
      />
      <div className={clsx("min-w-0 flex-1 basis-1/2 transition-opacity", !project.published && "opacity-60")}>
        <h3 className="truncate text-sm font-medium">{project.name}</h3>
        <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">{project.summary}</p>
      </div>
      <div className="flex w-full shrink-0 items-center justify-end gap-0.5 sm:w-auto">
        <Toggle hideLabel label={`${project.name} visible on site`} checked={project.published} onChange={onPublish} />
        <IconButton
          label={project.featured ? "Take off home page" : "Show on home page"}
          aria-pressed={project.featured}
          onClick={onFeature}
          className={clsx("ml-2", project.featured && "!bg-[var(--color-accent-500)]/15 !text-[var(--color-accent-500)]")}
        >
          <Home size={15} />
        </IconButton>
        {project.published && (
          <a
            href={`/projects/${project.slug}`}
            target="_blank"
            aria-label={`View ${project.name} on site`}
            title="View on site"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]"
          >
            <ExternalLink size={15} />
          </a>
        )}
        <IconButton label={`Edit ${project.name}`} onClick={onEdit}>
          <Pencil size={15} />
        </IconButton>
        <IconButton label={`Delete ${project.name}`} onClick={onDelete} className="hover:!bg-red-500/10 hover:!text-red-500">
          <Trash2 size={15} />
        </IconButton>
      </div>
    </Reorder.Item>
  );
}

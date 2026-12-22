"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BarChart3, ExternalLink, FolderKanban, Github, LogOut, Sparkles, UserRound } from "lucide-react";
import clsx from "clsx";
import type { Profile, Project } from "@prisma/client";
import type { AnalyticsSummary } from "@/lib/analytics";
import { AnalyticsPanel } from "@/components/admin/analytics-panel";
import { api, errorMessage } from "@/components/admin/api";
import { ContentForm, type Content } from "@/components/admin/content-form";
import { GithubPanel } from "@/components/admin/github-panel";
import { ProfileForm } from "@/components/admin/profile-form";
import type { ProjectInput } from "@/components/admin/project-form";
import { ProjectList } from "@/components/admin/project-list";
import { ToastProvider, useToast } from "@/components/admin/ui";

const TABS = [
  { id: "overview", label: "Overview", icon: BarChart3, hint: "How your site is doing." },
  { id: "github", label: "GitHub", icon: Github, hint: "Add or remove projects straight from your repositories." },
  { id: "projects", label: "Projects", icon: FolderKanban, hint: "Edit, reorder, hide and pick what's on the home page." },
  { id: "content", label: "Skills & services", icon: Sparkles, hint: "What you offer and what you know." },
  { id: "profile", label: "Profile", icon: UserRound, hint: "Your intro, bio, photo and contact details." },
] as const;
export type Tab = (typeof TABS)[number]["id"];

type Props = {
  initialTab?: string;
  initialProfile: Profile;
  initialProjects: Project[];
  initialContent: Content;
  analytics: AnalyticsSummary;
};

export function AdminDashboard(props: Props) {
  return (
    <ToastProvider>
      <Dashboard {...props} />
    </ToastProvider>
  );
}

function Dashboard({ initialTab, initialProfile, initialProjects, initialContent, analytics }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>(TABS.find((t) => t.id === initialTab)?.id ?? "overview");
  const [profile, setProfile] = useState(initialProfile);
  const [projects, setProjects] = useState(initialProjects);
  const [content, setContent] = useState(initialContent);
  const current = TABS.find((t) => t.id === tab)!;

  function openTab(next: Tab) {
    setTab(next);
    // Keeps your place when the page is reloaded.
    window.history.replaceState(null, "", `?tab=${next}`);
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin");
    router.refresh();
  }

  async function createProject(values: ProjectInput) {
    try {
      const created = await api<Project>("/api/projects", "POST", values);
      setProjects((all) => [created, ...all]);
      toast(created.published ? `${created.name} is on your site` : `${created.name} added, hidden for now`);
      return true;
    } catch (e) {
      toast(errorMessage(e), "error");
      return false;
    }
  }

  async function removeProjects(ids: string[]) {
    try {
      await api("/api/projects/bulk", "PATCH", { ids, action: "delete" });
      setProjects((all) => all.filter((p) => !ids.includes(p.id)));
      toast(ids.length === 1 ? "Project removed" : `${ids.length} projects removed`);
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-[200px_minmax(0,1fr)] md:gap-10 md:py-12">
      <aside className="min-w-0 md:sticky md:top-24 md:self-start">
        <nav aria-label="Admin" className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-col md:px-0">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={tab === id ? "page" : undefined}
              onClick={() => openTab(id)}
              className={clsx(
                "relative flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                tab === id ? "text-[var(--text)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"
              )}
            >
              {tab === id && (
                <motion.span
                  layoutId="admin-tab"
                  className="absolute inset-0 rounded-lg bg-[var(--color-accent-500)]/12 ring-1 ring-[var(--color-accent-500)]/30"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <Icon size={16} className={clsx("relative", tab === id && "text-[var(--color-accent-500)]")} />
              <span className="relative">{label}</span>
            </button>
          ))}
        </nav>
        <div className="mt-3 flex gap-4 border-t border-[var(--surface-border)] pt-3 text-xs text-[var(--text-muted)] md:flex-col md:gap-1 md:px-3">
          <a href="/" target="_blank" className="flex min-h-8 items-center gap-2 hover:text-[var(--text)]">
            <ExternalLink size={13} /> View site
          </a>
          <button type="button" onClick={handleLogout} className="flex min-h-8 items-center gap-2 hover:text-[var(--text)]">
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <h1 className="font-display text-2xl font-semibold">{current.label}</h1>
        <p className="mb-6 mt-1 text-sm text-[var(--text-muted)]">{current.hint}</p>
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
        >
          {tab === "overview" && (
            <AnalyticsPanel
              initial={analytics}
              counts={{ visible: projects.filter((p) => p.published).length, total: projects.length }}
              onNavigate={openTab}
            />
          )}
          {tab === "github" && (
            <GithubPanel projects={projects} onCreate={createProject} onRemove={removeProjects} />
          )}
          {tab === "projects" && (
            <ProjectList projects={projects} onChange={setProjects} onCreate={createProject} onRemove={removeProjects} />
          )}
        </motion.div>
        {/* These stay mounted so unsaved edits survive switching tabs. */}
        <div hidden={tab !== "content"}>
          <ContentForm content={content} onSaved={setContent} />
        </div>
        <div hidden={tab !== "profile"}>
          <ProfileForm profile={profile} onSaved={setProfile} />
        </div>
      </div>
    </div>
  );
}

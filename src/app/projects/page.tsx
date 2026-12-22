import type { Metadata } from "next";
import { getProjects } from "@/lib/data";
import { ProjectExplorer } from "@/components/project-explorer";
import { Reveal } from "@/components/reveal";
import { recordPageView } from "@/lib/analytics";

export const metadata: Metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  recordPageView("/projects");

  const projects = await getProjects();

  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <Reveal>
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">
          Projects
        </h1>
        <p className="mt-3 max-w-xl text-sm text-[var(--text-muted)]">
          What I&apos;ve been building: AI agents, full-stack apps, and the
          Laravel APIs behind them.
        </p>
      </Reveal>

      <ProjectExplorer projects={projects} />
    </div>
  );
}

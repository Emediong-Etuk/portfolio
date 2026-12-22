import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Github, Mail } from "lucide-react";
import { getProfile, getProjects, getServices } from "@/lib/data";
import { HeroIntro } from "@/components/hero-intro";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { Spotlight } from "@/components/spotlight";
import { gmailComposeUrl } from "@/lib/email";
import { recordPageView } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  recordPageView("/");

  const [profile, projects, services] = await Promise.all([
    getProfile(),
    getProjects(),
    getServices(),
  ]);

  // Projects marked "Home page" in /admin, or the newest ones if none are.
  const picked = projects.filter((p) => p.featured);
  const featured = (picked.length > 0 ? picked : projects).slice(0, 6);

  return (
    <>
      <section className="relative overflow-hidden px-6 pb-24 pt-20 sm:pt-28">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-[var(--color-accent-500)] opacity-[0.14] blur-[120px]"
        />
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
          <Reveal>
            <div className="relative mx-auto mb-8 h-28 w-28 sm:h-32 sm:w-32">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[var(--color-accent-400)] to-[var(--color-accent-700)] opacity-30 blur-lg" />
              <Image
                src={profile.avatarUrl}
                alt={profile.name}
                fill
                sizes="128px"
                priority
                unoptimized={profile.avatarSource === "CUSTOM"}
                className="relative rounded-full border-2 border-[var(--surface-border)] object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-accent-500)]">
              {profile.role}
            </p>
          </Reveal>

          <HeroIntro tagline={profile.tagline} />

          <Reveal delay={0.26}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/projects"
                className="group flex items-center gap-2 rounded-full bg-[var(--text)] px-6 py-3 text-sm font-medium text-[var(--bg)] transition-transform hover:scale-[1.03]"
              >
                View Projects
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-[var(--surface-border)] px-6 py-3 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--text-faint)]"
              >
                <Github size={16} />
                GitHub
              </a>
              <a
                href={gmailComposeUrl(profile.contactEmail)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full border border-[var(--surface-border)] px-6 py-3 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--text-faint)]"
              >
                <Mail size={16} />
                Contact
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-6 pb-24">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold sm:text-3xl">
                  Featured Work
                </h2>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  A handful of recent projects, straight from my GitHub.
                </p>
              </div>
              <Link
                href="/projects"
                className="flex items-center gap-1.5 text-sm font-medium text-[var(--color-accent-500)] hover:text-[var(--color-accent-600)]"
              >
                All projects <ArrowRight size={14} />
              </Link>
            </div>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((project, i) => (
              <Reveal key={project.id} delay={(i % 3) * 0.06} className="h-full">
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--surface-border)] bg-[var(--bg-subtle)] px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">
              What I Do
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, i) => (
              <Reveal key={service.id} delay={i * 0.05} className="h-full">
                <Spotlight className="h-full rounded-2xl border border-[var(--surface-border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--color-accent-400)]">
                  <h3 className="font-display text-base font-semibold">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                    {service.description}
                  </p>
                </Spotlight>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-24">
        <Reveal>
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 rounded-3xl border border-[var(--surface-border)] bg-[var(--surface)] p-12 text-center">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">
              Have something to build?
            </h2>
            <p className="max-w-md text-sm text-[var(--text-muted)]">
              I&apos;m always open to interesting backend, full-stack and AI work.
              Reach out and let&apos;s talk.
            </p>
            <a
              href={gmailComposeUrl(profile.contactEmail)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-full bg-[var(--color-accent-500)] px-6 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.03]"
            >
              <Mail size={16} />
              {profile.contactEmail}
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}

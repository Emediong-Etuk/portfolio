import { prisma } from "@/lib/db";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { getAnalyticsSummary } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const [profile, projects, services, skills, analytics] = await Promise.all([
    prisma.profile.findFirst(),
    prisma.project.findMany({ orderBy: { order: "asc" } }),
    prisma.service.findMany({
      orderBy: { order: "asc" },
      select: { id: true, title: true, description: true },
    }),
    prisma.skill.findMany({
      orderBy: { order: "asc" },
      select: { id: true, name: true, category: true },
    }),
    getAnalyticsSummary(30),
  ]);

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-sm text-[var(--text-muted)]">
        No profile found. Run <code>npm run db:seed</code> once to create one.
      </div>
    );
  }

  return (
    <AdminDashboard
      initialTab={typeof tab === "string" ? tab : undefined}
      initialProfile={profile}
      initialProjects={projects}
      initialContent={{ services, skills }}
      analytics={analytics}
    />
  );
}

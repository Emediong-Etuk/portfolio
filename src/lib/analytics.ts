import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** True when you're browsing your own site while signed in to /admin. */
async function isAdminVisit() {
  return verifySessionToken((await cookies()).get(ADMIN_COOKIE_NAME)?.value);
}

/**
 * Fire-and-forget: never let analytics writes block or break a page
 * render. Errors are swallowed on purpose.
 */
export function recordPageView(path: string) {
  isAdminVisit()
    .then((admin) => (admin ? null : prisma.pageView.create({ data: { path } })))
    .catch(() => {});
}

export function recordProjectClick(projectId: string) {
  isAdminVisit()
    .then((admin) => (admin ? null : prisma.projectClick.create({ data: { projectId } })))
    .catch(() => {});
}

export const RANGES = [7, 30, 90] as const;
export type Range = (typeof RANGES)[number];

export function parseRange(value: string | null | undefined): Range {
  return RANGES.find((r) => String(r) === value) ?? 30;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Everything on the overview, for the last `days` days (UTC, today included). */
export async function getAnalyticsSummary(days: Range) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const start = new Date(today.getTime() - (days - 1) * DAY_MS);
  const previousStart = new Date(start.getTime() - days * DAY_MS);
  const current = { createdAt: { gte: start } };
  const previous = { createdAt: { gte: previousStart, lt: start } };

  const [views, previousViews, clicks, previousClicks, daily, byPath, byProject, projects] =
    await Promise.all([
      prisma.pageView.count({ where: current }),
      prisma.pageView.count({ where: previous }),
      prisma.projectClick.count({ where: current }),
      prisma.projectClick.count({ where: previous }),
      prisma.$queryRaw<{ day: string; views: number }[]>`
        SELECT to_char("createdAt", 'YYYY-MM-DD') AS day, count(*)::int AS views
        FROM "PageView" WHERE "createdAt" >= ${start} GROUP BY 1`,
      prisma.pageView.groupBy({
        by: ["path"],
        where: current,
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
        take: 8,
      }),
      prisma.projectClick.groupBy({
        by: ["projectId"],
        where: current,
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
        take: 8,
      }),
      prisma.project.findMany({ select: { id: true, name: true } }),
    ]);

  const viewsByDay = new Map(daily.map((d) => [d.day, d.views]));
  const nameById = new Map(projects.map((p) => [p.id, p.name]));

  return {
    days,
    views,
    previousViews,
    clicks,
    previousClicks,
    viewsToday: viewsByDay.get(today.toISOString().slice(0, 10)) ?? 0,
    daily: Array.from({ length: days }, (_, i) => {
      const day = new Date(start.getTime() + i * DAY_MS).toISOString().slice(0, 10);
      return { day, views: viewsByDay.get(day) ?? 0 };
    }),
    topPages: byPath.map((row) => ({ label: row.path, count: row._count.id })),
    topProjects: byProject.map((row) => ({
      label: nameById.get(row.projectId) ?? "Deleted project",
      count: row._count.id,
    })),
  };
}

export type AnalyticsSummary = Awaited<ReturnType<typeof getAnalyticsSummary>>;

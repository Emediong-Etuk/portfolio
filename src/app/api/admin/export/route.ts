import { prisma } from "@/lib/db";

/** Downloads all site content as JSON. The GitHub token is never included. */
export async function GET() {
  const [profile, services, skills, projects] = await Promise.all([
    prisma.profile.findFirst(),
    prisma.service.findMany({ orderBy: { order: "asc" } }),
    prisma.skill.findMany({ orderBy: { order: "asc" } }),
    prisma.project.findMany({ orderBy: { order: "asc" } }),
  ]);
  const exportedAt = new Date().toISOString();
  return new Response(JSON.stringify({ exportedAt, profile, services, skills, projects }, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="portfolio-backup-${exportedAt.slice(0, 10)}.json"`,
    },
  });
}

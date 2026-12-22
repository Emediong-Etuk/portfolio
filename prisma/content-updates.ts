import type { Prisma, PrismaClient } from "@prisma/client";
import { ROLE, TAGLINE, recentProjectsData } from "./seed-data";
import { repoKey } from "../src/lib/github";

/**
 * Content changes that must reach a database that already has content. Each
 * one runs once, in a transaction, and is then recorded in ContentUpdate, so
 * later edits made in /admin are never overwritten.
 */
const updates: { key: string; run: (tx: Prisma.TransactionClient) => Promise<void> }[] = [
  {
    key: "2026-12-ai-engineer-and-recent-projects",
    async run(tx) {
      await tx.profile.updateMany({ data: { tagline: TAGLINE } });

      const existing = await tx.project.findMany({ orderBy: { order: "asc" } });
      const slugs = new Set(existing.map((p) => p.slug));
      const repos = new Set(existing.map((p) => repoKey(p.repoUrl)));
      const missing = recentProjectsData.filter(
        (p) => !slugs.has(p.slug) && !repos.has(repoKey(p.repoUrl))
      );
      if (missing.length === 0) return;

      // New projects go first. Everything already there is kept, below them.
      await tx.project.updateMany({
        data: { order: { increment: missing.length }, featured: false },
      });
      await tx.project.createMany({
        data: missing.map((project, order) => ({ ...project, order })),
      });
    },
  },
  {
    key: "2026-12-ai-engineer-headline",
    async run(tx) {
      // Leaves the headline alone if it has been edited in /admin since.
      await tx.profile.updateMany({
        where: { role: "Laravel Backend Developer" },
        data: { role: ROLE },
      });
    },
  },
];

export async function applyContentUpdates(prisma: PrismaClient) {
  for (const { key, run } of updates) {
    await prisma.$transaction(
      async (tx) => {
        if (await tx.contentUpdate.findUnique({ where: { key } })) return;
        await run(tx);
        await tx.contentUpdate.create({ data: { key } });
        console.log(`Applied content update: ${key}`);
      },
      { timeout: 30_000 }
    );
  }
}

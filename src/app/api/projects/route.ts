import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { repoKey } from "@/lib/github";
import { httpUrl, stringList } from "@/lib/validate";

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export async function GET() {
  const projects = await prisma.project.findMany({ where: { published: true }, orderBy: { order: "asc" } });
  return NextResponse.json(projects);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.name !== "string" || !body.name.trim()) {
    return NextResponse.json({ error: "Project name is required" }, { status: 400 });
  }
  const repoUrl = httpUrl(body.repoUrl);
  if (!repoUrl) {
    return NextResponse.json({ error: "A valid repo URL is required" }, { status: 400 });
  }
  const others = await prisma.project.findMany({ select: { repoUrl: true } });
  if (others.some((p) => repoKey(p.repoUrl) === repoKey(repoUrl))) {
    return NextResponse.json({ error: "That repository is already in your projects" }, { status: 409 });
  }

  const baseSlug = slugify(body.slug || body.name);
  let slug = baseSlug || `project-${Date.now()}`;
  let suffix = 1;
  while (await prisma.project.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix++}`;
  }

  // New projects go to the top of the list.
  const first = await prisma.project.aggregate({ _min: { order: true } });

  const project = await prisma.project.create({
    data: {
      slug,
      name: body.name.trim(),
      summary: body.summary?.trim() || "",
      description: body.description?.trim() || "",
      role: body.role?.trim() || null,
      techStack: stringList(body.techStack),
      highlights: stringList(body.highlights),
      repoUrl,
      liveUrl: httpUrl(body.liveUrl),
      published: body.published ?? true,
      featured: body.featured ?? false,
      order: (first._min.order ?? 1) - 1,
    },
  });

  return NextResponse.json(project, { status: 201 });
}

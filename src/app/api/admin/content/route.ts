import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Replaces the full list of services and skills, in the order given. */
export async function PUT(request: Request) {
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.services) || !Array.isArray(body?.skills)) {
    return NextResponse.json({ error: "services and skills are required" }, { status: 400 });
  }

  const services = (body.services as Record<string, unknown>[])
    .map((s) => ({ title: text(s?.title), description: text(s?.description) }))
    .filter((s) => s.title)
    .map((s, order) => ({ ...s, order }));
  const skills = (body.skills as Record<string, unknown>[])
    .map((s) => ({
      name: text(s?.name),
      category: s?.category === "TECHNICAL" ? ("TECHNICAL" as const) : ("SOFT" as const),
    }))
    .filter((s) => s.name)
    .map((s, order) => ({ ...s, order }));

  await prisma.$transaction([
    prisma.service.deleteMany(),
    prisma.service.createMany({ data: services }),
    prisma.skill.deleteMany(),
    prisma.skill.createMany({ data: skills }),
  ]);
  return NextResponse.json({ ok: true });
}

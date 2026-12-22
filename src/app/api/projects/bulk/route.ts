import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { stringList } from "@/lib/validate";

const UPDATES = {
  show: { published: true },
  hide: { published: false },
  feature: { featured: true },
  unfeature: { featured: false },
} as const;

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  const ids = stringList(body?.ids);
  const where = { id: { in: ids } };
  if (ids.length > 0 && body.action === "delete") {
    await prisma.project.deleteMany({ where });
  } else if (ids.length > 0 && Object.hasOwn(UPDATES, body.action)) {
    await prisma.project.updateMany({ where, data: UPDATES[body.action as keyof typeof UPDATES] });
  } else {
    return NextResponse.json({ error: "ids and a valid action are required" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { encrypt } from "@/lib/crypto";
import { GithubError, getConnection, listRepos, verifyToken } from "@/lib/github-api";

export async function GET() {
  const { status, token } = await getConnection();
  try {
    return NextResponse.json({ status, repos: await listRepos(status.login, token), error: null });
  } catch (e) {
    if (!(e instanceof GithubError)) throw e;
    return NextResponse.json({ status, repos: [], error: e.message });
  }
}

/** Connects a GitHub account by checking and saving an access token. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token.trim() : "";
  if (!token || /\s/.test(token)) {
    return NextResponse.json({ error: "Paste a GitHub access token." }, { status: 400 });
  }
  try {
    const login = await verifyToken(token);
    const data = {
      login,
      tokenEncrypted: encrypt(token),
      tokenHint: token.slice(-4),
      connectedAt: new Date(),
    };
    await prisma.githubConnection.upsert({
      where: { id: "default" },
      create: { id: "default", ...data },
      update: data,
    });
    return NextResponse.json({ login });
  } catch (e) {
    if (!(e instanceof GithubError)) throw e;
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
}

export async function DELETE() {
  await prisma.githubConnection.deleteMany();
  return NextResponse.json({ ok: true });
}

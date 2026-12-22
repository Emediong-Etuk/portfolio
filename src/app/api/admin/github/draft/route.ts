import { NextResponse } from "next/server";
import { GithubError, buildDraft, getConnection } from "@/lib/github-api";

export async function GET(request: Request) {
  const repo = new URL(request.url).searchParams.get("repo") ?? "";
  try {
    const { token } = await getConnection();
    return NextResponse.json(await buildDraft(repo, token));
  } catch (e) {
    if (!(e instanceof GithubError)) throw e;
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
}

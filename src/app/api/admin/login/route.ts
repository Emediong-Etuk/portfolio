import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE_MAX_AGE, ADMIN_COOKIE_NAME, createSessionToken } from "@/lib/auth";

function passwordsMatch(input: string, expected: string) {
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

// Slows down password guessing: 8 wrong tries per visitor every 15 minutes.
const MAX_FAILURES = 8;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; resetAt: number }>();

function visitorKey(request: Request) {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ??
    "unknown"
  );
}

function recordFailure(key: string) {
  const now = Date.now();
  for (const [k, v] of failures) if (v.resetAt < now) failures.delete(k);
  const entry = failures.get(key) ?? { count: 0, resetAt: now + WINDOW_MS };
  entry.count++;
  failures.set(key, entry);
}

export async function POST(request: Request) {
  const key = visitorKey(request);
  const previous = failures.get(key);
  if (previous && previous.count >= MAX_FAILURES && previous.resetAt > Date.now()) {
    return NextResponse.json(
      { error: "Too many attempts. Wait 15 minutes and try again." },
      { status: 429 }
    );
  }

  const { password } = await request.json().catch(() => ({ password: "" }));

  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return NextResponse.json(
      { error: "Server is missing ADMIN_PASSWORD" },
      { status: 500 }
    );
  }

  if (typeof password !== "string" || !passwordsMatch(password, expected)) {
    recordFailure(key);
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  failures.delete(key);
  const token = await createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_COOKIE_MAX_AGE,
  });
  return response;
}

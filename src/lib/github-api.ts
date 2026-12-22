import { prisma } from "@/lib/db";
import { decrypt } from "@/lib/crypto";
import { parseReadme } from "@/lib/readme";

const API = process.env.GITHUB_API_URL || "https://api.github.com";
const REPO_NAME = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

export type GithubRepo = {
  id: number;
  name: string;
  fullName: string;
  url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  stars: number;
  private: boolean;
  fork: boolean;
  archived: boolean;
  pushedAt: string;
};

export type GithubStatus = {
  connected: boolean;
  /** "env" means the token comes from GITHUB_TOKEN and can't be removed here. */
  source: "saved" | "env" | "none";
  login: string;
  tokenHint: string | null;
};

export class GithubError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

async function github(path: string, token: string | null, accept = "application/vnd.github+json") {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      headers: {
        Accept: accept,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "portfolio-admin",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new GithubError("Couldn't reach GitHub. Try again in a moment.", 502);
  }
  if (res.ok) return res;
  if (res.status === 401) {
    throw new GithubError("GitHub rejected the token. It may have expired. Connect again with a new one.", 400);
  }
  if (res.status === 429 || (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0")) {
    throw new GithubError(
      token
        ? "GitHub's hourly request limit was reached. Try again later."
        : "GitHub's limit for requests without a token was reached. Connect your GitHub account to raise it.",
      429
    );
  }
  if (res.status === 404) throw new GithubError("GitHub couldn't find that.", 404);
  throw new GithubError(`GitHub returned an error (${res.status}).`, 502);
}

export async function verifyToken(token: string) {
  const user = await (await github("/user", token)).json();
  return user.login as string;
}

export async function getConnection(): Promise<{ status: GithubStatus; token: string | null }> {
  const saved = await prisma.githubConnection.findUnique({ where: { id: "default" } });
  const token = saved && decrypt(saved.tokenEncrypted);
  if (saved && token) {
    return {
      token,
      status: { connected: true, source: "saved", login: saved.login, tokenHint: saved.tokenHint },
    };
  }
  const profile = await prisma.profile.findFirst({ select: { githubUsername: true } });
  const login = profile?.githubUsername ?? "";
  const envToken = process.env.GITHUB_TOKEN || null;
  return {
    token: envToken,
    status: { connected: !!envToken, source: envToken ? "env" : "none", login, tokenHint: null },
  };
}

type RawRepo = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  private: boolean;
  fork: boolean;
  archived: boolean;
  pushed_at: string;
};

function toRepo(r: RawRepo): GithubRepo {
  return {
    id: r.id,
    name: r.name,
    fullName: r.full_name,
    url: r.html_url,
    description: r.description,
    homepage: r.homepage || null,
    language: r.language,
    stars: r.stargazers_count,
    private: r.private,
    fork: r.fork,
    archived: r.archived,
    pushedAt: r.pushed_at,
  };
}

async function listPages(path: string, token: string | null) {
  const repos: GithubRepo[] = [];
  for (let page = 1; page <= 10; page++) {
    const res = await github(`${path}&per_page=100&page=${page}`, token);
    const batch = (await res.json()) as RawRepo[];
    repos.push(...batch.map(toRepo));
    if (batch.length < 100) break;
  }
  return repos;
}

export async function listRepos(login: string, token: string | null) {
  if (token) {
    const own = await listPages("/user/repos?affiliation=owner,collaborator&sort=pushed", token);
    if (own.length > 0) return own;
  }
  if (!login) throw new GithubError("Add your GitHub username in the Profile tab first.", 400);
  return listPages(`/users/${encodeURIComponent(login)}/repos?type=owner&sort=pushed`, token);
}

/** Dependencies worth showing as part of a project's stack. */
const KNOWN_PACKAGES: Record<string, string> = {
  next: "Next.js",
  react: "React",
  vue: "Vue",
  svelte: "Svelte",
  vite: "Vite",
  electron: "Electron",
  express: "Express",
  fastify: "Fastify",
  hono: "Hono",
  tailwindcss: "Tailwind CSS",
  "@prisma/client": "Prisma",
  "drizzle-orm": "Drizzle",
  "@supabase/supabase-js": "Supabase",
  "@tanstack/react-query": "TanStack Query",
  "@tanstack/react-start": "TanStack Start",
  "@anthropic-ai/sdk": "Anthropic API",
  "@ai-sdk/anthropic": "Anthropic API",
  "@anthropic-ai/claude-agent-sdk": "Claude Agent SDK",
  ai: "Vercel AI SDK",
  openai: "OpenAI SDK",
  viem: "viem",
  "@solana/web3.js": "Solana Web3.js",
  "@solana/kit": "Solana",
  "near-api-js": "NEAR",
  cashscript: "CashScript",
  "laravel/framework": "Laravel",
  "laravel/sanctum": "Sanctum",
  "livewire/livewire": "Livewire",
};
const HIDDEN_LANGUAGES = new Set(["CSS", "HTML", "Shell", "Dockerfile", "Makefile", "SCSS", "PLpgSQL", "Batchfile", "PowerShell"]);

export type ProjectDraft = {
  name: string;
  summary: string;
  description: string;
  techStack: string[];
  highlights: string[];
  repoUrl: string;
  liveUrl: string | null;
  private: boolean;
};

/** Reads a repository and fills in as much of a project as it can. */
export async function buildDraft(fullName: string, token: string | null): Promise<ProjectDraft> {
  if (!REPO_NAME.test(fullName) || fullName.split("/").some((part) => /^\.+$/.test(part))) {
    throw new GithubError("That isn't a valid repository name.", 400);
  }
  const base = `/repos/${fullName}`;
  const raw = "application/vnd.github.raw+json";
  const optional = async (path: string) => {
    try {
      return await (await github(path, token, raw)).text();
    } catch {
      return "";
    }
  };

  const repo = toRepo(await (await github(base, token)).json());
  const [languages, readmeText, packageJson, composerJson] = await Promise.all([
    github(`${base}/languages`, token)
      .then((r) => r.json() as Promise<Record<string, number>>)
      .catch(() => ({}) as Record<string, number>),
    optional(`${base}/readme`),
    optional(`${base}/contents/package.json`),
    optional(`${base}/contents/composer.json`),
  ]);

  const readme = parseReadme(readmeText);
  const frameworks = [packageJson, composerJson].flatMap((text) => {
    try {
      const manifest = JSON.parse(text);
      const names = Object.keys({ ...manifest.require, ...manifest.dependencies, ...manifest.devDependencies });
      return names.flatMap((n) => KNOWN_PACKAGES[n] ?? []);
    } catch {
      return [];
    }
  });
  const total = Object.values(languages).reduce((a, b) => a + b, 0);
  const mainLanguages = Object.entries(languages)
    .filter(([name, bytes]) => !HIDDEN_LANGUAGES.has(name) && bytes / total > 0.05)
    .map(([name]) => name);
  const techStack = [...new Set([...mainLanguages, ...frameworks])].slice(0, 7);

  const summary = repo.description?.trim() || readme.summary;
  return {
    name: repo.name.replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase()),
    summary,
    description: readme.description || summary,
    techStack,
    highlights: readme.highlights,
    repoUrl: repo.url,
    liveUrl: (repo.homepage && (/^https?:\/\//i.test(repo.homepage) ? repo.homepage : `https://${repo.homepage}`)) || readme.liveUrl,
    private: repo.private,
  };
}

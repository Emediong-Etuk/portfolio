"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ExternalLink, Github, Lock, Plus, RefreshCw, Search, Star } from "lucide-react";
import clsx from "clsx";
import type { Project } from "@prisma/client";
import type { GithubRepo, GithubStatus, ProjectDraft } from "@/lib/github-api";
import { repoKey } from "@/lib/github";
import { api, errorMessage } from "@/components/admin/api";
import { ProjectForm, type ProjectInput } from "@/components/admin/project-form";
import { Button, ConfirmModal, Field, IconButton, Modal, cardClass, inputClass, useToast } from "@/components/admin/ui";

type RepoData = { status: GithubStatus; repos: GithubRepo[]; error: string | null };
const FILTERS = ["All", "Not on site", "On site"] as const;
const PAGE = 12;

function ago(date: string) {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? "1 month ago" : `${months} months ago`;
  return new Date(date).toLocaleDateString("en", { month: "short", year: "numeric" });
}

export function GithubPanel({
  projects,
  onCreate,
  onRemove,
}: {
  projects: Project[];
  onCreate: (values: ProjectInput) => Promise<boolean>;
  onRemove: (ids: string[]) => Promise<void>;
}) {
  const toast = useToast();
  const [data, setData] = useState<RepoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [limit, setLimit] = useState(PAGE);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [draftingId, setDraftingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<ProjectDraft | null>(null);
  const [removing, setRemoving] = useState<Project | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api<RepoData>("/api/admin/github"));
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function openDraft(repo: GithubRepo) {
    setDraftingId(repo.id);
    try {
      setDraft(await api<ProjectDraft>(`/api/admin/github/draft?repo=${encodeURIComponent(repo.fullName)}`));
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setDraftingId(null);
    }
  }

  const byRepo = new Map(projects.map((p) => [repoKey(p.repoUrl), p]));
  const q = query.trim().toLowerCase();
  const repos = (data?.repos ?? []).filter((r) => {
    const onSite = byRepo.has(repoKey(r.url));
    if (filter === "On site" && !onSite) return false;
    if (filter === "Not on site" && onSite) return false;
    return !q || `${r.fullName} ${r.description ?? ""} ${r.language ?? ""}`.toLowerCase().includes(q);
  });
  const status = data?.status;

  return (
    <div className="flex flex-col gap-5">
      <div className={clsx(cardClass, "flex flex-wrap items-center justify-between gap-4 p-5")}>
        <div className="flex items-center gap-3.5">
          <span
            className={clsx(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
              status?.connected
                ? "bg-[var(--color-accent-500)]/15 text-[var(--color-accent-500)]"
                : "bg-[var(--bg-subtle)] text-[var(--text-muted)]"
            )}
          >
            <Github size={20} />
          </span>
          <div>
            <p className="text-sm font-medium">
              {!status
                ? "Checking GitHub…"
                : status.connected
                  ? `Connected${status.login ? ` as ${status.login}` : ""}`
                  : status.login
                    ? `Showing ${status.login}'s public repositories`
                    : "GitHub isn't connected"}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {status?.source === "saved"
                ? `Token ending in ${status.tokenHint}`
                : status?.source === "env"
                  ? "Using the GITHUB_TOKEN set on your server"
                  : "Connect your account for private repositories and a higher request limit."}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {status?.source === "saved" && (
            <Button variant="ghost" onClick={() => setDisconnecting(true)}>
              Disconnect
            </Button>
          )}
          {status && (
            <Button variant={status.connected ? "secondary" : "primary"} onClick={() => setConnecting(true)}>
              {status.connected ? "Change token" : "Connect GitHub"}
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-48 flex-1">
          <span className="sr-only">Search repositories</span>
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-faint)]" />
          <input
            type="search"
            placeholder="Search repositories"
            className={clsx(inputClass, "pl-9")}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE);
            }}
          />
        </label>
        <div className="flex rounded-lg border border-[var(--surface-border)] bg-[var(--bg-subtle)] p-0.5" role="group" aria-label="Filter repositories">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => {
                setFilter(f);
                setLimit(PAGE);
              }}
              className={clsx(
                "relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                filter === f ? "text-[var(--text)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"
              )}
            >
              {filter === f && (
                <motion.span layoutId="repo-filter" className="absolute inset-0 rounded-md bg-[var(--surface)] shadow-sm ring-1 ring-[var(--surface-border)]" />
              )}
              <span className="relative">{f}</span>
            </button>
          ))}
        </div>
        <IconButton label="Refresh repositories" onClick={load} disabled={loading}>
          <RefreshCw size={15} className={loading ? "animate-spin" : undefined} />
        </IconButton>
      </div>

      {data?.error && (
        <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm">
          {data.error}
        </p>
      )}

      {!data && loading && (
        <div className="grid gap-3" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-[var(--bg-subtle)]" />
          ))}
        </div>
      )}

      <ul className={clsx("grid gap-3 transition-opacity", loading && "opacity-60")}>
        <AnimatePresence initial={false} mode="popLayout">
          {repos.slice(0, limit).map((repo) => {
            const project = byRepo.get(repoKey(repo.url));
            return (
              <motion.li
                key={repo.id}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={clsx(cardClass, "flex items-center justify-between gap-4 p-4")}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-w-0 items-center gap-1.5 font-medium hover:text-[var(--color-accent-500)]"
                    >
                      <span className="truncate">{repo.name}</span>
                      <ExternalLink size={12} className="shrink-0 text-[var(--text-faint)]" />
                    </a>
                    {repo.private && (
                      <span className="flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
                        <Lock size={10} /> Private
                      </span>
                    )}
                    {project && (
                      <span className="flex items-center gap-1 rounded-full bg-[var(--color-accent-500)]/15 px-2 py-0.5 text-[11px]">
                        <Check size={11} className="text-[var(--color-accent-500)]" />
                        {project.published ? "On site" : "Added, hidden"}
                      </span>
                    )}
                  </div>
                  {repo.description && (
                    <p className="mt-1 line-clamp-1 text-sm text-[var(--text-muted)]">{repo.description}</p>
                  )}
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-[var(--text-muted)]">
                    {repo.language && <span>{repo.language}</span>}
                    {repo.stars > 0 && (
                      <span className="flex items-center gap-1">
                        <Star size={11} /> {repo.stars}
                      </span>
                    )}
                    <span>Updated {ago(repo.pushedAt)}</span>
                  </p>
                </div>
                {project ? (
                  <Button aria-label={`Remove ${repo.name}`} onClick={() => setRemoving(project)}>
                    Remove
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    aria-label={`Add ${repo.name}`}
                    busy={draftingId === repo.id}
                    disabled={draftingId !== null}
                    onClick={() => openDraft(repo)}
                  >
                    {draftingId !== repo.id && <Plus size={14} />} Add
                  </Button>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {data && !data.error && repos.length === 0 && (
        <p className="py-10 text-center text-sm text-[var(--text-muted)]">No repositories match.</p>
      )}
      {repos.length > limit && (
        <Button className="self-center" onClick={() => setLimit((n) => n + PAGE)}>
          Show more ({repos.length - limit} left)
        </Button>
      )}

      {draft && (
        <Modal title={`Add ${draft.name}`} onClose={() => setDraft(null)}>
          <p className="mb-5 text-sm text-[var(--text-muted)]">
            {draft.private
              ? "This repository is private: visitors will see what you write here, but the source link won't open for them."
              : "Filled in from GitHub. Check the wording, then add it to your site."}
          </p>
          <ProjectForm
            initial={draft}
            submitLabel="Add to site"
            onCancel={() => setDraft(null)}
            onSubmit={async (values) => {
              if (await onCreate(values)) setDraft(null);
            }}
          />
        </Modal>
      )}
      {removing && (
        <ConfirmModal
          title={`Remove ${removing.name}?`}
          message="This deletes the project and its click history from your site. Your GitHub repository isn't touched. To take it off the site for now, hide it in Projects instead."
          confirmLabel="Remove from site"
          onClose={() => setRemoving(null)}
          onConfirm={() => onRemove([removing.id])}
        />
      )}
      {connecting && (
        <ConnectModal
          onClose={() => setConnecting(false)}
          onConnected={(login) => {
            setConnecting(false);
            toast(`Connected as ${login}`);
            load();
          }}
        />
      )}
      {disconnecting && (
        <ConfirmModal
          title="Disconnect GitHub?"
          message="The saved token is deleted from your site. Projects you've already added stay where they are."
          confirmLabel="Disconnect"
          onClose={() => setDisconnecting(false)}
          onConfirm={async () => {
            try {
              await api("/api/admin/github", "DELETE");
              toast("GitHub disconnected");
              await load();
            } catch (e) {
              toast(errorMessage(e), "error");
            }
          }}
        />
      )}
    </div>
  );
}

function ConnectModal({
  onClose,
  onConnected,
}: {
  onClose: () => void;
  onConnected: (login: string) => void;
}) {
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { login } = await api<{ login: string }>("/api/admin/github", "POST", { token });
      onConnected(login);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Modal title="Connect GitHub" onClose={onClose} size="sm">
      <form onSubmit={handleSubmit} className="grid gap-5">
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-muted)]">
          <li>
            <a
              href="https://github.com/settings/personal-access-tokens/new"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[var(--text)] underline decoration-[var(--color-accent-500)] underline-offset-4"
            >
              Create a token on GitHub
            </a>
            .
          </li>
          <li>
            Under Repository access, choose <b className="font-medium text-[var(--text)]">All repositories</b>. Under
            Permissions, add <b className="font-medium text-[var(--text)]">Contents: Read-only</b>.
          </li>
          <li>Generate it, then paste it here.</li>
        </ol>
        <Field label="Access token" hint="Stored encrypted. Your site only ever reads from GitHub.">
          <input
            required
            autoFocus
            type="password"
            autoComplete="off"
            className={inputClass}
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </Field>
        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" busy={busy}>
            Connect
          </Button>
        </div>
      </form>
    </Modal>
  );
}

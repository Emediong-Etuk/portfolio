"use client";

import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Download, Github, UserRound } from "lucide-react";
import clsx from "clsx";
import type { AnalyticsSummary } from "@/lib/analytics";
import { api, errorMessage } from "@/components/admin/api";
import { Button, cardClass, useToast } from "@/components/admin/ui";
import type { Tab } from "@/components/admin/admin-dashboard";

const RANGES = [7, 30, 90] as const;
const PAGE_NAMES: Record<string, string> = {
  "/": "Home",
  "/about": "About",
  "/projects": "All projects",
  "/contact": "Contact",
};
const dayLabel = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" });

export function AnalyticsPanel({
  initial,
  counts,
  onNavigate,
}: {
  initial: AnalyticsSummary;
  counts: { visible: number; total: number };
  onNavigate: (tab: Tab) => void;
}) {
  const toast = useToast();
  const [data, setData] = useState(initial);
  const [pending, setPending] = useState<number | null>(null);

  async function load(days: number) {
    setPending(days);
    try {
      setData(await api<AnalyticsSummary>(`/api/admin/analytics?days=${days}`));
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-lg border border-[var(--surface-border)] bg-[var(--bg-subtle)] p-0.5" role="group" aria-label="Date range">
          {RANGES.map((days) => {
            const active = (pending ?? data.days) === days;
            return (
              <button
                key={days}
                type="button"
                aria-pressed={active}
                onClick={() => load(days)}
                className={clsx(
                  "relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  active ? "text-[var(--text)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"
                )}
              >
                {active && (
                  <motion.span layoutId="range" className="absolute inset-0 rounded-md bg-[var(--surface)] shadow-sm ring-1 ring-[var(--surface-border)]" />
                )}
                <span className="relative">{days} days</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[var(--text-muted)]">Your own visits aren&apos;t counted while you&apos;re signed in.</p>
      </div>

      <div className={clsx("flex flex-col gap-5 transition-opacity", pending && "opacity-60")}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Page views" value={data.views} previous={data.previousViews} days={data.days} />
          <Stat label="Project opens" value={data.clicks} previous={data.previousClicks} days={data.days} />
          <Stat label="Views today" value={data.viewsToday} />
          <Stat label="Projects on site" value={counts.visible} note={`${counts.total - counts.visible} hidden`} />
        </div>
        <ViewsChart daily={data.daily} />
        <div className="grid gap-5 lg:grid-cols-2">
          <RankedBars
            title="Most opened projects"
            empty="No projects opened in this period."
            rows={data.topProjects}
          />
          <RankedBars
            title="Most viewed pages"
            empty="No page views in this period."
            rows={data.topPages.map((r) => ({ ...r, label: PAGE_NAMES[r.label] ?? r.label }))}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => onNavigate("github")}>
          <Github size={14} /> Add from GitHub
        </Button>
        <Button onClick={() => onNavigate("profile")}>
          <UserRound size={14} /> Edit intro
        </Button>
        <Button onClick={() => window.location.assign("/api/admin/export")}>
          <Download size={14} /> Download backup
        </Button>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  previous,
  days,
  note,
}: {
  label: string;
  value: number;
  previous?: number;
  days?: number;
  note?: ReactNode;
}) {
  const diff = previous === undefined ? null : value - previous;
  return (
    <div className={clsx(cardClass, "p-4")}>
      <p className="text-xs text-[var(--text-muted)]">{label}</p>
      <p className="mt-1.5 font-display text-2xl font-semibold">{value.toLocaleString("en")}</p>
      <p className="mt-1 min-h-4 text-xs text-[var(--text-muted)]">
        {diff === null
          ? note
          : diff === 0
            ? `Same as previous ${days} days`
            : `${Math.abs(diff).toLocaleString("en")} ${diff > 0 ? "more" : "fewer"} than previous ${days} days`}
      </p>
    </div>
  );
}

function ViewsChart({ daily }: { daily: AnalyticsSummary["daily"] }) {
  const [active, setActive] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const peak = Math.max(...daily.map((d) => d.views));
  // An even top value keeps the middle gridline a whole number.
  const step = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(peak, 1))) - 0);
  const max = Math.max(4, Math.ceil(peak / step) * step + ((Math.ceil(peak / step) * step) % 2));
  const point = active === null ? null : daily[active];

  return (
    <section className={clsx(cardClass, "p-5")}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium">Page views per day</h2>
        <Button variant="ghost" onClick={() => setAsTable((v) => !v)}>
          {asTable ? "Show chart" : "Show table"}
        </Button>
      </div>
      {asTable ? (
        <div className="max-h-64 overflow-y-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[var(--text-muted)]">
                <th className="pb-2 font-medium">Day</th>
                <th className="pb-2 text-right font-medium">Views</th>
              </tr>
            </thead>
            <tbody>
              {[...daily].reverse().map((d) => (
                <tr key={d.day} className="border-t border-[var(--surface-border)]">
                  <td className="py-1.5">{dayLabel(d.day)}</td>
                  <td className="py-1.5 text-right tabular-nums">{d.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex gap-3">
          <div className="relative h-44 w-7 shrink-0 text-right text-[11px] tabular-nums text-[var(--text-muted)]" aria-hidden>
            {[max, max / 2, 0].map((v, i) => (
              <span key={i} className="absolute right-0 -translate-y-1/2" style={{ top: `${i * 50}%` }}>
                {v}
              </span>
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative h-44" onPointerLeave={() => setActive(null)}>
              {[0, 50, 100].map((top) => (
                <span key={top} className="absolute inset-x-0 border-t border-[var(--surface-border)]" style={{ top: `${top}%` }} />
              ))}
              <div className="absolute inset-0 flex">
                {daily.map((d, i) => (
                  <button
                    key={d.day}
                    type="button"
                    aria-label={`${dayLabel(d.day)}: ${d.views} views`}
                    onPointerEnter={() => setActive(i)}
                    onPointerDown={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    className="flex h-full min-w-0 flex-1 !cursor-default items-end justify-center px-px"
                  >
                    <span
                      className={clsx(
                        "block w-full max-w-6 rounded-t bg-[var(--color-accent-500)] transition-[height,opacity] duration-500",
                        active !== null && active !== i && "opacity-45"
                      )}
                      style={{ height: `${(d.views / max) * 100}%`, minHeight: d.views ? 2 : 0 }}
                    />
                  </button>
                ))}
              </div>
              {point && active !== null && (
                <div
                  className="pointer-events-none absolute top-0 z-10 -translate-y-1/2 whitespace-nowrap rounded-lg border border-[var(--surface-border)] bg-[var(--bg)] px-3 py-2 text-xs shadow-lg"
                  style={{
                    left: `${((active + 0.5) / daily.length) * 100}%`,
                    transform: `translate(${-(active / Math.max(1, daily.length - 1)) * 100}%, -50%)`,
                  }}
                >
                  <b className="font-semibold">{point.views} {point.views === 1 ? "view" : "views"}</b>
                  <span className="ml-2 text-[var(--text-muted)]">{dayLabel(point.day)}</span>
                </div>
              )}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-[var(--text-muted)]" aria-hidden>
              <span>{dayLabel(daily[0].day)}</span>
              <span>{dayLabel(daily[Math.floor(daily.length / 2)].day)}</span>
              <span>Today</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function RankedBars({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: { label: string; count: number }[];
  empty: string;
}) {
  const max = rows[0]?.count ?? 0;
  return (
    <section className={clsx(cardClass, "p-5")}>
      <h2 className="mb-4 text-sm font-medium">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">{empty}</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((row, i) => (
            <li key={`${row.label}-${i}`}>
              <div className="flex justify-between gap-3 text-xs">
                <span className="truncate">{row.label}</span>
                <span className="tabular-nums text-[var(--text-muted)]">{row.count}</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-r bg-[var(--bg-subtle)]">
                <motion.div
                  className="h-full rounded-r bg-[var(--color-accent-500)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${(row.count / max) * 100}%` }}
                  transition={{ duration: 0.5, delay: i * 0.04 }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

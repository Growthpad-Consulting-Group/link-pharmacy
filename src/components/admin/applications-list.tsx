"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { APPLICATION_STATUSES, APPLICATION_STATUS_LABELS, type ApplicationStatus, type ApplicationSummary } from "@/lib/careers";
import { Alert, Panel, Tag, formatDateTime } from "./format";
import { apiFetch, errorMessage } from "./api";
import { TableSkeleton } from "./loading";

export const STATUS_TONES: Record<ApplicationStatus, "sky" | "amber" | "lime" | "emerald" | "rose" | "slate"> = {
  new: "sky",
  reviewing: "amber",
  interview: "lime",
  offered: "lime",
  hired: "emerald",
  rejected: "slate",
};

export function ApplicationsList() {
  const router = useRouter();
  const params = useSearchParams();
  const status = params.get("status") ?? "";
  const job = params.get("job") ?? "";

  const [data, setData] = useState<{ applications: ApplicationSummary[]; counts: Record<string, number> } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const query = new URLSearchParams();
    if (status) query.set("status", status);
    if (job) query.set("job", job);
    apiFetch<{ applications: ApplicationSummary[]; counts: Record<string, number> }>(`/api/admin/applications?${query}`)
      .then((result) => {
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [status, job]);

  function setFilter(next: { status?: string; job?: string }) {
    const query = new URLSearchParams();
    const s = next.status ?? status;
    const j = next.job ?? job;
    if (s) query.set("status", s);
    if (j) query.set("job", j);
    setData(null);
    router.replace(`/admin/applications${query.size ? `?${query}` : ""}`);
  }

  const total = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0;
  const jobTitle = job && data?.applications[0]?.jobTitle;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Applications</h1>
          <p className="text-sm text-muted">CVs and applications sent from the Careers page.</p>
        </div>
        <Link
          href="/admin/careers"
          className="inline-flex items-center gap-2 self-start rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-slate-100"
        >
          <Icon icon="lucide:briefcase" className="h-4 w-4" aria-hidden />
          Job posts
        </Link>
      </div>

      {job && (
        <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
          Showing applications for <span className="font-semibold">{jobTitle || job}</span>
          <button type="button" onClick={() => setFilter({ job: "" })} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold hover:bg-slate-200">
            <Icon icon="lucide:x" className="h-3.5 w-3.5" aria-hidden />
            Show all jobs
          </button>
        </p>
      )}

      <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {["", ...APPLICATION_STATUSES].map((s) => {
          const active = s === status;
          const count = s ? (data?.counts[s] ?? 0) : total;
          return (
            <button
              key={s || "all"}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter({ status: s })}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${active ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-slate-300 hover:bg-slate-100"}`}
            >
              {s ? APPLICATION_STATUS_LABELS[s as ApplicationStatus] : "All"}
              {data && <span className={`ml-1.5 ${active ? "text-white/70" : "text-muted"}`}>{count}</span>}
            </button>
          );
        })}
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <Panel>
        {!data && !error && <TableSkeleton rows={4} />}
        {data && data.applications.length === 0 && <p className="py-8 text-center text-muted">No applications here yet.</p>}
        {data && data.applications.length > 0 && (
          <ul className="divide-y divide-slate-200">
            {data.applications.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/admin/applications/${a.id}`}
                  className="flex flex-col gap-2 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between sm:px-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{a.name}</p>
                    <p className="truncate text-sm text-muted">
                      {a.jobTitle} · {a.email} · {formatDateTime(a.createdAt)}
                    </p>
                  </div>
                  <Tag tone={STATUS_TONES[a.status]}>{APPLICATION_STATUS_LABELS[a.status]}</Tag>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

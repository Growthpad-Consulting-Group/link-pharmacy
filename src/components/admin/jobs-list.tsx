"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { formatJobDate, type ManagedJob } from "@/lib/careers";
import { todayIso } from "@/lib/events";
import { Alert, Panel, Tag } from "./format";
import { apiFetch, errorMessage } from "./api";
import { TableSkeleton } from "./loading";

function jobState(job: ManagedJob): { label: string; tone: "emerald" | "slate" | "amber" } {
  if (!job.published) return { label: "Draft", tone: "slate" };
  if (job.closingDate && job.closingDate < todayIso()) return { label: "Closed", tone: "amber" };
  return { label: "Open", tone: "emerald" };
}

export function JobsList() {
  const [jobs, setJobs] = useState<ManagedJob[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ jobs: ManagedJob[] }>("/api/admin/jobs")
      .then((result) => {
        if (!cancelled) setJobs(result.jobs);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Careers</h1>
          <p className="text-sm text-muted">Job posts shown on the Careers page. Open roles accept applications.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/applications"
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-slate-100"
          >
            <Icon icon="lucide:inbox" className="h-4 w-4" aria-hidden />
            Applications
          </Link>
          <Link
            href="/admin/careers/new"
            className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85"
          >
            <Icon icon="lucide:plus" className="h-4 w-4 text-brand" aria-hidden />
            New job
          </Link>
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <Panel>
        {!jobs && !error && <TableSkeleton rows={3} />}
        {jobs && jobs.length === 0 && <p className="py-8 text-center text-muted">No job posts yet.</p>}
        {jobs && jobs.length > 0 && (
          <ul className="divide-y divide-slate-200">
            {jobs.map((job) => {
              const state = jobState(job);
              return (
                <li key={job.slug} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-2">
                  <Link href={`/admin/careers/${encodeURIComponent(job.slug)}`} className="min-w-0 hover:underline">
                    <p className="font-semibold text-ink">{job.title}</p>
                    <p className="truncate text-sm text-muted">
                      {job.department} · {job.location} · {job.type}
                      {job.closingDate && ` · closes ${formatJobDate(job.closingDate)}`}
                    </p>
                  </Link>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/applications?job=${encodeURIComponent(job.slug)}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-ink hover:bg-slate-200"
                    >
                      <Icon icon="lucide:users" className="h-3.5 w-3.5" aria-hidden />
                      {job.applicationCount} {job.applicationCount === 1 ? "application" : "applications"}
                    </Link>
                    <Tag tone={state.tone}>{state.label}</Tag>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}

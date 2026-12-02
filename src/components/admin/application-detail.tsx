"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { FieldError, inputClass } from "@/components/portal/form-ui";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  GENERAL_APPLICATION,
  formatFileSize,
  type ApplicationDetail as Application,
  type ApplicationStatus,
} from "@/lib/careers";
import { STATUS_TONES } from "./applications-list";
import { Alert, Panel, Tag, formatDateTime } from "./format";
import { ApiError, apiFetch, errorMessage } from "./api";
import { DetailSkeleton, Spinner } from "./loading";

export function ApplicationDetail({ id }: { id: string }) {
  const router = useRouter();
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [notesError, setNotesError] = useState<string[] | undefined>();
  const [busy, setBusy] = useState<"status" | "notes" | "delete" | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ application: Application }>(`/api/admin/applications/${encodeURIComponent(id)}`)
      .then((result) => {
        if (cancelled) return;
        setApplication(result.application);
        setNotes(result.application.notes);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function changeStatus(status: ApplicationStatus) {
    if (!application || status === application.status) return;
    setBusy("status");
    setError(null);
    setMessage(null);
    try {
      await apiFetch(`/api/admin/applications/${encodeURIComponent(id)}`, { method: "PATCH", body: { status } });
      setApplication({ ...application, status });
      setMessage(`Status changed to ${APPLICATION_STATUS_LABELS[status]}.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function saveNotes() {
    if (!application) return;
    setBusy("notes");
    setError(null);
    setMessage(null);
    setNotesError(undefined);
    try {
      await apiFetch(`/api/admin/applications/${encodeURIComponent(id)}`, { method: "PATCH", body: { notes } });
      setApplication({ ...application, notes });
      setMessage("Notes saved.");
    } catch (err) {
      setError(errorMessage(err));
      if (err instanceof ApiError) setNotesError(err.issues.notes);
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this application and the CV permanently? This cannot be undone.")) return;
    setBusy("delete");
    try {
      await apiFetch(`/api/admin/applications/${encodeURIComponent(id)}`, { method: "DELETE" });
      router.push("/admin/applications");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(null);
    }
  }

  if (loading) return <DetailSkeleton />;
  if (!application) return <Alert tone="error">{error ?? "Application not found."}</Alert>;

  const a = application;
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/applications" className="text-sm font-semibold text-muted hover:text-ink">
          ← Back to applications
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-ink">{a.name}</h1>
          <Tag tone={STATUS_TONES[a.status]}>{APPLICATION_STATUS_LABELS[a.status]}</Tag>
        </div>
        <p className="text-sm text-muted">
          {a.jobSlug === GENERAL_APPLICATION ? (
            "General application"
          ) : (
            <Link href={`/admin/careers/${encodeURIComponent(a.jobSlug)}`} className="font-semibold text-ink underline">
              {a.jobTitle}
            </Link>
          )}
          {" · "}received {formatDateTime(a.createdAt)}
        </p>
      </div>

      {message && <Alert tone="success">{message}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <Panel title="Applicant">
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">Email</dt>
                <dd className="font-semibold text-ink"><a href={`mailto:${a.email}`} className="hover:underline">{a.email}</a></dd>
              </div>
              <div>
                <dt className="text-muted">Phone</dt>
                <dd className="font-semibold text-ink"><a href={`tel:${a.phone}`} className="hover:underline">{a.phone}</a></dd>
              </div>
            </dl>
            <a
              href={`/api/admin/applications/${encodeURIComponent(id)}/cv`}
              className="mt-5 flex items-center gap-3 rounded-md border border-slate-300 bg-slate-50 p-3 text-sm transition hover:bg-slate-100"
            >
              <Icon icon="lucide:file-text" className="h-8 w-8 shrink-0 text-ink" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-ink">{a.cvName}</span>
                <span className="text-muted">{formatFileSize(a.cvSize)}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                <Icon icon="lucide:download" className="h-4 w-4" aria-hidden />
                Download CV
              </span>
            </a>
          </Panel>

          <Panel title="Cover letter">
            {a.coverLetter ? (
              <p className="whitespace-pre-line text-ink/85">{a.coverLetter}</p>
            ) : (
              <p className="text-muted">No cover letter was included.</p>
            )}
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="Status">
            <div className="grid gap-2">
              {APPLICATION_STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => changeStatus(s)}
                  disabled={busy !== null}
                  aria-pressed={a.status === s}
                  className={`flex items-center justify-between rounded-md px-3.5 py-2 text-sm font-semibold transition disabled:opacity-60 ${
                    a.status === s ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {APPLICATION_STATUS_LABELS[s]}
                  {a.status === s && <Icon icon="lucide:check" className="h-4 w-4 text-brand" aria-hidden />}
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Team notes">
            <label className="block text-sm font-medium text-ink">
              <span className="sr-only">Private notes</span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={5}
                placeholder="Only visible to the hiring team"
                className={`${inputClass} mt-0 resize-y`}
              />
              <FieldError messages={notesError} />
            </label>
            <button
              type="button"
              onClick={saveNotes}
              disabled={busy !== null || notes === a.notes}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85 disabled:opacity-50"
            >
              {busy === "notes" && <Spinner />}
              Save notes
            </button>
          </Panel>

          <button
            type="button"
            onClick={handleDelete}
            disabled={busy !== null}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-rose-300 px-5 py-3 font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
          >
            {busy === "delete" && <Spinner />}
            Delete application and CV
          </button>
        </aside>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { FieldError, inputClass, type FieldIssues } from "@/components/portal/form-ui";
import { EMPLOYMENT_TYPES, JOB_DEPARTMENTS, type ManagedJob } from "@/lib/careers";
import { Alert, Panel } from "./format";
import { ApiError, apiFetch, errorMessage } from "./api";
import { DetailSkeleton, Spinner } from "./loading";

/** Creates a job post when `slug` is undefined, otherwise edits the job with that slug. */
export function JobEditor({ slug }: { slug?: string }) {
  const router = useRouter();
  const isNew = slug === undefined;
  const [loaded, setLoaded] = useState<ManagedJob | null>(null);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<FieldIssues>({});
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (slug === undefined) return;
    let cancelled = false;
    apiFetch<{ job: ManagedJob }>(`/api/admin/jobs/${encodeURIComponent(slug)}`)
      .then((result) => {
        if (!cancelled) setLoaded(result.job);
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
  }, [isNew, slug]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const payload = {
      ...(isNew ? { slug: text("slug") } : {}),
      title: text("title"),
      department: text("department"),
      location: text("location"),
      type: text("type"),
      summary: text("summary"),
      description: text("description"),
      requirements: text("requirements"),
      closingDate: text("closingDate"),
      published: form.get("published") === "on",
    };

    setSaving(true);
    setError(null);
    setIssues({});
    setMessage(null);
    try {
      if (slug === undefined) {
        const result = await apiFetch<{ slug: string }>("/api/admin/jobs", { body: payload });
        router.push(`/admin/careers/${encodeURIComponent(result.slug)}`);
        return;
      }
      await apiFetch(`/api/admin/jobs/${encodeURIComponent(slug)}`, { method: "PUT", body: payload });
      setMessage("Job saved.");
    } catch (err) {
      setError(errorMessage(err));
      if (err instanceof ApiError) setIssues(err.issues);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!slug || !window.confirm("Delete this job post? Applications already received are kept.")) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/jobs/${encodeURIComponent(slug)}`, { method: "DELETE" });
      router.push("/admin/careers");
    } catch (err) {
      setError(errorMessage(err));
      setDeleting(false);
    }
  }

  if (loading) return <DetailSkeleton />;
  if (!isNew && !loaded) return <Alert tone="error">{error ?? "Job not found."}</Alert>;

  const job = loaded;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/careers" className="text-sm font-semibold text-muted hover:text-ink">
          ← Back to careers
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-ink">{isNew ? "New job" : job?.title}</h1>
        {!isNew && job && (
          <p className="text-sm text-muted">
            Public address: <span className="font-semibold text-ink">/careers/{job.slug}</span>
            {" · "}
            <Link href={`/admin/applications?job=${encodeURIComponent(job.slug)}`} className="font-semibold text-ink underline">
              {job.applicationCount} {job.applicationCount === 1 ? "application" : "applications"}
            </Link>
          </p>
        )}
      </div>

      {message && <Alert tone="success">{message}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <form key={job?.slug ?? "new"} onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <Panel title="Job details">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-medium text-ink sm:col-span-2">
              Job title
              <input name="title" defaultValue={job?.title ?? ""} required aria-invalid={Boolean(issues.title)} className={inputClass} />
              <FieldError messages={issues.title} />
            </label>
            <label className="block text-sm font-medium text-ink">
              Department
              <select name="department" defaultValue={job?.department ?? ""} required aria-invalid={Boolean(issues.department)} className={inputClass}>
                <option value="" disabled>Choose a department</option>
                {JOB_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <FieldError messages={issues.department} />
            </label>
            <label className="block text-sm font-medium text-ink">
              Job type
              <select name="type" defaultValue={job?.type ?? "Full-time"} required aria-invalid={Boolean(issues.type)} className={inputClass}>
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <FieldError messages={issues.type} />
            </label>
            <label className="block text-sm font-medium text-ink sm:col-span-2">
              Location
              <input name="location" defaultValue={job?.location ?? ""} required placeholder="Central branch" aria-invalid={Boolean(issues.location)} className={inputClass} />
              <FieldError messages={issues.location} />
            </label>
            <label className="block text-sm font-medium text-ink sm:col-span-2">
              Summary <span className="font-normal text-muted">(shown in the job list)</span>
              <textarea name="summary" rows={2} defaultValue={job?.summary ?? ""} required aria-invalid={Boolean(issues.summary)} className={`${inputClass} resize-y`} />
              <FieldError messages={issues.summary} />
            </label>
            <label className="block text-sm font-medium text-ink sm:col-span-2">
              About the role <span className="font-normal text-muted">(leave a blank line between paragraphs)</span>
              <textarea name="description" rows={8} defaultValue={job?.description ?? ""} required aria-invalid={Boolean(issues.description)} className={`${inputClass} resize-y`} />
              <FieldError messages={issues.description} />
            </label>
            <label className="block text-sm font-medium text-ink sm:col-span-2">
              What we are looking for <span className="font-normal text-muted">(one requirement per line)</span>
              <textarea name="requirements" rows={6} defaultValue={job?.requirements ?? ""} aria-invalid={Boolean(issues.requirements)} className={`${inputClass} resize-y`} />
              <FieldError messages={issues.requirements} />
            </label>
          </div>
        </Panel>

        <aside className="space-y-6">
          <Panel title="Publishing">
            <div className="space-y-5">
              {isNew && (
                <label className="block text-sm font-medium text-ink">
                  Web address
                  <input
                    name="slug"
                    required
                    placeholder="pharmacist-central"
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    aria-invalid={Boolean(issues.slug)}
                    className={`${inputClass} font-mono text-sm`}
                  />
                  <span className="mt-1.5 block text-xs text-muted">Lower-case letters, numbers and hyphens. Cannot be changed later.</span>
                  <FieldError messages={issues.slug} />
                </label>
              )}
              <label className="flex items-center gap-3 text-sm font-medium text-ink">
                <input name="published" type="checkbox" defaultChecked={job?.published ?? true} className="h-4 w-4 accent-ink" />
                Published (visible on the Careers page)
              </label>
              <label className="block text-sm font-medium text-ink">
                Closing date <span className="font-normal text-muted">(optional)</span>
                <input name="closingDate" type="date" defaultValue={job?.closingDate ?? ""} aria-invalid={Boolean(issues.closingDate)} className={inputClass} />
                <span className="mt-1.5 block text-xs font-normal text-muted">The role disappears from the site after this date. Leave empty to keep it open until filled.</span>
                <FieldError messages={issues.closingDate} />
              </label>
            </div>
          </Panel>

          <button
            type="submit"
            disabled={saving || deleting}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-ink px-5 py-3 font-semibold text-white transition hover:bg-ink/85 disabled:cursor-wait disabled:opacity-70"
          >
            {saving && <Spinner />}
            {saving ? "Saving…" : isNew ? "Create job" : "Save changes"}
          </button>

          {!isNew && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving || deleting}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-rose-300 px-5 py-3 font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
            >
              {deleting && <Spinner />}
              {deleting ? "Deleting…" : "Delete job"}
            </button>
          )}
        </aside>
      </form>
    </div>
  );
}

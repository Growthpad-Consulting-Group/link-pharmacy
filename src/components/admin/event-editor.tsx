"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { FieldError, inputClass, type FieldIssues } from "@/components/portal/form-ui";
import type { ManagedEvent } from "@/lib/events";
import { CoverImageField } from "./article-editor";
import { Alert, Panel } from "./format";
import { ApiError, apiFetch, errorMessage } from "./api";
import { DetailSkeleton, Spinner } from "./loading";

const DEFAULT_IMAGE = "/link-events.webp";

/** Creates an event when `slug` is undefined, otherwise edits the event with that slug. */
export function EventEditor({ slug }: { slug?: string }) {
  const router = useRouter();
  const isNew = slug === undefined;
  const [loaded, setLoaded] = useState<ManagedEvent | null>(null);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<FieldIssues>({});
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (slug === undefined) return;
    let cancelled = false;
    apiFetch<{ event: ManagedEvent }>(`/api/admin/events/${encodeURIComponent(slug)}`)
      .then((result) => {
        if (!cancelled) setLoaded(result.event);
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
      summary: text("summary"),
      description: text("description"),
      date: text("date"),
      startTime: text("startTime"),
      endTime: text("endTime"),
      location: text("location"),
      image: text("image"),
      featured: form.get("featured") === "on",
      published: form.get("published") === "on",
    };

    setSaving(true);
    setError(null);
    setIssues({});
    setMessage(null);
    try {
      if (slug === undefined) {
        const result = await apiFetch<{ slug: string }>("/api/admin/events", { body: payload });
        router.push(`/admin/events/${encodeURIComponent(result.slug)}`);
        return;
      }
      await apiFetch(`/api/admin/events/${encodeURIComponent(slug)}`, { method: "PUT", body: payload });
      setLoaded((current) => (current ? { ...current, ...payload, slug } : current));
      setMessage("Event saved.");
    } catch (err) {
      setError(errorMessage(err));
      if (err instanceof ApiError) setIssues(err.issues);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!slug || !window.confirm("Delete this event permanently? It will disappear from the website.")) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/events/${encodeURIComponent(slug)}`, { method: "DELETE" });
      router.push("/admin/events");
    } catch (err) {
      setError(errorMessage(err));
      setDeleting(false);
    }
  }

  if (loading) return <DetailSkeleton />;
  if (!isNew && !loaded) return <Alert tone="error">{error ?? "Event not found."}</Alert>;

  const event = loaded;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/events" className="text-sm font-semibold text-muted hover:text-ink">
          ← Back to events
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-ink">{isNew ? "New event" : event?.title}</h1>
        {!isNew && event && (
          <p className="text-sm text-muted">
            Public address: <span className="font-semibold text-ink">/events/{event.slug}</span>
            {event.published && (
              <>
                {" · "}
                <a href={`/events/${event.slug}`} target="_blank" rel="noreferrer" className="font-semibold text-ink underline">
                  View on site
                </a>
              </>
            )}
          </p>
        )}
      </div>

      {message && <Alert tone="success">{message}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <form key={event?.slug ?? "new"} onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <Panel title="Event details">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium text-ink sm:col-span-2">
                Title
                <input name="title" defaultValue={event?.title ?? ""} required aria-invalid={Boolean(issues.title)} className={inputClass} />
                <FieldError messages={issues.title} />
              </label>
              <label className="block text-sm font-medium text-ink sm:col-span-2">
                Summary <span className="font-normal text-muted">(shown on event cards)</span>
                <textarea name="summary" rows={2} defaultValue={event?.summary ?? ""} required aria-invalid={Boolean(issues.summary)} className={`${inputClass} resize-y`} />
                <FieldError messages={issues.summary} />
              </label>
              <label className="block text-sm font-medium text-ink">
                Date
                <input name="date" type="date" defaultValue={event?.date ?? ""} required aria-invalid={Boolean(issues.date)} className={inputClass} />
                <FieldError messages={issues.date} />
              </label>
              <label className="block text-sm font-medium text-ink">
                Location
                <input name="location" defaultValue={event?.location ?? ""} required placeholder="Central branch" aria-invalid={Boolean(issues.location)} className={inputClass} />
                <FieldError messages={issues.location} />
              </label>
              <label className="block text-sm font-medium text-ink">
                Start time
                <input name="startTime" type="time" defaultValue={event?.startTime ?? "09:00"} required aria-invalid={Boolean(issues.startTime)} className={inputClass} />
                <FieldError messages={issues.startTime} />
              </label>
              <label className="block text-sm font-medium text-ink">
                End time <span className="font-normal text-muted">(optional)</span>
                <input name="endTime" type="time" defaultValue={event?.endTime ?? ""} aria-invalid={Boolean(issues.endTime)} className={inputClass} />
                <FieldError messages={issues.endTime} />
              </label>
              <label className="block text-sm font-medium text-ink sm:col-span-2">
                Description <span className="font-normal text-muted">(shown on the event page; leave a blank line between paragraphs)</span>
                <textarea name="description" rows={8} defaultValue={event?.description ?? ""} aria-invalid={Boolean(issues.description)} className={`${inputClass} resize-y`} />
                <FieldError messages={issues.description} />
              </label>
            </div>
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="Publishing">
            <div className="space-y-5">
              {isNew && (
                <label className="block text-sm font-medium text-ink">
                  Web address
                  <input
                    name="slug"
                    required
                    placeholder="flu-vaccination-clinic"
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    aria-invalid={Boolean(issues.slug)}
                    className={`${inputClass} font-mono text-sm`}
                  />
                  <span className="mt-1.5 block text-xs text-muted">Lower-case letters, numbers and hyphens. Cannot be changed later.</span>
                  <FieldError messages={issues.slug} />
                </label>
              )}
              <label className="flex items-center gap-3 text-sm font-medium text-ink">
                <input name="published" type="checkbox" defaultChecked={event?.published ?? true} className="h-4 w-4 accent-ink" />
                Published (visible on the website)
              </label>
              <label className="flex items-start gap-3 text-sm font-medium text-ink">
                <input name="featured" type="checkbox" defaultChecked={event?.featured ?? false} className="mt-0.5 h-4 w-4 accent-ink" />
                <span>
                  Featured event
                  <span className="block text-xs font-normal text-muted">Shown in the large card on About us and Events. Only one event can be featured.</span>
                </span>
              </label>
              <CoverImageField initial={event?.image ?? DEFAULT_IMAGE} error={issues.image?.[0]} />
            </div>
          </Panel>

          <button
            type="submit"
            disabled={saving || deleting}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-ink px-5 py-3 font-semibold text-white transition hover:bg-ink/85 disabled:cursor-wait disabled:opacity-70"
          >
            {saving && <Spinner />}
            {saving ? "Saving…" : isNew ? "Create event" : "Save changes"}
          </button>

          {!isNew && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving || deleting}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-rose-300 px-5 py-3 font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
            >
              {deleting && <Spinner />}
              {deleting ? "Deleting…" : "Delete event"}
            </button>
          )}
        </aside>
      </form>
    </div>
  );
}

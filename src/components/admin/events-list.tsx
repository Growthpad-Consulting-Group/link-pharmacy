"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { formatEventDate, formatEventTime, todayIso, type ManagedEvent } from "@/lib/events";
import { Alert, Panel, Tag } from "./format";
import { apiFetch, errorMessage } from "./api";
import { TableSkeleton } from "./loading";

export function EventsList() {
  const [events, setEvents] = useState<ManagedEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ events: ManagedEvent[] }>("/api/admin/events")
      .then((result) => {
        if (!cancelled) setEvents(result.events);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const today = todayIso();
  const upcoming = events?.filter((e) => e.date >= today).reverse() ?? [];
  const past = events?.filter((e) => e.date < today) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Events</h1>
          <p className="text-sm text-muted">Health days and events shown on the Events page and About us.</p>
        </div>
        <Link
          href="/admin/events/new"
          className="inline-flex items-center gap-2 self-start rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85"
        >
          <Icon icon="lucide:plus" className="h-4 w-4 text-brand" aria-hidden />
          New event
        </Link>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      {!events && !error && (
        <Panel>
          <TableSkeleton rows={3} />
        </Panel>
      )}

      {events && (
        <>
          <Panel title="Upcoming">
            {upcoming.length === 0 ? (
              <p className="py-8 text-center text-muted">No upcoming events.</p>
            ) : (
              <EventRows events={upcoming} />
            )}
          </Panel>
          {past.length > 0 && (
            <Panel title="Past">
              <EventRows events={past} />
            </Panel>
          )}
        </>
      )}
    </div>
  );
}

function EventRows({ events }: { events: ManagedEvent[] }) {
  return (
    <ul className="divide-y divide-slate-200">
      {events.map((event) => (
        <li key={event.slug}>
          <Link
            href={`/admin/events/${encodeURIComponent(event.slug)}`}
            className="flex flex-col gap-2 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between sm:px-2"
          >
            <div className="min-w-0">
              <p className="font-semibold text-ink">{event.title}</p>
              <p className="truncate text-sm text-muted">
                {formatEventDate(event.date)} · {formatEventTime(event)} · {event.location}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {event.featured && <Tag tone="lime">Featured</Tag>}
              {event.published ? <Tag tone="emerald">Published</Tag> : <Tag tone="slate">Draft</Tag>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

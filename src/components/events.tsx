import Link from "next/link";
import { Icon } from "@iconify/react";
import { eventDayMonth, formatEventDate, formatEventTime, type EventItem } from "@/lib/events";

/** Image on top, green panel below. Used on About us and the Events page. */
export function FeaturedEventCard({ event, className = "" }: { event: EventItem; className?: string }) {
  return (
    <article className={`flex flex-col overflow-hidden rounded-sm ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={event.image}
        alt=""
        className="h-[220px] w-full object-cover sm:h-[260px] lg:h-auto lg:min-h-[160px] lg:flex-1"
      />
      <div className="flex flex-col bg-brand p-6 text-ink">
        <p className="text-sm font-bold uppercase tracking-widest text-ink/70">Featured event</p>
        <h3 className="mt-2 text-2xl font-bold">{event.title}</h3>
        <p className="mt-2 flex items-center gap-2 font-semibold">
          <Icon icon="lucide:calendar" className="h-4 w-4" aria-hidden />
          {formatEventDate(event.date)} · {formatEventTime(event)}
        </p>
        <p className="mt-1 flex items-center gap-2 text-ink/80">
          <Icon icon="lucide:map-pin" className="h-4 w-4" aria-hidden />
          {event.location}
        </p>
        <Link
          href={`/events/${event.slug}`}
          className="mt-5 inline-flex items-center gap-3 self-start rounded-md bg-ink px-5 py-3 font-semibold text-white transition hover:bg-ink/85"
        >
          View event details
          <span className="h-5 w-px bg-current opacity-30" aria-hidden />
          <Icon icon="lucide:arrow-right" className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </article>
  );
}

/** Dark date badge: short month over the day number. */
export function EventDateBadge({ date }: { date: string }) {
  const { day, month } = eventDayMonth(date);
  return (
    <span className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-md bg-ink text-center text-white">
      <span className="text-xs font-semibold uppercase">{month}</span>
      <span className="text-lg font-bold">{day}</span>
    </span>
  );
}

/** Compact row: date badge, title, location and time. The whole row links to the event. */
export function EventRow({ event, className = "" }: { event: EventItem; className?: string }) {
  return (
    <Link href={`/events/${event.slug}`} className={`group flex items-center gap-5 py-5 ${className}`}>
      <EventDateBadge date={event.date} />
      <div className="flex-1">
        <p className="font-bold text-ink group-hover:underline">{event.title}</p>
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          <span className="flex items-center gap-1.5"><Icon icon="lucide:map-pin" className="h-4 w-4" aria-hidden />{event.location}</span>
          <span className="flex items-center gap-1.5"><Icon icon="lucide:clock" className="h-4 w-4" aria-hidden />{formatEventTime(event)}</span>
        </p>
      </div>
      <Icon icon="lucide:arrow-right" className="h-5 w-5 shrink-0 text-ink/40 transition group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
    </Link>
  );
}

/** Card with image, date, title, summary and a details link. Used in the Events page grid. */
export function EventCard({ event }: { event: EventItem }) {
  return (
    <article className="flex flex-col">
      <Link href={`/events/${event.slug}`} className="relative block overflow-hidden rounded-sm" tabIndex={-1} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={event.image} alt="" className="aspect-[4/3] w-full object-cover transition duration-300 hover:scale-[1.02]" />
        <span className="absolute left-3 top-3">
          <EventDateBadge date={event.date} />
        </span>
      </Link>
      <h3 className="mt-4 text-lg font-bold text-ink">
        <Link href={`/events/${event.slug}`} className="hover:underline">{event.title}</Link>
      </h3>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <span className="flex items-center gap-1.5"><Icon icon="lucide:map-pin" className="h-4 w-4" aria-hidden />{event.location}</span>
        <span className="flex items-center gap-1.5"><Icon icon="lucide:clock" className="h-4 w-4" aria-hidden />{formatEventTime(event)}</span>
      </p>
      <p className="mt-2 text-ink/80">{event.summary}</p>
      <Link href={`/events/${event.slug}`} className="mt-3 inline-flex items-center gap-2 self-start font-semibold text-ink hover:underline">
        View details
        <Icon icon="lucide:arrow-right" className="h-4 w-4" aria-hidden />
      </Link>
    </article>
  );
}

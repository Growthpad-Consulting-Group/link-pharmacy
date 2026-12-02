import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Icon } from "@iconify/react";
import { EventRow } from "@/components/events";
import { getPublishedEvent, listUpcomingEvents } from "@/lib/content/store";
import { formatEventDate, formatEventTime, todayIso } from "@/lib/events";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const event = await getPublishedEvent(slug);
  return { title: event?.title ?? "Event not found" };
}

export default async function EventPage({ params }: { params: Params }) {
  await connection();
  const { slug } = await params;
  const event = await getPublishedEvent(slug);
  if (!event) notFound();

  const isPast = event.date < todayIso();
  const others = (await listUpcomingEvents()).filter((e) => e.slug !== event.slug).slice(0, 3);
  const paragraphs = event.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <div className="space-y-14">
      <header className="space-y-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-ink hover:underline">Home</Link>
          <Icon icon="lucide:chevron-right" className="h-3.5 w-3.5" aria-hidden />
          <Link href="/events" className="hover:text-ink hover:underline">Events</Link>
          <Icon icon="lucide:chevron-right" className="h-3.5 w-3.5" aria-hidden />
          <span className="font-medium text-ink">{event.title}</span>
        </nav>
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-widest text-muted">
            {isPast ? "Past event" : "Upcoming event"}
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-tight text-ink sm:text-5xl">{event.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-ink/80">{event.summary}</p>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={event.image} alt="" className="h-[240px] w-full rounded-sm object-cover sm:h-[360px]" />
          {paragraphs.length > 0 && (
            <div className="space-y-4 text-lg leading-relaxed text-ink/85">
              {paragraphs.map((p, i) => (
                <p key={i} className="whitespace-pre-line">{p}</p>
              ))}
            </div>
          )}
        </div>

        <aside className="h-fit space-y-5 rounded-sm bg-brand p-6 text-ink lg:sticky lg:top-28">
          <p className="text-sm font-bold uppercase tracking-widest text-ink/70">Event details</p>
          <dl className="space-y-4">
            <div className="flex gap-3">
              <Icon icon="lucide:calendar" className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <div>
                <dt className="sr-only">Date</dt>
                <dd className="font-semibold">{formatEventDate(event.date)}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Icon icon="lucide:clock" className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <div>
                <dt className="sr-only">Time</dt>
                <dd className="font-semibold">{formatEventTime(event)}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Icon icon="lucide:map-pin" className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <div>
                <dt className="sr-only">Location</dt>
                <dd className="font-semibold">{event.location}</dd>
              </div>
            </div>
          </dl>
          <div className="flex flex-col gap-3 pt-2">
            <Link
              href="/find-a-pharmacy"
              className="inline-flex items-center justify-between gap-3 rounded-md bg-ink px-5 py-3 font-semibold text-white transition hover:bg-ink/85"
            >
              Find this branch
              <Icon icon="lucide:arrow-right" className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/customer-care" className="text-center font-semibold hover:underline">
              Ask about this event
            </Link>
          </div>
        </aside>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="more-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="more-heading" className="text-2xl font-bold text-ink">More upcoming events</h2>
            <Link href="/events" className="font-semibold text-ink hover:underline">See all events</Link>
          </div>
          <ul className="divide-y divide-slate-200 border-y border-slate-200">
            {others.map((e) => (
              <li key={e.slug}>
                <EventRow event={e} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

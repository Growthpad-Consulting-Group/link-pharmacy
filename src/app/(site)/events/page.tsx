import Link from "next/link";
import { Icon } from "@iconify/react";
import { connection } from "next/server";
import { EventCard, EventRow, FeaturedEventCard } from "@/components/events";
import { listPastEvents, listUpcomingEvents } from "@/lib/content/store";

export const metadata = { title: "Events & health days" };

export default async function EventsPage() {
  await connection(); // "upcoming" depends on today's date and admin edits, so render per request
  const [upcoming, past] = await Promise.all([listUpcomingEvents(), listPastEvents()]);
  // The admin-chosen featured event if it is still upcoming, otherwise the next event.
  const featured = upcoming.find((e) => e.featured) ?? upcoming[0];
  const rest = upcoming.filter((e) => e !== featured);
  const comingNext = rest.slice(0, 3);
  const later = rest.slice(3);

  return (
    <div className="space-y-16">
      <header className="space-y-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-ink hover:underline">Home</Link>
          <Icon icon="lucide:chevron-right" className="h-3.5 w-3.5" aria-hidden />
          <span className="font-medium text-ink">Events</span>
        </nav>

        <div className="grid gap-6 md:grid-cols-2 md:items-end md:gap-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-muted">At Link</p>
            <h1 className="mt-3 text-4xl font-bold leading-tight text-ink sm:text-5xl">
              Events &amp;<br />health days
            </h1>
          </div>
          <p className="text-lg leading-relaxed text-ink/80">
            Free health checks, vaccination clinics and talks with our pharmacists and clinicians. See what&rsquo;s coming up at Link.
          </p>
        </div>
      </header>

      {!featured && (
        <div className="rounded-sm bg-[#F7F9F6] p-10 text-center">
          <p className="text-lg font-bold text-ink">No upcoming events right now</p>
          <p className="mt-2 text-muted">New health days are added regularly. Please check back soon.</p>
        </div>
      )}

      {featured && (
        <section aria-labelledby="featured-heading" className="grid gap-6 lg:grid-cols-2 lg:gap-10">
          <h2 id="featured-heading" className="sr-only">Featured event</h2>
          <FeaturedEventCard event={featured} />
          <div className="flex flex-col justify-center">
            <p className="text-lg leading-relaxed text-ink/80">{featured.summary}</p>
            {comingNext.length > 0 && (
              <>
                <p className="mt-8 text-sm font-bold uppercase tracking-widest text-muted">Coming up next</p>
                <ul className="mt-2 divide-y divide-slate-200 border-y border-slate-200">
                  {comingNext.map((e) => (
                    <li key={e.slug}>
                      <EventRow event={e} />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
      )}

      {later.length > 0 && (
        <section aria-labelledby="upcoming-heading" className="space-y-8">
          <h2 id="upcoming-heading" className="text-2xl font-bold text-ink">More upcoming events</h2>
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {later.map((e) => (
              <li key={e.slug}>
                <EventCard event={e} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {past.length > 0 && (
        <section aria-labelledby="past-heading" className="space-y-4">
          <h2 id="past-heading" className="text-2xl font-bold text-ink">Past events</h2>
          <ul className="divide-y divide-slate-200 border-y border-slate-200 opacity-80">
            {past.map((e) => (
              <li key={e.slug}>
                <EventRow event={e} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-sm bg-ink p-8 text-white sm:p-10">
        <h2 className="text-2xl font-bold">Questions about an event?</h2>
        <p className="mt-2 max-w-2xl text-white/80">Our customer care team can tell you more or help you plan your visit.</p>
        <Link
          href="/customer-care"
          className="mt-6 inline-flex items-center gap-3 rounded-md bg-brand px-5 py-3 font-semibold text-ink transition hover:bg-brand-hover"
        >
          Contact us
          <span className="h-5 w-px bg-current opacity-30" aria-hidden />
          <Icon icon="lucide:arrow-right" className="h-4 w-4" aria-hidden />
        </Link>
      </section>
    </div>
  );
}

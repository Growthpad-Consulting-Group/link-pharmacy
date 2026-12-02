import Link from "next/link";
import { Icon } from "@iconify/react";
import { connection } from "next/server";
import { EventRow, FeaturedEventCard } from "@/components/events";
import { listBranches, listUpcomingEvents } from "@/lib/content/store";

export const metadata = { title: "About us" };

// Sample content for the About page. Replace the team with your real information. Events are managed in the admin portal.

// Staff cards. Set `image` to a file in /public (e.g. "/team/ceo.webp") and `profile` to the person's profile page.
// Cards without an image show the initials as a placeholder.
const PEOPLE: { name: string; role: string; initials: string; image?: string; profile: string }[] = [
  { name: "Full name", role: "Chief Executive Officer", initials: "CE", profile: "#our-people" },
  { name: "Full name", role: "Head of Pharmacy", initials: "HP", profile: "#our-people" },
  { name: "Full name", role: "Chief Operating Officer", initials: "OP", profile: "#our-people" },
  { name: "Full name", role: "Head of Clinic", initials: "HC", profile: "#our-people" },
];



export default async function AboutPage() {
  await connection(); // events and branches are edited in the admin portal, so read them on every request
  const [branches, upcoming] = await Promise.all([listBranches(), listUpcomingEvents()]);
  const featured = upcoming.find((e) => e.featured) ?? upcoming[0];
  const nextEvents = upcoming.filter((e) => e !== featured).slice(0, 3);
  return (
    <div className="space-y-16">
      <header className="space-y-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-ink hover:underline">Home</Link>
          <Icon icon="lucide:chevron-right" className="h-3.5 w-3.5" aria-hidden />
          <span className="font-medium text-ink">About us</span>
        </nav>

        <div className="grid gap-6 md:grid-cols-2 md:items-end md:gap-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-muted">About Link</p>
            <h1 className="mt-3 text-4xl font-bold text-ink sm:text-5xl">Get to know Link</h1>
          </div>
          <div className="space-y-5">
            <p className="text-lg leading-relaxed text-ink/80">
              The people and places behind Link Pharmacy and Link Mediclinic.
            </p>
            <a
              href="#our-story"
              className="inline-flex items-center gap-3 rounded-md bg-ink px-5 py-3 font-semibold text-white transition hover:bg-ink/85"
            >
              Explore Our Story
              <span className="h-5 w-px bg-current opacity-30" aria-hidden />
              <Icon icon="lucide:arrow-down" className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </header>

      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/about-us-hero.webp"
          alt="The Link Pharmacy and Link Mediclinic team"
          className="h-[220px] w-full rounded-sm object-cover sm:h-[300px] lg:h-[380px]"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/plus-medical.svg"
          alt=""
          aria-hidden
          className="absolute right-0 top-0 h-16 w-16 -translate-y-1/3 translate-x-1/4 sm:h-20 sm:w-20 sm:translate-x-1/3 lg:h-24 lg:w-24"
        />
      </div>

      <section
        id="our-story"
        aria-labelledby="story-heading"
        className="relative left-1/2 w-screen -translate-x-1/2 scroll-mt-28 bg-ink text-white"
      >
        <div className="mx-auto max-w-6xl px-4 pt-16 pb-24 sm:pt-20 sm:pb-32 lg:pb-36">
          <div className="flex items-center gap-6">
            <p className="shrink-0 text-sm font-bold uppercase tracking-widest text-white">Our story</p>
            <span className="h-px flex-1 bg-white" aria-hidden />
          </div>

          <div className="mt-10 grid gap-10 md:grid-cols-2 md:items-center md:gap-16">
            <div className="relative">
              <h2 id="story-heading" className="text-4xl font-bold leading-tight sm:text-5xl">
                Pharmacy.<br />People.<br />Connection.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-white/80">
                Get to know Link Pharmacy and Link Mediclinic — from pharmacy products and services to clinic care.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-white/80">
                Explore the people, departments and locations that make up Link.
              </p>
              <a
                href="#our-people"
                className="mt-8 inline-flex items-center gap-3 rounded-md bg-brand px-5 py-3 font-semibold text-ink transition hover:bg-brand-hover"
              >
                Meet our people
                <span className="h-5 w-px bg-current opacity-30" aria-hidden />
                <Icon icon="lucide:arrow-right" className="h-4 w-4" aria-hidden />
              </a>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/plus-medical.svg"
                alt=""
                aria-hidden
                className="absolute bottom-0 right-0 h-10 w-10 sm:h-12 sm:w-12 lg:h-14 lg:w-14"
              />
            </div>
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/our-story.webp"
                alt="Inside Link Pharmacy"
                className="h-[300px] w-full rounded-sm object-cover sm:h-[400px]"
              />
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0" aria-hidden>
          <div className="mx-auto max-w-6xl px-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/solid-plus-button.svg" alt="" className="block h-auto w-16 sm:w-20 lg:w-24" />
          </div>
        </div>
      </section>

      <section id="our-people" aria-labelledby="people-heading" className="scroll-mt-28 space-y-10">
        <div className="grid gap-6 md:grid-cols-2 md:items-end md:gap-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-muted">Our people</p>
            <h2 id="people-heading" className="mt-3 text-4xl font-bold leading-tight text-ink sm:text-5xl">
              People behind<br />Link.
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-ink/80">
            Meet the people behind<br className="hidden sm:inline" /> Link Pharmacy and Link Mediclinic.
          </p>
        </div>

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PEOPLE.map((p) => (
            <li key={p.role} className="flex flex-col">
              {p.image ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={p.image} alt={`${p.name}, ${p.role}`} className="aspect-[4/5] w-full rounded-sm object-cover" />
              ) : (
                <div
                  className="flex aspect-[4/5] w-full items-center justify-center rounded-sm bg-[#F4F8D5] text-4xl font-bold text-ink"
                  aria-hidden
                >
                  {p.initials}
                </div>
              )}
              <p className="mt-4 text-lg font-bold text-ink">{p.name}</p>
              <p className="text-sm font-semibold text-muted">{p.role}</p>
              <Link
                href={p.profile}
                className="mt-2 inline-flex items-center gap-2 self-start font-semibold text-ink hover:underline"
              >
                Read Profile
                <Icon icon="lucide:arrow-right" className="h-4 w-4" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex justify-end" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/solid-plus-button.svg" alt="" className="block h-auto w-16 sm:w-20 lg:w-24" />
        </div>
      </section>

      <section id="departments" aria-labelledby="departments-heading" className="scroll-mt-28 space-y-10">
        <div className="grid gap-6 md:grid-cols-2 md:items-end md:gap-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-muted">Our departments</p>
            <h2 id="departments-heading" className="mt-3 text-4xl font-bold leading-tight text-ink sm:text-5xl">
              Explore Link
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-ink/80">
            Get to know Link Pharmacy<br className="hidden sm:inline" /> and Link Mediclinic.
          </p>
        </div>

        <div className="grid overflow-hidden rounded-sm md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/link-pharmacy.webp"
            alt="Inside a Link Pharmacy branch"
            className="h-[220px] w-full object-cover sm:h-[280px] md:h-full md:min-h-[300px]"
          />
          <div className="flex flex-col justify-center bg-brand p-6 text-ink sm:p-8 lg:p-10">
            <h3 className="text-3xl font-bold sm:text-4xl">Link Pharmacy</h3>
            <p className="mt-3 max-w-md text-lg leading-relaxed text-ink/80">
              Explore products, prescription support<br className="hidden lg:inline" /> and pharmacy services.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-3 self-start rounded-md bg-ink px-5 py-3 font-semibold text-white transition hover:bg-ink/85"
            >
              Explore products
              <span className="h-5 w-px bg-current opacity-30" aria-hidden />
              <Icon icon="lucide:arrow-right" className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>

        <div className="grid overflow-hidden rounded-sm md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/link-mediclinic.webp"
            alt="Inside Link Mediclinic"
            className="h-[220px] w-full object-cover sm:h-[280px] md:order-2 md:h-full md:min-h-[300px]"
          />
          <div className="flex flex-col justify-center bg-ink p-6 text-white sm:p-8 lg:p-10 md:order-1">
            <h3 className="text-3xl font-bold sm:text-4xl">Link Mediclinic</h3>
            <p className="mt-3 max-w-md text-lg leading-relaxed text-white/80">
              Discover clinic services and find care<br className="hidden lg:inline" /> at Link Mediclinic.
            </p>
            <Link
              href="/mediclinic"
              className="mt-6 inline-flex items-center gap-3 self-start rounded-md bg-brand px-5 py-3 font-semibold text-ink transition hover:bg-brand-hover"
            >
              Explore Mediclinic
              <span className="h-5 w-px bg-current opacity-30" aria-hidden />
              <Icon icon="lucide:arrow-right" className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>




      <section id="events" aria-labelledby="events-heading" className="scroll-mt-28 space-y-10">
        <div className="grid gap-6 md:grid-cols-2 md:items-end md:gap-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-muted">At Link</p>
            <h2 id="events-heading" className="mt-3 text-4xl font-bold leading-tight text-ink sm:text-5xl">
              Events &amp;<br />health days
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-ink/80">See what&rsquo;s coming up at Link.</p>
        </div>

        {featured ? (
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
            <FeaturedEventCard event={featured} />

            <div className="flex flex-col">
              {nextEvents.length > 0 ? (
                <ul className="flex flex-1 flex-col divide-y divide-slate-200 border-y border-slate-200">
                  {nextEvents.map((e) => (
                    <li key={e.slug} className="flex flex-1 items-center">
                      <EventRow event={e} className="w-full" />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="flex flex-1 items-center border-y border-slate-200 py-8 text-muted">More events will be announced soon.</p>
              )}
              <Link href="/events" className="mt-5 inline-flex items-center gap-2 self-start font-semibold text-ink hover:underline">
                See all events
                <Icon icon="lucide:arrow-right" className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-sm bg-[#F7F9F6] p-10 text-center">
            <p className="text-lg font-bold text-ink">No upcoming events right now</p>
            <p className="mt-2 text-muted">New health days are added regularly. Please check back soon.</p>
          </div>
        )}
      </section>

      <section id="locations" aria-labelledby="locations-heading" className="scroll-mt-28 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="locations-heading" className="text-2xl font-bold text-ink">Our locations</h2>
          <Link href="/find-a-pharmacy" className="font-semibold text-ink hover:underline">Find a pharmacy</Link>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {branches.map((b) => (
            <li key={b.id} className="rounded-sm bg-[#F7F9F6] p-5">
              <p className="font-semibold text-ink">{b.name}</p>
              <p className="mt-1 text-sm text-muted">{b.address}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="careers" aria-labelledby="careers-heading" className="scroll-mt-28 rounded-sm bg-[#F4F8D5] p-8">
        <h2 id="careers-heading" className="text-2xl font-bold text-ink">Careers</h2>
        <p className="mt-2 max-w-2xl text-ink/80">
          We are always looking for people who care about their work. See our open roles, or send us your CV and tell us what you would like to do at Link.
        </p>
        <Link
          href="/careers"
          className="mt-5 inline-flex items-center gap-3 rounded-md bg-ink px-5 py-3 font-semibold text-white transition hover:bg-ink/85"
        >
          View open roles
          <span className="h-5 w-px bg-current opacity-30" aria-hidden />
          <Icon icon="lucide:arrow-right" className="h-4 w-4" aria-hidden />
        </Link>
      </section>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Icon } from "@iconify/react";
import { JobApplicationForm } from "@/components/job-application-form";
import { formatJobDate } from "@/lib/careers";
import { getOpenJob } from "@/lib/careers-store";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const job = await getOpenJob(slug);
  return { title: job ? `${job.title} · Careers` : "Role not found" };
}

export default async function JobPage({ params }: { params: Params }) {
  await connection();
  const { slug } = await params;
  const job = await getOpenJob(slug);
  if (!job) notFound();

  const paragraphs = job.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const requirements = job.requirements.split("\n").map((r) => r.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);

  return (
    <div className="space-y-16">
      <header className="space-y-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-ink hover:underline">Home</Link>
          <Icon icon="lucide:chevron-right" className="h-3.5 w-3.5" aria-hidden />
          <Link href="/careers" className="hover:text-ink hover:underline">Careers</Link>
          <Icon icon="lucide:chevron-right" className="h-3.5 w-3.5" aria-hidden />
          <span className="font-medium text-ink">{job.title}</span>
        </nav>
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-widest text-muted">{job.department}</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight text-ink sm:text-5xl">{job.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-ink/80">{job.summary}</p>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          <section aria-labelledby="role-heading" className="space-y-4">
            <h2 id="role-heading" className="text-2xl font-bold text-ink">About the role</h2>
            {paragraphs.map((p, i) => (
              <p key={i} className="whitespace-pre-line text-lg leading-relaxed text-ink/85">{p}</p>
            ))}
          </section>

          {requirements.length > 0 && (
            <section aria-labelledby="req-heading" className="space-y-4">
              <h2 id="req-heading" className="text-2xl font-bold text-ink">What we are looking for</h2>
              <ul className="space-y-3">
                {requirements.map((r) => (
                  <li key={r} className="flex gap-3 text-lg text-ink/85">
                    <span className="mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand" aria-hidden>
                      <Icon icon="lucide:check" className="h-3.5 w-3.5 text-ink" />
                    </span>
                    {r}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="h-fit space-y-5 rounded-sm bg-ink p-6 text-white lg:sticky lg:top-28">
          <p className="text-sm font-bold uppercase tracking-widest text-white/70">Role details</p>
          <dl className="space-y-4">
            {[
              { icon: "lucide:map-pin", label: "Location", value: job.location },
              { icon: "lucide:clock", label: "Job type", value: job.type },
              { icon: "lucide:building-2", label: "Department", value: job.department },
              { icon: "lucide:calendar", label: "Closing date", value: job.closingDate ? formatJobDate(job.closingDate) : "Open until filled" },
            ].map((row) => (
              <div key={row.label} className="flex gap-3">
                <Icon icon={row.icon} className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
                <div>
                  <dt className="text-xs uppercase tracking-wide text-white/60">{row.label}</dt>
                  <dd className="font-semibold">{row.value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <a
            href="#apply"
            className="flex items-center justify-between gap-3 rounded-md bg-brand px-5 py-3 font-semibold text-ink transition hover:bg-brand-hover"
          >
            Apply now
            <Icon icon="lucide:arrow-down" className="h-4 w-4" aria-hidden />
          </a>
        </aside>
      </div>

      <section id="apply" aria-labelledby="apply-heading" className="scroll-mt-28 grid gap-8 rounded-sm bg-brand p-6 sm:p-10 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-ink/70">Apply</p>
          <h2 id="apply-heading" className="mt-3 text-3xl font-bold leading-tight text-ink sm:text-4xl">{job.title}</h2>
          <p className="mt-4 text-lg leading-relaxed text-ink/80">
            Send us your CV and, if you like, a short cover letter. We read every application.
          </p>
          <Link href="/careers" className="mt-6 inline-flex items-center gap-2 font-semibold text-ink hover:underline">
            <Icon icon="lucide:arrow-left" className="h-4 w-4" aria-hidden />
            See all open roles
          </Link>
        </div>
        <JobApplicationForm job={job.slug} jobTitle={job.title} />
      </section>
    </div>
  );
}

import Link from "next/link";
import { connection } from "next/server";
import { Icon } from "@iconify/react";
import { JobApplicationForm } from "@/components/job-application-form";
import { GENERAL_APPLICATION, type Job } from "@/lib/careers";
import { listOpenJobs } from "@/lib/careers-store";

export const metadata = { title: "Careers" };

// Sample reasons to join. Replace with your real benefits.
const PERKS = [
  { icon: "lucide:graduation-cap", title: "Training & growth", text: "Ongoing training, mentoring and support to develop your career." },
  { icon: "lucide:heart-handshake", title: "Care-first culture", text: "A friendly team that puts patients and each other first." },
  { icon: "lucide:calendar-clock", title: "Flexible shifts", text: "Full-time and part-time roles with shift patterns that work for you." },
  { icon: "lucide:map-pin", title: "Close to home", text: "Roles across our branches and Link Mediclinic." },
];

export default async function CareersPage() {
  await connection(); // jobs are edited in the admin portal and close on their closing date
  const jobs = await listOpenJobs();
  const byDepartment = jobs.reduce<Map<string, Job[]>>((groups, job) => {
    groups.set(job.department, [...(groups.get(job.department) ?? []), job]);
    return groups;
  }, new Map());

  return (
    <div className="space-y-20">
      <header className="space-y-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-ink hover:underline">Home</Link>
          <Icon icon="lucide:chevron-right" className="h-3.5 w-3.5" aria-hidden />
          <span className="font-medium text-ink">Careers</span>
        </nav>

        <div className="grid gap-6 md:grid-cols-2 md:items-end md:gap-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-muted">Careers at Link</p>
            <h1 className="mt-3 text-4xl font-bold leading-tight text-ink sm:text-5xl">
              Work with<br />people who care.
            </h1>
          </div>
          <div className="space-y-5">
            <p className="text-lg leading-relaxed text-ink/80">
              Join the pharmacists, clinicians and support teams behind Link Pharmacy and Link Mediclinic.
            </p>
            <a
              href="#open-roles"
              className="inline-flex items-center gap-3 rounded-md bg-ink px-5 py-3 font-semibold text-white transition hover:bg-ink/85"
            >
              View open roles
              <span className="h-5 w-px bg-current opacity-30" aria-hidden />
              <Icon icon="lucide:arrow-down" className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </header>

      <section aria-labelledby="perks-heading" className="relative left-1/2 w-screen -translate-x-1/2 bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <div className="flex items-center gap-6">
            <p className="shrink-0 text-sm font-bold uppercase tracking-widest">Why Link</p>
            <span className="h-px flex-1 bg-white" aria-hidden />
          </div>
          <h2 id="perks-heading" className="mt-8 max-w-xl text-3xl font-bold leading-tight sm:text-4xl">
            A place to grow,<br />close to your community.
          </h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PERKS.map((perk) => (
              <li key={perk.title} className="rounded-sm bg-white/5 p-6 ring-1 ring-white/10">
                <span className="flex h-11 w-11 items-center justify-center rounded-md bg-brand">
                  <Icon icon={perk.icon} className="h-5 w-5 text-ink" aria-hidden />
                </span>
                <p className="mt-4 font-bold">{perk.title}</p>
                <p className="mt-1 text-sm text-white/75">{perk.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="open-roles" aria-labelledby="roles-heading" className="scroll-mt-28 space-y-10">
        <div className="grid gap-6 md:grid-cols-2 md:items-end md:gap-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-muted">Open roles</p>
            <h2 id="roles-heading" className="mt-3 text-4xl font-bold leading-tight text-ink sm:text-5xl">
              Find your<br />next role.
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-ink/80">
            {jobs.length === 0
              ? "There are no open roles right now, but we would still love to hear from you."
              : `${jobs.length} open ${jobs.length === 1 ? "role" : "roles"} across Link Pharmacy and Link Mediclinic.`}
          </p>
        </div>

        {jobs.length > 0 && (
          <div className="space-y-10">
            {[...byDepartment].map(([department, roles]) => (
              <div key={department}>
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted">{department}</h3>
                <ul className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
                  {roles.map((job) => (
                    <li key={job.slug}>
                      <Link href={`/careers/${job.slug}`} className="group flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:gap-6">
                        <div className="flex-1">
                          <p className="text-lg font-bold text-ink group-hover:underline">{job.title}</p>
                          <p className="mt-1 text-ink/75">{job.summary}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-semibold text-ink">
                            <Icon icon="lucide:map-pin" className="h-3.5 w-3.5" aria-hidden />
                            {job.location}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F8D5] px-3 py-1 font-semibold text-ink">
                            <Icon icon="lucide:clock" className="h-3.5 w-3.5" aria-hidden />
                            {job.type}
                          </span>
                          <Icon icon="lucide:arrow-right" className="ml-2 hidden h-5 w-5 text-ink/40 transition group-hover:translate-x-0.5 group-hover:text-ink sm:block" aria-hidden />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="send-cv" aria-labelledby="cv-heading" className="scroll-mt-28 grid gap-8 rounded-sm bg-brand p-6 sm:p-10 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-ink/70">General application</p>
          <h2 id="cv-heading" className="mt-3 text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Don&rsquo;t see the<br />right role?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ink/80">
            Send us your CV and tell us what you would like to do at Link. We will keep it on file and contact you when a
            suitable role opens.
          </p>
        </div>
        <JobApplicationForm job={GENERAL_APPLICATION} />
      </section>
    </div>
  );
}

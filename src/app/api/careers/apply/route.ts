import { NextResponse } from "next/server";
import { GENERAL_APPLICATION } from "@/lib/careers";
import { createApplication, getOpenJob } from "@/lib/careers-store";
import { applicationSchema } from "@/lib/content/schemas";
import { checkCvFile } from "@/lib/cv-files";
import { notify } from "@/lib/notifications/service";
import { issuesFrom } from "@/lib/portal/schemas";
import { checkLimits, clientIp, tooManyRequests } from "@/lib/rate-limit";

/** Public job application with a CV upload. `job` is a job's slug, or "general" for an open CV submission. */
export async function POST(request: Request) {
  const limit = await checkLimits([{ key: `apply:ip:${clientIp(request)}`, limit: 10, windowSeconds: 60 * 60 }]);
  if (!limit.allowed) return tooManyRequests(limit);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }

  const parsed = applicationSchema.safeParse({
    job: form.get("job"),
    name: form.get("name"),
    email: form.get("email"),
    phone: form.get("phone"),
    coverLetter: String(form.get("coverLetter") ?? ""),
    consent: form.get("consent"),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields", issues: issuesFrom(parsed.error) }, { status: 422 });
  }

  const { job: jobSlug, name, email, phone, coverLetter } = parsed.data;
  let jobTitle = "General application";
  if (jobSlug !== GENERAL_APPLICATION) {
    const job = await getOpenJob(jobSlug);
    if (!job) return NextResponse.json({ error: "This role is no longer open for applications" }, { status: 410 });
    jobTitle = job.title;
  }

  const file = form.get("cv");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please attach your CV", issues: { cv: ["Choose your CV file"] } }, { status: 422 });
  }
  const cv = await checkCvFile(file);
  if ("problem" in cv) {
    return NextResponse.json({ error: "Your CV cannot be uploaded", issues: { cv: [cv.problem] } }, { status: 422 });
  }

  await createApplication({ jobSlug, jobTitle, name, email, phone, coverLetter }, cv);
  await notify({
    type: "application",
    title: `New application from ${name}`,
    body: jobTitle,
    href: "/admin/applications",
    permission: "careers:manage",
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}

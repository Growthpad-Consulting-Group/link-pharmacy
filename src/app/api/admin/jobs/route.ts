import { NextResponse } from "next/server";
import { recordAudit } from "@/lib/admin/audit";
import { authorize } from "@/lib/admin/session";
import { createJob, listAllJobs } from "@/lib/careers-store";
import { jobSchema } from "@/lib/content/schemas";
import { issuesFrom } from "@/lib/portal/schemas";

/** Every job post, including drafts and closed roles. */
export async function GET() {
  const auth = await authorize("careers:manage");
  if ("response" in auth) return auth.response;
  return NextResponse.json({ jobs: await listAllJobs() });
}

export async function POST(request: Request) {
  const auth = await authorize("careers:manage");
  if ("response" in auth) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = jobSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields", issues: issuesFrom(parsed.error) }, { status: 422 });
  }
  const { slug, ...input } = parsed.data;
  if (!slug) {
    return NextResponse.json({ error: "Please check the highlighted fields", issues: { slug: ["Enter a web address for the job"] } }, { status: 422 });
  }

  if (!(await createJob(slug, input))) {
    return NextResponse.json({ error: "A job with this web address already exists", issues: { slug: ["This address is already used"] } }, { status: 409 });
  }
  await recordAudit(auth.admin.id, "job.create", slug, input.title);
  return NextResponse.json({ slug }, { status: 201 });
}

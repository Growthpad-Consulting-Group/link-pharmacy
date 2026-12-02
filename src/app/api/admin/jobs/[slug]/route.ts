import { NextResponse } from "next/server";
import { recordAudit } from "@/lib/admin/audit";
import { authorize } from "@/lib/admin/session";
import { deleteJob, getJobForEdit, updateJob } from "@/lib/careers-store";
import { jobSchema } from "@/lib/content/schemas";
import { issuesFrom } from "@/lib/portal/schemas";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Params) {
  const auth = await authorize("careers:manage");
  if ("response" in auth) return auth.response;
  const { slug } = await params;
  const job = await getJobForEdit(slug);
  if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });
  return NextResponse.json({ job });
}

export async function PUT(request: Request, { params }: Params) {
  const auth = await authorize("careers:manage");
  if ("response" in auth) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = jobSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields", issues: issuesFrom(parsed.error) }, { status: 422 });
  }

  const { slug } = await params;
  // The web address cannot change after creation, so any slug in the body is ignored.
  const { slug: _ignored, ...input } = parsed.data;
  void _ignored;
  if (!(await updateJob(slug, input))) return NextResponse.json({ error: "Job not found" }, { status: 404 });
  await recordAudit(auth.admin.id, "job.update", slug, input.title);
  return NextResponse.json({ slug });
}

export async function DELETE(_request: Request, { params }: Params) {
  const auth = await authorize("careers:manage");
  if ("response" in auth) return auth.response;
  const { slug } = await params;
  if (!(await deleteJob(slug))) return NextResponse.json({ error: "Job not found" }, { status: 404 });
  await recordAudit(auth.admin.id, "job.delete", slug);
  return NextResponse.json({ ok: true });
}

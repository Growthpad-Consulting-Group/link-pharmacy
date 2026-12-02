import { NextResponse } from "next/server";
import { recordAudit } from "@/lib/admin/audit";
import { authorize } from "@/lib/admin/session";
import { deleteApplication, getApplication, updateApplication } from "@/lib/careers-store";
import { applicationUpdateSchema } from "@/lib/content/schemas";
import { issuesFrom } from "@/lib/portal/schemas";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const auth = await authorize("careers:manage");
  if ("response" in auth) return auth.response;
  const { id } = await params;
  const application = await getApplication(id);
  if (!application) return NextResponse.json({ error: "Application not found" }, { status: 404 });
  await recordAudit(auth.admin.id, "application.view", id, application.name);
  return NextResponse.json({ application });
}

/** Changes the status and/or the private notes. */
export async function PATCH(request: Request, { params }: Params) {
  const auth = await authorize("careers:manage");
  if ("response" in auth) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = applicationUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields", issues: issuesFrom(parsed.error) }, { status: 422 });
  }

  const { id } = await params;
  if (!(await updateApplication(id, parsed.data))) return NextResponse.json({ error: "Application not found" }, { status: 404 });
  await recordAudit(auth.admin.id, "application.update", id, parsed.data.status ?? "notes");
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Params) {
  const auth = await authorize("careers:manage");
  if ("response" in auth) return auth.response;
  const { id } = await params;
  if (!(await deleteApplication(id))) return NextResponse.json({ error: "Application not found" }, { status: 404 });
  await recordAudit(auth.admin.id, "application.delete", id);
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { recordAudit } from "@/lib/admin/audit";
import { authorize } from "@/lib/admin/session";
import { getApplicationCv } from "@/lib/careers-store";
import { readCvFile } from "@/lib/cv-files";

/** Downloads the applicant's CV. Never cached, and every download is recorded. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorize("careers:manage");
  if ("response" in auth) return auth.response;

  const { id } = await params;
  const doc = await getApplicationCv(id);
  if (!doc) return NextResponse.json({ error: "Application not found" }, { status: 404 });

  await recordAudit(auth.admin.id, "application.cv_download", id, doc.name);
  const bytes = await readCvFile(doc.cvFileId);

  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": doc.cvType,
      "Content-Disposition": `attachment; filename="${doc.cvName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

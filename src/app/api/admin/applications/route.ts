import { NextResponse } from "next/server";
import { authorize } from "@/lib/admin/session";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@/lib/careers";
import { countApplicationsByStatus, listApplications } from "@/lib/careers-store";

/** Applications, newest first. Optional ?status= and ?job= filters. */
export async function GET(request: Request) {
  const auth = await authorize("careers:manage");
  if ("response" in auth) return auth.response;

  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status") ?? "";
  const status = (APPLICATION_STATUSES as readonly string[]).includes(statusParam) ? (statusParam as ApplicationStatus) : undefined;
  const job = url.searchParams.get("job")?.slice(0, 120) || undefined;

  const [applications, counts] = await Promise.all([listApplications({ status, job }), countApplicationsByStatus(job)]);
  return NextResponse.json({ applications, counts });
}

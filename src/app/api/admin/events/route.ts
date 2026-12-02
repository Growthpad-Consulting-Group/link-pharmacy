import { NextResponse } from "next/server";
import { recordAudit } from "@/lib/admin/audit";
import { authorize } from "@/lib/admin/session";
import { eventSchema } from "@/lib/content/schemas";
import { createEvent, listAllEvents } from "@/lib/content/store";
import { issuesFrom } from "@/lib/portal/schemas";

/** Every event, including drafts and past events. */
export async function GET() {
  const auth = await authorize("content:manage");
  if ("response" in auth) return auth.response;
  return NextResponse.json({ events: await listAllEvents() });
}

export async function POST(request: Request) {
  const auth = await authorize("content:manage");
  if ("response" in auth) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields", issues: issuesFrom(parsed.error) }, { status: 422 });
  }
  const { slug, ...input } = parsed.data;
  if (!slug) {
    return NextResponse.json({ error: "Please check the highlighted fields", issues: { slug: ["Enter a web address for the event"] } }, { status: 422 });
  }

  if (!(await createEvent(slug, input))) {
    return NextResponse.json({ error: "An event with this web address already exists", issues: { slug: ["This address is already used"] } }, { status: 409 });
  }
  await recordAudit(auth.admin.id, "event.create", slug, input.title);
  return NextResponse.json({ slug }, { status: 201 });
}

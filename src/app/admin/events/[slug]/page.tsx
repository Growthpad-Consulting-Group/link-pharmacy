import { EventEditor } from "@/components/admin/event-editor";

export default async function EditEventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <EventEditor slug={slug} />;
}

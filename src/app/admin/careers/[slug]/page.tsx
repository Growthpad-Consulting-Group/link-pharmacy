import { JobEditor } from "@/components/admin/job-editor";

export default async function EditJobPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <JobEditor slug={slug} />;
}

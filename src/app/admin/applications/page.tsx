import { Suspense } from "react";
import { ApplicationsList } from "@/components/admin/applications-list";
import { TableSkeleton } from "@/components/admin/loading";

export default function AdminApplicationsPage() {
  // The list reads its filters from the address bar, which needs a Suspense boundary.
  return (
    <Suspense fallback={<TableSkeleton rows={4} />}>
      <ApplicationsList />
    </Suspense>
  );
}

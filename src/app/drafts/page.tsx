import React, { Suspense } from "react";
import { EmailComposer } from "@/components/EmailComposer";

export default function DraftsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-slate-500">
          Loading email workspace...
        </div>
      }
    >
      <EmailComposer />
    </Suspense>
  );
}

import React, { Suspense } from "react";
import { OnboardingFlow } from "@/components/OnboardingFlow";

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-16 w-80 animate-pulse rounded-lg bg-slate-100" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-xl bg-slate-100 lg:col-span-7" />
            <div className="h-96 animate-pulse rounded-xl bg-slate-100 lg:col-span-5" />
          </div>
        </div>
      }
    >
      <OnboardingFlow />
    </Suspense>
  );
}

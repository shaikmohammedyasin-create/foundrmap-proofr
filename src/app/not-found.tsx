import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto my-16 max-w-md rounded-2xl border border-slate-200 bg-slate-50/60 p-8 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white">
        <Compass className="h-5 w-5" />
      </div>
      <h1 className="mt-4 text-xl font-semibold text-slate-900">
        Page not found
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        The FoundrMap route you requested does not exist.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex items-center rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F2937]"
      >
        Back to FoundrMap
      </Link>
    </div>
  );
}

"use client";

import React from "react";

export function BlueGridLoader({
  title,
  subtitle,
}: {
  title?: string;
  subtitle?: string;
}) {
  const delays = [0, 120, 240, 120, 240, 360, 240, 360, 480];
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
        {delays.map((delay, i) => (
          <span
            key={i}
            className="h-3 w-3 animate-pulse rounded-[3px] bg-[#0038FF]"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
      {title && (
        <p className="mt-4 text-sm font-semibold text-slate-900">{title}</p>
      )}
      {subtitle && (
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      )}
    </div>
  );
}

import React from "react";

interface BoardContainerProps {
  title: string;
  subtitle: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

export function BoardContainer({
  title,
  subtitle,
  rightSlot,
  children,
}: BoardContainerProps) {
  return (
    <div className="bg-white/95 border-4 border-slate-300 rounded-3xl p-4 sm:p-8 lg:p-10 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.12)] relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 sm:pb-6 mb-6 sm:mb-8 border-b-2 border-slate-200">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 leading-relaxed">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {rightSlot}
          <div className="hidden md:flex items-center gap-2 bg-slate-100 p-2 rounded-xl border border-slate-200">
            <span className="w-2.5 h-7 rounded-sm bg-slate-900" title="Marker Hitam" />
            <span className="w-2.5 h-7 rounded-sm bg-blue-600" title="Marker Biru" />
            <span className="w-2.5 h-7 rounded-sm bg-rose-600" title="Marker Merah" />
            <span className="w-2.5 h-7 rounded-sm bg-emerald-600" title="Marker Hijau" />
          </div>
        </div>
      </div>

      {children}
    </div>
  );
}

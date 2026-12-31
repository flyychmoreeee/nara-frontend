"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Megaphone,
  CalendarRange,
  GraduationCap,
  UserCheck,
} from "lucide-react";
import { useActiveSemester } from "@/hooks/actions/useSemestersActions";

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Tugas",
    shortLabel: "Tugas",
    icon: ClipboardList,
  },
  {
    href: "/announcements",
    label: "Informasi",
    shortLabel: "Info",
    icon: Megaphone,
  },
  {
    href: "/semesters",
    label: "Semester",
    shortLabel: "Semester",
    icon: CalendarRange,
  },
  {
    href: "/lecturers",
    label: "Dosen",
    shortLabel: "Dosen",
    icon: GraduationCap,
  },
  {
    href: "/course-pics",
    label: "Penanggung Jawab",
    shortLabel: "PJ",
    icon: UserCheck,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { activeSemester } = useActiveSemester();
  const activeSemesterName = activeSemester?.name || "";

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen whiteboard-dots text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white/95 border-r-2 border-slate-200 z-30">
        {/* Brand */}
        <div className="px-5 py-5 border-b border-slate-200">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
              N
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900 leading-none">
                NARA
              </p>
              {activeSemesterName && (
                <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[140px]">
                  {activeSemesterName}
                </p>
              )}
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                  active
                    ? "bg-slate-900 text-white font-semibold"
                    : "text-slate-600 font-medium hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-white" : "text-slate-400"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
            N
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-900">
            NARA
          </span>
        </Link>
        {activeSemesterName && (
          <span className="text-xs text-slate-500 font-medium truncate max-w-[180px]">
            {activeSemesterName}
          </span>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-3 sm:px-6 lg:px-8 py-5 sm:py-8 pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Utama"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200"
      >
        <div className="grid grid-cols-5 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl transition-colors active:scale-95 ${
                  active
                    ? "text-slate-900 font-semibold"
                    : "text-slate-400 font-medium hover:text-slate-700"
                }`}
              >
                <span
                  className={`w-10 h-6 rounded-full flex items-center justify-center transition-colors ${
                    active ? "bg-slate-900 text-white" : "bg-transparent"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-[11px] leading-none truncate max-w-full">
                  {item.shortLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

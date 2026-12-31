"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PaginationMeta } from "@/types";

interface PaginationBarProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

export function PaginationBar({
  pagination,
  onPageChange,
  isLoading = false,
}: PaginationBarProps) {
  const { total, per_page, current_page, last_page } = pagination;
  if (total === 0) return null;

  const start = (current_page - 1) * per_page + 1;
  const end = Math.min(current_page * per_page, total);

  return (
    <div className="px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-2.5">
      <p className="text-xs text-slate-500">
        Menampilkan {start}–{end} dari {total} data
      </p>

      {last_page > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isLoading || current_page <= 1}
            onClick={() => onPageChange(current_page - 1)}
            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Sebelumnya
          </button>

          <span className="text-xs text-slate-600 px-2 font-mono">
            {current_page} / {last_page}
          </span>

          <button
            type="button"
            disabled={isLoading || current_page >= last_page}
            onClick={() => onPageChange(current_page + 1)}
            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            Berikutnya
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

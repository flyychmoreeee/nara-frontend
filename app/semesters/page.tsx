"use client";

import React from "react";
import {
  CalendarRange,
  Check,
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { useSemestersPage } from "@/hooks/pages/useSemestersPage";
import { BoardContainer } from "@/components/BoardContainer";
import { PaginationBar } from "@/components/PaginationBar";

export default function SemestersPage() {
  const {
    semesters,
    pagination,
    isLoading,
    isFetching,
    loadError,
    refetch,
    setPage,
    search,
    setSearch,
    confirmDeleteId,
    setConfirmDeleteId,
    busyId,
    handleStartCreate,
    handleEdit,
    handleActivate,
    handleDelete,
    formRef,
    editingId,
    name,
    setName,
    isActive,
    setIsActive,
    errorMsg,
    setErrorMsg,
    isSubmitting,
    handleSubmit,
    resetForm,
  } = useSemestersPage();

  return (
    <BoardContainer
      title="Semester"
      subtitle="Atur semester aktif dan arsip semester sebelumnya."
      rightSlot={
        <button
          type="button"
          onClick={handleStartCreate}
          className="flex items-center gap-1.5 text-xs font-semibold bg-slate-900 text-white px-3.5 py-2.5 rounded-xl hover:bg-slate-800 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Semester
        </button>
      }
    >
      {/* List */}
      <div className="bg-white border-2 border-slate-300 rounded-2xl shadow-[4px_4px_0px_0px_rgba(203,213,225,0.9)] overflow-hidden mb-8">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Daftar Semester
          </h2>
          <span className="text-xs text-slate-400">{pagination.total} data</span>
        </div>

        <div className="px-3 sm:px-4 py-3 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari semester..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12 gap-2">
            <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />
            <span className="text-xs text-slate-500">Memuat semester...</span>
          </div>
        ) : loadError ? (
          <div className="px-5 py-10 text-center">
            <AlertCircle className="w-6 h-6 text-rose-400 mx-auto mb-2" />
            <p className="text-xs text-slate-600 mb-3">{loadError}</p>
            <button
              type="button"
              onClick={refetch}
              className="text-xs font-medium text-slate-700 bg-white border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Coba Lagi
            </button>
          </div>
        ) : semesters.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <CalendarRange className="w-7 h-7 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500">Belum ada semester.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {semesters.map((sem) => {
              const isConfirming = confirmDeleteId === sem.id;
              const isBusy = busyId === sem.id;
              return (
                <div
                  key={sem.id}
                  className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    sem.is_active ? "bg-emerald-50/40" : "bg-white"
                  } ${isBusy ? "opacity-60" : ""}`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {sem.name}
                      </h3>
                      {sem.is_active && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Aktif
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {sem.courses_count ?? 0} mata kuliah
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!sem.is_active && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleActivate(sem)}
                        className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Aktifkan
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleEdit(sem)}
                      className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>

                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(sem)}
                          className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-rose-600 text-white active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                        >
                          Ya, Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-white text-slate-600 border border-slate-200 active:scale-95 transition-all cursor-pointer"
                        >
                          Batal
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(sem.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!isLoading && !loadError && (
          <PaginationBar
            pagination={pagination}
            onPageChange={setPage}
            isLoading={isFetching}
          />
        )}
      </div>

      {/* Form */}
      <div ref={formRef} className="pt-8 border-t-2 border-slate-200">
        <div className="max-w-xl bg-white border-2 border-slate-300 rounded-2xl p-4 sm:p-6 shadow-[4px_4px_0px_0px_rgba(203,213,225,0.9)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              {editingId !== null ? "Edit Semester" : "Tambah Semester"}
            </h2>
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Batal
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-700 block mb-1.5">
                Nama semester <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                maxLength={255}
                placeholder="Misal: Semester 2 — 2025/2026 (Genap)"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrorMsg(null);
                }}
                className="w-full bg-white border-2 border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-900 transition-colors"
              />
              {errorMsg && (
                <p className="text-xs text-rose-600 mt-1">{errorMsg}</p>
              )}
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
              />
              <span className="text-xs text-slate-700">
                Jadikan sebagai semester aktif
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-slate-900 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-slate-800 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
              >
                {isSubmitting && (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                )}
                {isSubmitting
                  ? "Menyimpan..."
                  : editingId !== null
                    ? "Simpan Perubahan"
                    : "Simpan Semester"}
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={resetForm}
                className="text-xs sm:text-sm font-medium text-slate-600 bg-white border-2 border-slate-300 px-4 py-2.5 rounded-xl hover:bg-slate-50 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      </div>
    </BoardContainer>
  );
}

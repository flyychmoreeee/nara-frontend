"use client";

import React from "react";
import {
  Megaphone,
  Search,
  CalendarDays,
  Link2,
  FileText,
  Image as ImageIcon,
  Upload,
  X,
  Send,
  Pencil,
  Trash2,
  Plus,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { formatFileSize, formatRelativeDateTime } from "@/lib/format";
import { useAnnouncementsPage } from "@/hooks/pages/useAnnouncementsPage";
import { BoardContainer } from "@/components/BoardContainer";
import { CalendarModal } from "@/components/CalendarModal";
import { PaginationBar } from "@/components/PaginationBar";

export default function AnnouncementsPage() {
  const {
    announcements,
    pagination,
    isLoading,
    isFetching,
    loadError,
    refetch,
    setPage,
    search,
    handleSearchChange,
    statusFilter,
    handleStatusFilterChange,
    confirmDeleteId,
    setConfirmDeleteId,
    busyId,
    handleStartCreate,
    handleEdit,
    handleToggleActive,
    handleBroadcast,
    handleDelete,
    formRef,
    fileInputRef,
    editingId,
    title,
    setTitle,
    content,
    setContent,
    actionUrl,
    setActionUrl,
    deadline,
    setDeadline,
    isCalendarModalOpen,
    setIsCalendarModalOpen,
    isActive,
    setIsActive,
    existingAttachments,
    newFiles,
    totalAttachmentsCount,
    previewDue,
    errorMsg,
    setErrorMsg,
    isSubmitting,
    isDeletingAttachment,
    handleFilePick,
    handleRemoveNewFile,
    handleRemoveExistingAttachment,
    handleSubmit,
    resetForm,
  } = useAnnouncementsPage();

  return (
    <BoardContainer
      title="Informasi"
      subtitle="Daftar informasi kelas dan lampiran untuk pengingat harian."
      rightSlot={
        <button
          type="button"
          onClick={handleStartCreate}
          className="flex items-center gap-1.5 text-xs font-semibold bg-slate-900 text-white px-3.5 py-2.5 rounded-xl hover:bg-slate-800 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Informasi
        </button>
      }
    >
      {/* List */}
      <div className="bg-white border-2 border-slate-300 rounded-2xl shadow-[4px_4px_0px_0px_rgba(203,213,225,0.9)] overflow-hidden mb-8">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Daftar Informasi
          </h2>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {(
              [
                { key: "active", label: "Aktif" },
                { key: "inactive", label: "Arsip" },
                { key: "all", label: "Semua" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleStatusFilterChange(tab.key)}
                className={`text-xs font-medium px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  statusFilter === tab.key
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="px-3 sm:px-4 py-3 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari judul atau keterangan..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12 gap-2">
            <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />
            <span className="text-xs text-slate-500">Memuat informasi...</span>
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
        ) : announcements.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Megaphone className="w-7 h-7 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500">Belum ada informasi.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {announcements.map((item) => {
              const due = formatRelativeDateTime(item.deadline);
              const isConfirming = confirmDeleteId === item.id;
              const isBusy = busyId === item.id;

              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 transition-colors ${
                    !item.is_active ? "bg-slate-50/60" : "bg-white"
                  } ${isBusy ? "opacity-60" : ""}`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                        {item.title}
                      </h3>
                      {statusFilter === "all" && !item.is_active && (
                        <span className="text-[11px] text-slate-400">(Arsip)</span>
                      )}
                    </div>

                    {due && (
                      <p
                        className={`inline-flex items-center gap-1.5 mt-1 text-xs ${
                          due.isPast ? "text-rose-600 font-medium" : "text-slate-500"
                        }`}
                      >
                        <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Batas: {due.formatted} · {due.relative}
                        </span>
                      </p>
                    )}

                    {item.content && (
                      <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed whitespace-pre-line">
                        {item.content}
                      </p>
                    )}

                    {item.action_url && (
                      <a
                        href={item.action_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 mt-2 text-xs text-blue-600 hover:underline break-all"
                      >
                        <Link2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.action_url}</span>
                      </a>
                    )}

                    {item.attachments && item.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {item.attachments.map((att) => (
                          <a
                            key={att.id}
                            href={att.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                          >
                            {att.file_type === "pdf" ? (
                              <FileText className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            ) : (
                              <ImageIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            )}
                            <span className="truncate max-w-[180px] sm:max-w-[240px]">
                              {att.file_name}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {formatFileSize(att.file_size)}
                            </span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 mt-3.5 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleBroadcast(item)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Kirim ke Grup
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(item)}
                      className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                    >
                      {item.is_active ? "Arsipkan" : "Aktifkan"}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleEdit(item)}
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
                          onClick={() => handleDelete(item)}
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
                        onClick={() => setConfirmDeleteId(item.id)}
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

      {/* Form + Preview */}
      <div ref={formRef} className="pt-8 border-t-2 border-slate-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-7 bg-white border-2 border-slate-300 rounded-2xl p-4 sm:p-6 shadow-[4px_4px_0px_0px_rgba(203,213,225,0.9)]">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-slate-900">
                {editingId !== null ? "Edit Informasi" : "Tambah Informasi"}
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
                  Judul <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  maxLength={255}
                  placeholder="Misal: Lengkapi biodata di SIAKAD"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="w-full bg-white border-2 border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-900 transition-colors"
                />
                {errorMsg && (
                  <p className="text-xs text-rose-600 mt-1">{errorMsg}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1.5">
                  Keterangan
                </label>
                <textarea
                  rows={4}
                  placeholder="Tulis detail informasi atau langkah yang perlu dilakukan..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-white border-2 border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-900 transition-colors resize-y"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1.5">
                  Link terkait (opsional)
                </label>
                <input
                  type="url"
                  placeholder="https://siakad.kampus.ac.id"
                  value={actionUrl}
                  onChange={(e) => setActionUrl(e.target.value)}
                  className="w-full bg-white border-2 border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-900 transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Batas waktu (opsional)
                  </label>
                  {previewDue && (
                    <span
                      className={`text-xs font-medium ${
                        previewDue.isPast ? "text-rose-600" : "text-emerald-700"
                      }`}
                    >
                      {previewDue.relative}
                    </span>
                  )}
                </div>

                <div
                  onClick={() => setIsCalendarModalOpen(true)}
                  className="w-full bg-white border-2 border-slate-300 hover:border-slate-900 rounded-xl px-3.5 py-2.5 text-sm flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div className="flex items-center overflow-hidden">
                    {previewDue ? (
                      <span className="font-medium text-slate-900 truncate text-sm">
                        {previewDue.formatted}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-sm">
                        Pilih batas waktu...
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {deadline && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeadline("");
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition cursor-pointer"
                        title="Hapus batas waktu"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <span className="text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg border border-slate-300 hidden sm:inline">
                      Pilih Tanggal
                    </span>
                    <span className="sm:hidden p-1">
                      <CalendarDays className="w-4 h-4 text-slate-600" />
                    </span>
                  </div>
                </div>

                <CalendarModal
                  isOpen={isCalendarModalOpen}
                  onClose={() => setIsCalendarModalOpen(false)}
                  value={deadline}
                  onChange={setDeadline}
                  onClear={() => setDeadline("")}
                />
              </div>

              {/* Attachments */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Lampiran (PDF atau gambar)
                  </label>
                  <span className="text-xs text-slate-400">
                    {totalAttachmentsCount}/5 file
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,image/png,image/jpeg,image/webp"
                  onChange={handleFilePick}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-slate-300 hover:border-slate-500 bg-slate-50/70 rounded-xl px-4 py-4 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-slate-500" />
                  <span className="text-xs font-medium text-slate-700">
                    Pilih file PDF atau gambar
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Maksimal 5 MB per file
                  </span>
                </button>

                {(existingAttachments.length > 0 || newFiles.length > 0) && (
                  <div className="mt-2.5 space-y-1.5">
                    {existingAttachments.map((att) => (
                      <div
                        key={`existing-${att.id}`}
                        className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {att.file_type === "pdf" ? (
                            <FileText className="w-4 h-4 text-rose-500 shrink-0" />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-blue-500 shrink-0" />
                          )}
                          <span className="text-xs text-slate-800 truncate">
                            {att.file_name}
                          </span>
                          <span className="text-[11px] text-slate-400 shrink-0">
                            {formatFileSize(att.file_size)}
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={isDeletingAttachment}
                          onClick={() => handleRemoveExistingAttachment(att)}
                          className="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Hapus lampiran"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    {newFiles.map((file, idx) => (
                      <div
                        key={`new-${file.name}-${idx}`}
                        className="flex items-center justify-between gap-2 bg-blue-50/40 border border-blue-200 rounded-xl px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {file.type === "application/pdf" ? (
                            <FileText className="w-4 h-4 text-rose-500 shrink-0" />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-blue-500 shrink-0" />
                          )}
                          <span className="text-xs text-slate-800 truncate">
                            {file.name}
                          </span>
                          <span className="text-[11px] text-slate-400 shrink-0">
                            {formatFileSize(file.size)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveNewFile(idx)}
                          className="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Hapus file"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span className="text-xs text-slate-700">
                  Sertakan dalam pengingat harian WhatsApp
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
                      : "Simpan Informasi"}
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

          <div className="lg:col-span-5 bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-4 sm:p-5">
            <p className="text-xs font-semibold text-amber-900 mb-3">
              Pratinjau Pesan WhatsApp
            </p>

            <div className="bg-white border border-amber-200 rounded-xl p-3.5 text-xs text-slate-700 font-mono leading-relaxed whitespace-pre-wrap break-words">
              <p className="font-semibold text-slate-900">INFO &amp; PENGUMUMAN KELAS</p>
              <p className="mt-2">
                1. {title.trim() || "Judul informasi..."}
              </p>
              {previewDue && (
                <p className="text-slate-600">
                  Batas: {previewDue.formatted} ({previewDue.relative})
                </p>
              )}
              {content.trim() && <p className="mt-1.5 text-slate-600">{content.trim()}</p>}
              {actionUrl.trim() && (
                <p className="mt-1.5 text-blue-700">Link: {actionUrl.trim()}</p>
              )}
              {(existingAttachments.length > 0 || newFiles.length > 0) && (
                <div className="mt-2 space-y-0.5">
                  <p className="font-semibold text-slate-800">Lampiran:</p>
                  {existingAttachments.map((att) => (
                    <p key={`prev-ex-${att.id}`} className="text-slate-600">
                      - {att.file_name}
                    </p>
                  ))}
                  {newFiles.map((file, idx) => (
                    <p key={`prev-new-${file.name}-${idx}`} className="text-slate-600">
                      - {file.name}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </BoardContainer>
  );
}

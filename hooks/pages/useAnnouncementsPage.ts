"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Announcement, AnnouncementAttachment } from "@/types";
import { ApiError, EMPTY_PAGINATION } from "@/lib/api";
import { formatRelativeDateTime, toDatetimeLocalValue } from "@/lib/format";
import { toast } from "@/components/ui/toast";
import {
  useAnnouncementsQuery,
  useBroadcastAnnouncement,
  useDeleteAnnouncement,
  useDeleteAnnouncementAttachment,
  useSaveAnnouncement,
  useToggleAnnouncementActive,
} from "@/hooks/actions/useAnnouncementsActions";

export function useAnnouncementsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"active" | "inactive" | "all">("active");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  // Form state
  const formRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [actionUrl, setActionUrl] = useState("");
  const [deadline, setDeadline] = useState("");
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [existingAttachments, setExistingAttachments] = useState<AnnouncementAttachment[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Action hooks
  const query = useAnnouncementsQuery({
    page,
    per_page: 10,
    is_active:
      statusFilter === "active"
        ? true
        : statusFilter === "inactive"
          ? false
          : undefined,
    search: debouncedSearch || undefined,
  });
  const saveMutation = useSaveAnnouncement();
  const toggleActiveMutation = useToggleAnnouncementActive();
  const broadcastMutation = useBroadcastAnnouncement();
  const deleteMutation = useDeleteAnnouncement();
  const deleteAttachmentMutation = useDeleteAnnouncementAttachment();

  const announcements = query.data?.items ?? [];
  const pagination = query.data?.pagination ?? EMPTY_PAGINATION;
  const loadError = query.isError
    ? query.error instanceof ApiError
      ? query.error.message
      : "Gagal memuat daftar informasi."
    : null;

  const totalAttachmentsCount = existingAttachments.length + newFiles.length;

  const previewDue = useMemo(
    () => formatRelativeDateTime(deadline ? new Date(deadline).toISOString() : null),
    [deadline]
  );

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setContent("");
    setActionUrl("");
    setDeadline("");
    setIsActive(true);
    setExistingAttachments([]);
    setNewFiles([]);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleStartCreate = () => {
    resetForm();
    scrollToForm();
  };

  const handleEdit = (item: Announcement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content || "");
    setActionUrl(item.action_url || "");
    setDeadline(toDatetimeLocalValue(item.deadline));
    setIsActive(item.is_active);
    setExistingAttachments(item.attachments || []);
    setNewFiles([]);
    setErrorMsg(null);
    scrollToForm();
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusFilterChange = (filter: "active" | "inactive" | "all") => {
    setStatusFilter(filter);
    setPage(1);
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remaining = 5 - totalAttachmentsCount;
    if (remaining <= 0) {
      toast.add({
        type: "error",
        title: "Maksimal 5 lampiran",
        description: "Hapus salah satu lampiran terlebih dahulu.",
      });
      return;
    }

    const accepted: File[] = [];
    for (const file of files.slice(0, remaining)) {
      const isPdf = file.type === "application/pdf";
      const isImage = file.type.startsWith("image/");
      if (!isPdf && !isImage) {
        toast.add({
          type: "error",
          title: "Format tidak didukung",
          description: `${file.name} harus berupa PDF atau gambar.`,
        });
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.add({
          type: "error",
          title: "Ukuran file melebihi 5 MB",
          description: file.name,
        });
        continue;
      }
      accepted.push(file);
    }

    if (accepted.length > 0) {
      setNewFiles((prev) => [...prev, ...accepted]);
    }
    e.target.value = "";
  };

  const handleRemoveNewFile = (index: number) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveExistingAttachment = (att: AnnouncementAttachment) => {
    if (editingId === null) return;
    deleteAttachmentMutation.mutate(
      { announcementId: editingId, attachment: att },
      {
        onSuccess: () => {
          setExistingAttachments((prev) => prev.filter((a) => a.id !== att.id));
          toast.add({
            type: "success",
            title: "Lampiran dihapus",
            description: att.file_name,
          });
        },
        onError: (err) => {
          toast.add({
            type: "error",
            title: "Gagal menghapus lampiran",
            description: err instanceof ApiError ? err.message : "Terjadi kesalahan.",
          });
        },
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg("Judul informasi wajib diisi.");
      return;
    }

    const trimmedTitle = title.trim();
    const isEditing = editingId !== null;
    const isoDeadline = deadline ? new Date(deadline).toISOString() : null;

    saveMutation.mutate(
      {
        id: editingId,
        payload: {
          title: trimmedTitle,
          content: content.trim() || null,
          action_url: actionUrl.trim() || null,
          deadline: isoDeadline,
          is_active: isActive,
          files: newFiles,
        },
      },
      {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: isEditing ? "Informasi diperbarui" : "Informasi ditambahkan",
            description: trimmedTitle,
          });
          resetForm();
          setPage(1);
        },
        onError: (err) => {
          const msg =
            err instanceof ApiError ? err.message : "Gagal menyimpan informasi.";
          setErrorMsg(msg);
          toast.add({ type: "error", title: "Gagal menyimpan", description: msg });
        },
      }
    );
  };

  const handleToggleActive = (item: Announcement) => {
    setBusyId(item.id);
    toggleActiveMutation.mutate(item, {
      onSuccess: () => {
        toast.add({
          type: "info",
          title: !item.is_active ? "Informasi diaktifkan" : "Informasi diarsipkan",
          description: item.title,
        });
      },
      onError: (err) => {
        toast.add({
          type: "error",
          title: "Gagal mengubah status",
          description: err instanceof ApiError ? err.message : "Terjadi kesalahan.",
        });
      },
      onSettled: () => setBusyId(null),
    });
  };

  const handleBroadcast = (item: Announcement) => {
    setBusyId(item.id);
    broadcastMutation.mutate(item, {
      onSuccess: () => {
        toast.add({
          type: "success",
          title: "Pesan dikirim ke grup",
          description: item.title,
        });
      },
      onError: (err) => {
        toast.add({
          type: "error",
          title: "Gagal mengirim ke grup",
          description: err instanceof ApiError ? err.message : "Terjadi kesalahan.",
        });
      },
      onSettled: () => setBusyId(null),
    });
  };

  const handleDelete = (item: Announcement) => {
    setBusyId(item.id);
    deleteMutation.mutate(item, {
      onSuccess: () => {
        setConfirmDeleteId(null);
        if (editingId === item.id) resetForm();
        toast.add({
          type: "success",
          title: "Informasi dihapus",
          description: item.title,
        });
        if (announcements.length === 1 && page > 1) {
          setPage((p) => p - 1);
        }
      },
      onError: (err) => {
        toast.add({
          type: "error",
          title: "Gagal menghapus",
          description: err instanceof ApiError ? err.message : "Terjadi kesalahan.",
        });
      },
      onSettled: () => setBusyId(null),
    });
  };

  return {
    // List state
    announcements,
    pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    loadError,
    refetch: () => query.refetch(),
    setPage,
    search,
    handleSearchChange,
    statusFilter,
    handleStatusFilterChange,
    confirmDeleteId,
    setConfirmDeleteId,
    busyId,

    // Item actions
    handleStartCreate,
    handleEdit,
    handleToggleActive,
    handleBroadcast,
    handleDelete,

    // Form state & actions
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
    isSubmitting: saveMutation.isPending,
    isDeletingAttachment: deleteAttachmentMutation.isPending,
    handleFilePick,
    handleRemoveNewFile,
    handleRemoveExistingAttachment,
    handleSubmit,
    resetForm,
  };
}

"use client";

import React, { useMemo, useRef, useState } from "react";
import { Semester } from "@/types";
import { ApiError, EMPTY_PAGINATION } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import {
  useActivateSemester,
  useDeleteSemester,
  useSaveSemester,
  useSemestersQuery,
} from "@/hooks/actions/useSemestersActions";

export function useSemestersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const query = useSemestersQuery(page, 10);
  const saveMutation = useSaveSemester();
  const activateMutation = useActivateSemester();
  const deleteMutation = useDeleteSemester();

  const semesters = useMemo(() => query.data?.items ?? [], [query.data]);
  const pagination = query.data?.pagination ?? EMPTY_PAGINATION;
  const loadError = query.isError
    ? query.error instanceof ApiError
      ? query.error.message
      : "Gagal memuat daftar semester."
    : null;

  const filtered = useMemo(() => {
    if (!search.trim()) return semesters;
    const q = search.toLowerCase();
    return semesters.filter((s) => s.name.toLowerCase().includes(q));
  }, [semesters, search]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setIsActive(false);
    setErrorMsg(null);
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleStartCreate = () => {
    resetForm();
    scrollToForm();
  };

  const handleEdit = (sem: Semester) => {
    setEditingId(sem.id);
    setName(sem.name);
    setIsActive(sem.is_active);
    setErrorMsg(null);
    scrollToForm();
  };

  const handleActivate = (sem: Semester) => {
    if (sem.is_active) return;
    setBusyId(sem.id);
    activateMutation.mutate(sem, {
      onSuccess: () => {
        toast.add({
          type: "success",
          title: "Semester aktif diperbarui",
          description: sem.name,
        });
      },
      onError: (err) => {
        toast.add({
          type: "error",
          title: "Gagal mengaktifkan semester",
          description: err instanceof ApiError ? err.message : "Terjadi kesalahan.",
        });
      },
      onSettled: () => setBusyId(null),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Nama semester wajib diisi.");
      return;
    }

    const trimmedName = name.trim();
    const isEditing = editingId !== null;

    saveMutation.mutate(
      { id: editingId, name: trimmedName, is_active: isActive },
      {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: isEditing ? "Semester diperbarui" : "Semester ditambahkan",
            description: trimmedName,
          });
          resetForm();
          setPage(1);
        },
        onError: (err) => {
          const msg =
            err instanceof ApiError ? err.message : "Gagal menyimpan semester.";
          setErrorMsg(msg);
          toast.add({ type: "error", title: "Gagal menyimpan", description: msg });
        },
      }
    );
  };

  const handleDelete = (sem: Semester) => {
    if (sem.is_active) {
      toast.add({
        type: "error",
        title: "Tidak dapat dihapus",
        description: "Pindahkan status aktif ke semester lain terlebih dahulu.",
      });
      setConfirmDeleteId(null);
      return;
    }

    setBusyId(sem.id);
    deleteMutation.mutate(sem, {
      onSuccess: () => {
        setConfirmDeleteId(null);
        if (editingId === sem.id) resetForm();
        toast.add({
          type: "success",
          title: "Semester dihapus",
          description: sem.name,
        });
        if (semesters.length === 1 && page > 1) {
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
    // List
    semesters: filtered,
    pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    loadError,
    refetch: () => query.refetch(),
    setPage,
    search,
    setSearch,
    confirmDeleteId,
    setConfirmDeleteId,
    busyId,

    // Actions
    handleStartCreate,
    handleEdit,
    handleActivate,
    handleDelete,

    // Form
    formRef,
    editingId,
    name,
    setName,
    isActive,
    setIsActive,
    errorMsg,
    setErrorMsg,
    isSubmitting: saveMutation.isPending,
    handleSubmit,
    resetForm,
  };
}

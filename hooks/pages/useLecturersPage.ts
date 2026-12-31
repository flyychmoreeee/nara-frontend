"use client";

import React, { useMemo, useRef, useState } from "react";
import { Gender, Lecturer } from "@/types";
import { ApiError, EMPTY_PAGINATION } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import {
  useDeleteLecturer,
  useLecturersQuery,
  useSaveLecturer,
} from "@/hooks/actions/useLecturersActions";

export function useLecturersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState<"all" | Gender>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>("male");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const query = useLecturersQuery(page, 10);
  const saveMutation = useSaveLecturer();
  const deleteMutation = useDeleteLecturer();

  const lecturers = useMemo(() => query.data?.items ?? [], [query.data]);
  const pagination = query.data?.pagination ?? EMPTY_PAGINATION;
  const loadError = query.isError
    ? query.error instanceof ApiError
      ? query.error.message
      : "Gagal memuat daftar dosen."
    : null;

  const filtered = useMemo(() => {
    let list = lecturers;
    if (genderFilter !== "all") {
      list = list.filter((l) => l.gender === genderFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.phone_number?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [lecturers, genderFilter, search]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setGender("male");
    setPhoneNumber("");
    setErrorMsg(null);
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleStartCreate = () => {
    resetForm();
    scrollToForm();
  };

  const handleEdit = (lec: Lecturer) => {
    setEditingId(lec.id);
    setName(lec.name);
    setGender(lec.gender);
    setPhoneNumber(lec.phone_number || "");
    setErrorMsg(null);
    scrollToForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Nama dosen wajib diisi.");
      return;
    }

    const trimmedName = name.trim();
    const isEditing = editingId !== null;
    const cleanedPhone = phoneNumber.replace(/[^\d]/g, "").trim() || null;

    saveMutation.mutate(
      {
        id: editingId,
        name: trimmedName,
        gender,
        phone_number: cleanedPhone,
      },
      {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: isEditing ? "Data dosen diperbarui" : "Dosen ditambahkan",
            description: trimmedName,
          });
          resetForm();
          setPage(1);
        },
        onError: (err) => {
          const msg =
            err instanceof ApiError ? err.message : "Gagal menyimpan data dosen.";
          setErrorMsg(msg);
          toast.add({ type: "error", title: "Gagal menyimpan", description: msg });
        },
      }
    );
  };

  const handleDelete = (lec: Lecturer) => {
    setBusyId(lec.id);
    deleteMutation.mutate(lec, {
      onSuccess: () => {
        setConfirmDeleteId(null);
        if (editingId === lec.id) resetForm();
        toast.add({
          type: "success",
          title: "Dosen dihapus",
          description: lec.name,
        });
        if (lecturers.length === 1 && page > 1) {
          setPage((p) => p - 1);
        }
      },
      onError: (err) => {
        setConfirmDeleteId(null);
        toast.add({
          type: "error",
          title: "Tidak dapat dihapus",
          description: err instanceof ApiError ? err.message : "Terjadi kesalahan.",
        });
      },
      onSettled: () => setBusyId(null),
    });
  };

  return {
    // List
    lecturers: filtered,
    pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    loadError,
    refetch: () => query.refetch(),
    setPage,
    search,
    setSearch,
    genderFilter,
    setGenderFilter,
    confirmDeleteId,
    setConfirmDeleteId,
    busyId,

    // Actions
    handleStartCreate,
    handleEdit,
    handleDelete,

    // Form
    formRef,
    editingId,
    name,
    setName,
    gender,
    setGender,
    phoneNumber,
    setPhoneNumber,
    errorMsg,
    setErrorMsg,
    isSubmitting: saveMutation.isPending,
    handleSubmit,
    resetForm,
  };
}

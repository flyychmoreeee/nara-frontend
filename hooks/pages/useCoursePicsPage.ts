"use client";

import React, { useMemo, useRef, useState } from "react";
import { CoursePic, Gender } from "@/types";
import { ApiError, EMPTY_PAGINATION } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import {
  useCoursePicsQuery,
  useDeleteCoursePic,
  useSaveCoursePic,
} from "@/hooks/actions/useCoursePicsActions";

export function useCoursePicsPage() {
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

  const query = useCoursePicsQuery(page, 10);
  const saveMutation = useSaveCoursePic();
  const deleteMutation = useDeleteCoursePic();

  const pics = useMemo(() => query.data?.items ?? [], [query.data]);
  const pagination = query.data?.pagination ?? EMPTY_PAGINATION;
  const loadError = query.isError
    ? query.error instanceof ApiError
      ? query.error.message
      : "Gagal memuat daftar penanggung jawab."
    : null;

  const filtered = useMemo(() => {
    let list = pics;
    if (genderFilter !== "all") {
      list = list.filter((p) => p.gender === genderFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.phone_number.toLowerCase().includes(q)
      );
    }
    return list;
  }, [pics, genderFilter, search]);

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

  const handleEdit = (pic: CoursePic) => {
    setEditingId(pic.id);
    setName(pic.name);
    setGender(pic.gender);
    setPhoneNumber(pic.phone_number);
    setErrorMsg(null);
    scrollToForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Nama penanggung jawab wajib diisi.");
      return;
    }

    const cleanedPhone = phoneNumber.replace(/[^\d]/g, "").trim();
    if (!cleanedPhone) {
      setErrorMsg("Nomor WhatsApp wajib diisi.");
      return;
    }

    const trimmedName = name.trim();
    const isEditing = editingId !== null;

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
            title: isEditing ? "Data PJ diperbarui" : "PJ ditambahkan",
            description: trimmedName,
          });
          resetForm();
          setPage(1);
        },
        onError: (err) => {
          const msg =
            err instanceof ApiError ? err.message : "Gagal menyimpan data PJ.";
          setErrorMsg(msg);
          toast.add({ type: "error", title: "Gagal menyimpan", description: msg });
        },
      }
    );
  };

  const handleDelete = (pic: CoursePic) => {
    setBusyId(pic.id);
    deleteMutation.mutate(pic, {
      onSuccess: () => {
        setConfirmDeleteId(null);
        if (editingId === pic.id) resetForm();
        toast.add({
          type: "success",
          title: "PJ dihapus",
          description: pic.name,
        });
        if (pics.length === 1 && page > 1) {
          setPage((p) => p - 1);
        }
      },
      onError: (err) => {
        setConfirmDeleteId(null);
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
    pics: filtered,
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

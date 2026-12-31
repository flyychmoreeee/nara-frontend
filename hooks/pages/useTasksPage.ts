"use client";

import React, { useMemo, useState } from "react";
import { Task } from "@/types";
import { ApiError, EMPTY_PAGINATION } from "@/lib/api";
import { formatRelativeDateTime, toMysqlDateTime } from "@/lib/format";
import {
  useCoursesQuery,
  useCreateTask,
  useDeleteTask,
  useTasksQuery,
  useToggleTaskComplete,
} from "@/hooks/actions/useTasksActions";

export function useTasksPage() {
  // Form state
  const [courseId, setCourseId] = useState<number | "">("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);

  // Submission & modal state
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});
  const [createdTask, setCreatedTask] = useState<Task | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Pagination & filter state
  const [tasksPage, setTasksPage] = useState(1);
  const [taskStatusFilter, setTaskStatusFilter] = useState<"pending" | "completed" | "all">("pending");

  // Action hooks
  const coursesQuery = useCoursesQuery();
  const tasksQuery = useTasksQuery({
    page: tasksPage,
    per_page: 10,
    status: taskStatusFilter,
  });
  const createTaskMutation = useCreateTask();
  const toggleMutation = useToggleTaskComplete();
  const deleteMutation = useDeleteTask();

  const courses = useMemo(() => coursesQuery.data?.items ?? [], [coursesQuery.data]);
  const existingTasks = tasksQuery.data?.items ?? [];
  const tasksPagination = tasksQuery.data?.pagination ?? EMPTY_PAGINATION;

  const courseError = coursesQuery.isError
    ? coursesQuery.error instanceof ApiError
      ? coursesQuery.error.message
      : "Gagal memuat daftar mata kuliah. Pastikan backend aktif."
    : null;

  const tasksError = tasksQuery.isError
    ? tasksQuery.error instanceof ApiError
      ? tasksQuery.error.message
      : "Gagal memuat daftar tugas."
    : null;

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === Number(courseId)),
    [courses, courseId]
  );

  const dueInfo = useMemo(
    () =>
      formatRelativeDateTime(dueDate, {
        includeWeekday: true,
        pastLabel: "Lewat tenggat",
      }),
    [dueDate]
  );

  const clearValidationError = (field: string) => {
    if (validationErrors[field]) {
      setValidationErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const resetForm = () => {
    setCourseId("");
    setTitle("");
    setDescription("");
    setDueDate("");
    setIsCompleted(false);
    setValidationErrors({});
    setSubmitError(null);
  };

  const handleStatusFilterChange = (status: "pending" | "completed" | "all") => {
    setTaskStatusFilter(status);
    setTasksPage(1);
  };

  const handleToggleComplete = async (taskId: number) => {
    await toggleMutation.mutateAsync(taskId);
  };

  const handleDeleteTask = async (taskId: number) => {
    await deleteMutation.mutateAsync(taskId);
    if (existingTasks.length === 1 && tasksPage > 1) {
      setTasksPage((p) => p - 1);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    setSubmitError(null);
    setValidationErrors({});

    if (!courseId) {
      setValidationErrors({
        course_id: ["Silakan pilih mata kuliah terlebih dahulu."],
      });
      return;
    }

    if (!title.trim()) {
      setValidationErrors({
        title: ["Judul tugas tidak boleh kosong."],
      });
      return;
    }

    createTaskMutation.mutate(
      {
        course_id: Number(courseId),
        title: title.trim(),
        description: description.trim() || null,
        due_date: toMysqlDateTime(dueDate),
        is_completed: isCompleted,
      },
      {
        onSuccess: (task) => {
          setCreatedTask(task);
          setShowSuccessModal(true);
          resetForm();
          setTasksPage(1);
        },
        onError: (err) => {
          if (err instanceof ApiError) {
            setSubmitError(err.message);
            if (err.errors) setValidationErrors(err.errors);
          } else {
            setSubmitError("Terjadi kesalahan saat menyimpan tugas. Silakan periksa koneksi.");
          }
        },
      }
    );
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    setCreatedTask(null);
  };

  return {
    // Courses
    courses,
    isLoadingCourses: coursesQuery.isLoading,
    courseError,
    refetchCourses: () => coursesQuery.refetch(),
    selectedCourse,

    // Tasks list
    existingTasks,
    tasksPagination,
    taskStatusFilter,
    isLoadingTasks: tasksQuery.isLoading,
    tasksError,
    setTasksPage,
    handleStatusFilterChange,
    refetchTasks: () => tasksQuery.refetch(),
    handleToggleComplete,
    handleDeleteTask,

    // Form
    courseId,
    setCourseId,
    title,
    setTitle,
    description,
    setDescription,
    dueDate,
    setDueDate,
    isCompleted,
    setIsCompleted,
    dueInfo,
    submitError,
    validationErrors,
    clearValidationError,
    isSubmitting: createTaskMutation.isPending,
    handleSubmit,
    resetForm,

    // Modal
    createdTask,
    showSuccessModal,
    closeSuccessModal,
  };
}

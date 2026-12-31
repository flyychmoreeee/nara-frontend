"use client";

import React from "react";
import { useTasksPage } from "@/hooks/pages/useTasksPage";
import { AlertBanner } from "@/components/AlertBanner";
import { TaskForm } from "@/components/TaskForm";
import { TaskPreviewCard } from "@/components/TaskPreviewCard";
import { SuccessModal } from "@/components/SuccessModal";
import { ExistingTasksList } from "@/components/ExistingTasksList";

export default function SubmitTaskPage() {
  const {
    courses,
    isLoadingCourses,
    courseError,
    refetchCourses,
    selectedCourse,
    existingTasks,
    tasksPagination,
    taskStatusFilter,
    isLoadingTasks,
    tasksError,
    setTasksPage,
    handleStatusFilterChange,
    refetchTasks,
    handleToggleComplete,
    handleDeleteTask,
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
    isSubmitting,
    handleSubmit,
    resetForm,
    createdTask,
    showSuccessModal,
    closeSuccessModal,
  } = useTasksPage();

  return (
    <>
      <div className="bg-white/95 border-4 border-slate-300 rounded-3xl p-4 sm:p-8 lg:p-10 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.12)] relative">
        <div className="flex items-center justify-between pb-5 sm:pb-6 mb-6 sm:mb-8 border-b-2 border-slate-200">
          <div>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
              Tambah Tugas Kuliah
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
              Kelola daftar tugas kuliah atau tambahkan tugas baru di bawah.
            </p>
          </div>

          <div className="hidden md:flex items-center gap-2 bg-slate-100 p-2 rounded-xl border border-slate-200 shadow-2xs">
            <span className="w-3 h-8 rounded-sm bg-slate-900 shadow-2xs" title="Marker Hitam" />
            <span className="w-3 h-8 rounded-sm bg-blue-600 shadow-2xs" title="Marker Biru" />
            <span className="w-3 h-8 rounded-sm bg-rose-600 shadow-2xs" title="Marker Merah" />
            <span className="w-3 h-8 rounded-sm bg-emerald-600 shadow-2xs" title="Marker Hijau" />
          </div>
        </div>

        {courseError && (
          <AlertBanner
            title="Gagal mengambil data mata kuliah"
            message={courseError}
            subMessage="Pastikan server backend Express berjalan."
            onRetry={refetchCourses}
          />
        )}

        {submitError && (
          <AlertBanner title="Gagal Menyimpan Tugas" message={submitError} />
        )}

        <div className="mb-8">
          <ExistingTasksList
            tasks={existingTasks}
            pagination={tasksPagination}
            statusFilter={taskStatusFilter}
            onStatusFilterChange={handleStatusFilterChange}
            onPageChange={setTasksPage}
            isLoading={isLoadingTasks}
            error={tasksError}
            onRetry={refetchTasks}
            onToggleComplete={handleToggleComplete}
            onDelete={handleDeleteTask}
          />
        </div>

        <div className="pt-8 border-t-2 border-slate-200">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <TaskForm
              courses={courses}
              isLoadingCourses={isLoadingCourses}
              courseId={courseId}
              setCourseId={setCourseId}
              title={title}
              setTitle={setTitle}
              description={description}
              setDescription={setDescription}
              dueDate={dueDate}
              setDueDate={setDueDate}
              isCompleted={isCompleted}
              setIsCompleted={setIsCompleted}
              validationErrors={validationErrors}
              clearValidationError={clearValidationError}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
              onReset={resetForm}
              dueInfo={dueInfo}
            />

            <TaskPreviewCard
              selectedCourse={selectedCourse}
              title={title}
              description={description}
              dueDate={dueDate}
              isCompleted={isCompleted}
              dueInfo={dueInfo}
            />
          </div>
        </div>
      </div>

      {showSuccessModal && createdTask && (
        <SuccessModal task={createdTask} onClose={closeSuccessModal} />
      )}
    </>
  );
}

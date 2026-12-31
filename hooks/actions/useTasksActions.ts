"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createTask,
  deleteTask,
  fetchCourses,
  fetchTasks,
  toggleTaskComplete,
} from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function useCoursesQuery() {
  return useQuery({
    queryKey: queryKeys.courses.list({ page: 1, per_page: 100 }),
    queryFn: () => fetchCourses({ page: 1, per_page: 100 }),
    staleTime: 5 * 60 * 1000,
  });
}

export function useTasksQuery(params: {
  page: number;
  per_page?: number;
  status: "pending" | "completed" | "all";
}) {
  const queryParams = {
    page: params.page,
    per_page: params.per_page ?? 10,
    status: params.status,
  };

  return useQuery({
    queryKey: queryKeys.tasks.list(queryParams),
    queryFn: () => fetchTasks(queryParams),
    placeholderData: keepPreviousData,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
  });
}

export function useToggleTaskComplete() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: toggleTaskComplete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
  });
}

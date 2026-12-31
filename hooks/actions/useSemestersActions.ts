"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Semester } from "@/types";
import {
  createSemester,
  deleteSemester,
  fetchSemesters,
  updateSemester,
} from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

function useInvalidateSemesterCaches() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.semesters.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.courses.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
  };
}

export function useSemestersQuery(page: number, perPage = 10) {
  return useQuery({
    queryKey: queryKeys.semesters.list({ page, per_page: perPage }),
    queryFn: () => fetchSemesters({ page, per_page: perPage }),
    placeholderData: keepPreviousData,
  });
}

export function useActiveSemester() {
  const query = useQuery({
    queryKey: queryKeys.semesters.list({ page: 1, per_page: 50 }),
    queryFn: () => fetchSemesters({ page: 1, per_page: 50 }),
    staleTime: 5 * 60 * 1000,
  });

  const activeSemester = query.data?.items.find((s) => s.is_active) ?? null;
  return { ...query, activeSemester };
}

export function useSaveSemester() {
  const invalidate = useInvalidateSemesterCaches();

  return useMutation({
    mutationFn: (vars: { id: number | null; name: string; is_active: boolean }) =>
      vars.id !== null
        ? updateSemester(vars.id, { name: vars.name, is_active: vars.is_active })
        : createSemester({ name: vars.name, is_active: vars.is_active }),
    onSuccess: invalidate,
  });
}

export function useActivateSemester() {
  const invalidate = useInvalidateSemesterCaches();

  return useMutation({
    mutationFn: (sem: Semester) => updateSemester(sem.id, { is_active: true }),
    onSuccess: invalidate,
  });
}

export function useDeleteSemester() {
  const invalidate = useInvalidateSemesterCaches();

  return useMutation({
    mutationFn: (sem: Semester) => deleteSemester(sem.id),
    onSuccess: invalidate,
  });
}

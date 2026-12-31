"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Gender, Lecturer } from "@/types";
import {
  createLecturer,
  deleteLecturer,
  fetchLecturers,
  updateLecturer,
} from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function useLecturersQuery(page: number, perPage = 10) {
  return useQuery({
    queryKey: queryKeys.lecturers.list({ page, per_page: perPage }),
    queryFn: () => fetchLecturers({ page, per_page: perPage }),
    placeholderData: keepPreviousData,
  });
}

export function useSaveLecturer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vars: {
      id: number | null;
      name: string;
      gender: Gender;
      phone_number: string | null;
    }) =>
      vars.id !== null
        ? updateLecturer(vars.id, {
            name: vars.name,
            gender: vars.gender,
            phone_number: vars.phone_number,
          })
        : createLecturer({
            name: vars.name,
            gender: vars.gender,
            phone_number: vars.phone_number,
          }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.lecturers.all });
    },
  });
}

export function useDeleteLecturer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (lec: Lecturer) => deleteLecturer(lec.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.lecturers.all });
    },
  });
}

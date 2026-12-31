"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { CoursePic, Gender } from "@/types";
import {
  createCoursePic,
  deleteCoursePic,
  fetchCoursePics,
  updateCoursePic,
} from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function useCoursePicsQuery(page: number, perPage = 10) {
  return useQuery({
    queryKey: queryKeys.coursePics.list({ page, per_page: perPage }),
    queryFn: () => fetchCoursePics({ page, per_page: perPage }),
    placeholderData: keepPreviousData,
  });
}

export function useSaveCoursePic() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vars: {
      id: number | null;
      name: string;
      gender: Gender;
      phone_number: string;
    }) =>
      vars.id !== null
        ? updateCoursePic(vars.id, {
            name: vars.name,
            gender: vars.gender,
            phone_number: vars.phone_number,
          })
        : createCoursePic({
            name: vars.name,
            gender: vars.gender,
            phone_number: vars.phone_number,
          }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.coursePics.all });
    },
  });
}

export function useDeleteCoursePic() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pic: CoursePic) => deleteCoursePic(pic.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.coursePics.all });
    },
  });
}

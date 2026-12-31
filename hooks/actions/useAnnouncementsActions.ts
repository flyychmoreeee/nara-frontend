"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Announcement, AnnouncementAttachment } from "@/types";
import {
  SaveAnnouncementPayload,
  broadcastAnnouncement,
  createAnnouncement,
  deleteAnnouncement,
  deleteAnnouncementAttachment,
  fetchAnnouncements,
  toggleAnnouncementActive,
  updateAnnouncement,
} from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function useAnnouncementsQuery(params: {
  page: number;
  per_page?: number;
  is_active?: boolean;
  search?: string;
}) {
  const queryParams = {
    page: params.page,
    per_page: params.per_page ?? 10,
    is_active: params.is_active,
    search: params.search,
  };

  return useQuery({
    queryKey: queryKeys.announcements.list(queryParams),
    queryFn: () => fetchAnnouncements(queryParams),
    placeholderData: keepPreviousData,
  });
}

export function useSaveAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vars: { id: number | null; payload: SaveAnnouncementPayload }) =>
      vars.id !== null
        ? updateAnnouncement(vars.id, vars.payload)
        : createAnnouncement(vars.payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.announcements.all });
    },
  });
}

export function useToggleAnnouncementActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (item: Announcement) =>
      toggleAnnouncementActive(item.id, !item.is_active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.announcements.all });
    },
  });
}

export function useBroadcastAnnouncement() {
  return useMutation({
    mutationFn: (item: Announcement) => broadcastAnnouncement(item.id),
  });
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (item: Announcement) => deleteAnnouncement(item.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.announcements.all });
    },
  });
}

export function useDeleteAnnouncementAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vars: {
      announcementId: number;
      attachment: AnnouncementAttachment;
    }) => deleteAnnouncementAttachment(vars.announcementId, vars.attachment.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.announcements.all });
    },
  });
}

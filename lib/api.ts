import {
  Announcement,
  ApiResponse,
  Course,
  CoursePic,
  FetchTasksParams,
  Gender,
  Lecturer,
  PaginatedData,
  PaginationMeta,
  Semester,
  Task,
} from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://nara-api-nine.vercel.app/api";

export const EMPTY_PAGINATION: PaginationMeta = {
  total: 0,
  per_page: 10,
  current_page: 1,
  last_page: 1,
  has_more: false,
};

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  retries = 2,
  delayMs = 600
): Promise<Response> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, options);
      if (res.status >= 500 && attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        delayMs *= 1.5;
        continue;
      }
      return res;
    } catch (error) {
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        delayMs *= 1.5;
        continue;
      }
      throw error;
    }
  }

  throw new Error("Tidak dapat terhubung ke server backend");
}

function extractValidationErrors(json: Record<string, unknown>): Record<string, string[]> | undefined {
  if (json.errors && typeof json.errors === "object") {
    return json.errors as Record<string, string[]>;
  }
  if (json.data && typeof json.data === "object" && !Array.isArray(json.data)) {
    const dataObj = json.data as Record<string, unknown>;
    if (dataObj.errors && typeof dataObj.errors === "object") {
      return dataObj.errors as Record<string, string[]>;
    }
  }
  return undefined;
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  useRetry = false
): Promise<T> {
  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (!isFormData && options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const res = useRetry
      ? await fetchWithRetry(url, { ...options, headers, cache: "no-store" })
      : await fetch(url, { ...options, headers, cache: "no-store" });

    const json = (await res.json().catch(() => ({}))) as ApiResponse<T> & Record<string, unknown>;

    if (!res.ok) {
      throw new ApiError(
        (json.message as string) || `Permintaan gagal (${res.status})`,
        res.status,
        extractValidationErrors(json)
      );
    }

    return json.data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    const message =
      error instanceof Error && error.message !== "Failed to fetch"
        ? error.message
        : "Tidak dapat terhubung ke server backend";
    throw new ApiError(message, 500);
  }
}

function normalizePaginated<T>(data: PaginatedData<T> | T[] | null | undefined, perPage = 10): PaginatedData<T> {
  if (!data) {
    return { items: [], pagination: { ...EMPTY_PAGINATION, per_page: perPage } };
  }
  if (Array.isArray(data)) {
    return {
      items: data,
      pagination: {
        total: data.length,
        per_page: data.length || perPage,
        current_page: 1,
        last_page: 1,
        has_more: false,
      },
    };
  }
  return {
    items: data.items ?? [],
    pagination: data.pagination ?? { ...EMPTY_PAGINATION, per_page: perPage },
  };
}

// =========================
// Courses
// =========================
export async function fetchCourses(params?: {
  page?: number;
  per_page?: number;
  semester_id?: number | "all";
}): Promise<PaginatedData<Course>> {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("per_page", String(params?.per_page ?? 100));
  if (params?.semester_id !== undefined) {
    qs.set("semester_id", String(params.semester_id));
  }
  const data = await requestJson<PaginatedData<Course>>(`/courses?${qs.toString()}`, {}, true);
  return normalizePaginated(data, params?.per_page ?? 100);
}

// =========================
// Tasks
// =========================
export async function fetchTasks(
  params?: FetchTasksParams & { page?: number; per_page?: number }
): Promise<PaginatedData<Task>> {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("per_page", String(params?.per_page ?? 10));
  if (params?.course_id) qs.set("course_id", String(params.course_id));
  if (params?.status && params.status !== "all") qs.set("status", params.status);

  const data = await requestJson<PaginatedData<Task>>(`/tasks?${qs.toString()}`, {}, true);
  return normalizePaginated(data, params?.per_page ?? 10);
}

export async function createTask(payload: {
  course_id: number;
  title: string;
  description?: string | null;
  due_date?: string | null;
  is_completed?: boolean;
}): Promise<Task> {
  return requestJson<Task>("/tasks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function toggleTaskComplete(taskId: number): Promise<Task> {
  return requestJson<Task>(`/tasks/${taskId}/toggle-complete`, {
    method: "PATCH",
  });
}

export async function deleteTask(taskId: number): Promise<void> {
  await requestJson<null>(`/tasks/${taskId}`, { method: "DELETE" });
}

// =========================
// Semesters
// =========================
export async function fetchSemesters(params?: {
  page?: number;
  per_page?: number;
}): Promise<PaginatedData<Semester>> {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("per_page", String(params?.per_page ?? 10));
  const data = await requestJson<PaginatedData<Semester>>(`/semesters?${qs.toString()}`, {}, true);
  return normalizePaginated(data, params?.per_page ?? 10);
}

export async function createSemester(payload: {
  name: string;
  is_active?: boolean;
}): Promise<Semester> {
  return requestJson<Semester>("/semesters", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateSemester(
  id: number,
  payload: { name?: string; is_active?: boolean }
): Promise<Semester> {
  return requestJson<Semester>(`/semesters/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteSemester(id: number): Promise<void> {
  await requestJson<null>(`/semesters/${id}`, { method: "DELETE" });
}

// =========================
// Lecturers
// =========================
export async function fetchLecturers(params?: {
  page?: number;
  per_page?: number;
}): Promise<PaginatedData<Lecturer>> {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("per_page", String(params?.per_page ?? 10));
  const data = await requestJson<PaginatedData<Lecturer>>(`/lecturers?${qs.toString()}`, {}, true);
  return normalizePaginated(data, params?.per_page ?? 10);
}

export async function createLecturer(payload: {
  name: string;
  gender: Gender;
  phone_number?: string | null;
}): Promise<Lecturer> {
  return requestJson<Lecturer>("/lecturers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateLecturer(
  id: number,
  payload: { name?: string; gender?: Gender; phone_number?: string | null }
): Promise<Lecturer> {
  return requestJson<Lecturer>(`/lecturers/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteLecturer(id: number): Promise<void> {
  await requestJson<null>(`/lecturers/${id}`, { method: "DELETE" });
}

// =========================
// Course PICs
// =========================
export async function fetchCoursePics(params?: {
  page?: number;
  per_page?: number;
}): Promise<PaginatedData<CoursePic>> {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("per_page", String(params?.per_page ?? 10));
  const data = await requestJson<PaginatedData<CoursePic>>(`/course-pics?${qs.toString()}`, {}, true);
  return normalizePaginated(data, params?.per_page ?? 10);
}

export async function createCoursePic(payload: {
  name: string;
  gender: Gender;
  phone_number: string;
}): Promise<CoursePic> {
  return requestJson<CoursePic>("/course-pics", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateCoursePic(
  id: number,
  payload: { name?: string; gender?: Gender; phone_number?: string }
): Promise<CoursePic> {
  return requestJson<CoursePic>(`/course-pics/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteCoursePic(id: number): Promise<void> {
  await requestJson<null>(`/course-pics/${id}`, { method: "DELETE" });
}

// =========================
// Announcements
// =========================
export async function fetchAnnouncements(params?: {
  page?: number;
  per_page?: number;
  is_active?: boolean;
  search?: string;
}): Promise<PaginatedData<Announcement>> {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("per_page", String(params?.per_page ?? 10));
  if (params?.is_active !== undefined) {
    qs.set("is_active", String(params.is_active));
  }
  if (params?.search?.trim()) {
    qs.set("search", params.search.trim());
  }

  const data = await requestJson<PaginatedData<Announcement>>(
    `/announcements?${qs.toString()}`,
    {},
    true
  );
  return normalizePaginated(data, params?.per_page ?? 10);
}

export interface SaveAnnouncementPayload {
  title: string;
  content?: string | null;
  action_url?: string | null;
  deadline?: string | null;
  is_active?: boolean;
  files?: File[];
}

function buildAnnouncementFormData(payload: SaveAnnouncementPayload): FormData {
  const form = new FormData();
  form.append("title", payload.title);
  form.append("content", payload.content ?? "");
  form.append("action_url", payload.action_url ?? "");
  form.append("deadline", payload.deadline ?? "");
  if (payload.is_active !== undefined) {
    form.append("is_active", String(payload.is_active));
  }
  if (payload.files && payload.files.length > 0) {
    for (const file of payload.files) {
      form.append("attachments", file);
    }
  }
  return form;
}

export async function createAnnouncement(
  payload: SaveAnnouncementPayload
): Promise<Announcement> {
  const body = buildAnnouncementFormData(payload);
  return requestJson<Announcement>("/announcements", {
    method: "POST",
    body,
  });
}

export async function updateAnnouncement(
  id: number,
  payload: SaveAnnouncementPayload
): Promise<Announcement> {
  const body = buildAnnouncementFormData(payload);
  return requestJson<Announcement>(`/announcements/${id}`, {
    method: "PUT",
    body,
  });
}

export async function toggleAnnouncementActive(
  id: number,
  is_active: boolean
): Promise<Announcement> {
  return requestJson<Announcement>(`/announcements/${id}`, {
    method: "PUT",
    body: JSON.stringify({ is_active }),
  });
}

export async function deleteAnnouncementAttachment(
  announcementId: number,
  attachmentId: number
): Promise<void> {
  await requestJson<null>(`/announcements/${announcementId}/attachments/${attachmentId}`, {
    method: "DELETE",
  });
}

export async function broadcastAnnouncement(id: number): Promise<unknown> {
  return requestJson<unknown>(`/announcements/${id}/broadcast`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function deleteAnnouncement(id: number): Promise<void> {
  await requestJson<null>(`/announcements/${id}`, { method: "DELETE" });
}

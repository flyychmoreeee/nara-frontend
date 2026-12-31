export const queryKeys = {
  courses: {
    all: ["courses"] as const,
    list: (params: { page?: number; per_page?: number; semester_id?: number | "all" }) =>
      ["courses", params] as const,
  },
  tasks: {
    all: ["tasks"] as const,
    list: (params: {
      page?: number;
      per_page?: number;
      status?: "pending" | "completed" | "all";
      course_id?: number;
    }) => ["tasks", params] as const,
  },
  semesters: {
    all: ["semesters"] as const,
    list: (params: { page?: number; per_page?: number }) =>
      ["semesters", params] as const,
  },
  lecturers: {
    all: ["lecturers"] as const,
    list: (params: { page?: number; per_page?: number }) =>
      ["lecturers", params] as const,
  },
  coursePics: {
    all: ["course-pics"] as const,
    list: (params: { page?: number; per_page?: number }) =>
      ["course-pics", params] as const,
  },
  announcements: {
    all: ["announcements"] as const,
    list: (params: {
      page?: number;
      per_page?: number;
      is_active?: boolean;
      search?: string;
    }) => ["announcements", params] as const,
  },
};

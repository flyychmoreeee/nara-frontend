export type Gender = 'male' | 'female';

export type AttachmentType = 'image' | 'pdf';

export interface Semester {
  id: number;
  name: string;
  is_active: boolean;
  courses_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Lecturer {
  id: number;
  name: string;
  gender: Gender;
  phone_number: string | null;
  schedules_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CoursePic {
  id: number;
  name: string;
  gender: Gender;
  phone_number: string;
  schedules_count?: number;
  courses_label?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface AnnouncementAttachment {
  id: number;
  announcement_id: number;
  file_url: string;
  file_name: string;
  file_type: AttachmentType;
  mime_type: string;
  file_size: number;
  created_at?: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string | null;
  action_url: string | null;
  deadline: string | null;
  is_active: boolean;
  attachments: AnnouncementAttachment[];
  created_at?: string;
  updated_at?: string;
}

export interface Course {
  id: number;
  code: string;
  name: string;
  credits?: number;
  hours?: number;
  lecturer?: string | null;
  day_of_week?: number | null;
  start_time?: string | null;
  end_time?: string | null;
  room?: string | null;
  color?: string | null;
  semester_id?: number;
  semester?: Semester | null;
  created_at?: string;
  updated_at?: string;
}

export interface Task {
  id: number;
  course_id: number;
  title: string;
  description: string | null;
  due_date: string | null;
  is_completed: boolean;
  course?: Course;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTaskPayload {
  course_id: number | '';
  title: string;
  description: string;
  due_date: string;
  is_completed: boolean;
}

export interface FetchTasksParams {
  course_id?: number;
  status?: 'pending' | 'completed' | 'all';
}

export interface PaginationMeta {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  has_more: boolean;
}

export interface PaginatedData<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface ApiResponse<T> {
  code?: number;
  success?: boolean;
  message?: string;
  data: T;
  timestamp?: string;
  version?: string;
  errors?: Record<string, string[]>;
}

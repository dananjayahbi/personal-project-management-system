// Database types
export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  theme: 'light' | 'dark';
  timezone: string;
  notification_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  title: string;
  description: string | null;
  owner_id: string;
  category_id: string | null;
  status: 'active' | 'completed' | 'on-hold' | 'archived';
  progress: number;
  start_date: string | null;
  end_date: string | null;
  budget: number | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectCategory {
  id: string;
  name: string;
  color: string;
  user_id: string;
  created_at: string;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  assigned_to: string | null;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  due_date: string | null;
  start_date: string | null;
  completed_at: string | null;
  estimated_hours: number | null;
  actual_hours: number;
  is_recurring: boolean;
  recurrence_pattern: string | null;
  parent_task_id: string | null;
  position: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface TimeEntry {
  id: string;
  project_id: string | null;
  task_id: string | null;
  user_id: string;
  description: string | null;
  hours: number;
  started_at: string | null;
  ended_at: string | null;
  is_running: boolean;
  created_at: string;
}

export interface Comment {
  id: string;
  project_id: string | null;
  task_id: string | null;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Attachment {
  id: string;
  project_id: string | null;
  task_id: string | null;
  user_id: string;
  file_name: string;
  file_url: string;
  file_size: number | null;
  file_type: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  created_by: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  project_id: string | null;
  task_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  description: string | null;
  created_at: string;
}

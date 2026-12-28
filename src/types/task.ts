export type TaskStatus = 'Belum Selesai' | 'Selesai';
export type TaskPriority = 'Rendah' | 'Sedang' | 'Tinggi';
export type FilterStatus = 'all' | TaskStatus;

export interface TaskItem {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  notes: string;
  createdAt: string;
}

export interface AppConfig {
  name: string;
  version: string;
  author: string;
  course: string;
  semester: string;
  storageKey: string;
}

export interface TaskStats {
  total: number;
  pending: number;
  done: number;
}
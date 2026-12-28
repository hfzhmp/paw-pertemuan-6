import type { AppConfig } from '../types/task';

export const appConfig: AppConfig = {
  name: import.meta.env.VITE_APP_NAME?.trim() || 'TaskFlow Kuliah',
  version: import.meta.env.VITE_APP_VERSION?.trim() || '1.0.0',
  author:
    import.meta.env.VITE_APP_AUTHOR?.trim() ||
    'Hafizh Maulana Praditya (1247050081)',
  course:
    import.meta.env.VITE_APP_COURSE?.trim() || 'Pengembangan Aplikasi Web',
  semester: import.meta.env.VITE_APP_SEMESTER?.trim() || 'Ganjil 2026/2027',
  storageKey:
    import.meta.env.VITE_STORAGE_KEY?.trim() || 'paw_pertemuan_6_tasks_v1',
};
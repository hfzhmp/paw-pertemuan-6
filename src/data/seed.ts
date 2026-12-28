import type { TaskItem } from '../types/task';

export const seedTasks: TaskItem[] = [
  {
    id: 'seed-1',
    title: 'Tugas Git, npm, TypeScript, dan Vite',
    course: 'Pengembangan Aplikasi Web',
    dueDate: '2026-12-30',
    priority: 'Tinggi',
    status: 'Belum Selesai',
    notes: 'Sertakan bukti branch, Pull Request, dan simulasi merge conflict.',
    createdAt: '2026-12-28T09:00:00.000Z',
  },
  {
    id: 'seed-2',
    title: 'Latihan Normalisasi & Indexing SQL',
    course: 'Manajemen Basis Data',
    dueDate: '2027-01-04',
    priority: 'Sedang',
    status: 'Belum Selesai',
    notes: 'Bandingkan waktu eksekusi query sebelum dan sesudah B-Tree index.',
    createdAt: '2026-12-27T14:00:00.000Z',
  },
  {
    id: 'seed-3',
    title: 'Wireframe Low-Fidelity Aplikasi Mobile',
    course: 'Interaksi Manusia dan Komputer',
    dueDate: '2026-12-29',
    priority: 'Rendah',
    status: 'Selesai',
    notes: 'Sudah diekspor dari Figma ke PDF untuk lampiran laporan.',
    createdAt: '2026-12-24T10:30:00.000Z',
  },
  {
    id: 'seed-4',
    title: 'Laporan Praktikum Subnetting VLSM',
    course: 'Jaringan Komputer',
    dueDate: '2027-01-06',
    priority: 'Sedang',
    status: 'Belum Selesai',
    notes: 'Dokumentasikan tabel alokasi IP dan uji konektivitas.',
    createdAt: '2026-12-26T16:15:00.000Z',
  },
];
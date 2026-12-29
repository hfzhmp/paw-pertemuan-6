# TaskFlow Kuliah (paw-pertemuan-6)

Aplikasi daftar tugas kuliah berbasis TypeScript dan Vite untuk mata kuliah Pengembangan Aplikasi Web.

## Cara Menjalankan
1. Jalankan `npm install`
2. Salin `.env.example` menjadi `.env`
3. Jalankan `npm run dev` dan buka `http://localhost:5173/tugas/tugas2/`
4. Build produksi: `npm run build`

## Status Proyek
Versi 1.0 selesai: CRUD, filter status, pencarian, dan penyimpanan localStorage aktif.

## Daftar Script npm
- `npm run dev` : menjalankan development server Vite
- `npm run typecheck` : memeriksa tipe TypeScript tanpa menghasilkan file JS
- `npm run build` : validasi `tsc` lalu build produksi ke folder `dist/`
- `npm run preview` : melihat hasil build produksi secara lokal
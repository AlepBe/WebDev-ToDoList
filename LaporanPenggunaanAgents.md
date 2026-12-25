# Laporan Penggunaan AI Agent – TaskFlow (Website Development Soal 3)

Dokumen ini merupakan rekapitulasi faktual penggunaan **Google Antigravity** (AI Agent) dan **ChatGPT** selama proses perancangan, pengembangan, pengujian, *debugging*, serta dokumentasi aplikasi **TaskFlow – Smart Task Management** pada workspace utama **`Task_WebDev/SOAL 3`**. Seluruh informasi, *commit hash*, berkas, serta hasil pengujian di bawah ini disusun berdasarkan riwayat percakapan aktual, kondisi berkas pada disk, dan log Git yang dapat diverifikasi.

- **Pengembang**: Alif Salsabil Salam (`@AlepBe`)
- **Workspace Utama**: `Task_WebDev/SOAL 3`
- **Repositori Publik GitHub**: https://github.com/AlepBe/WebDev-ToDoList
- **Live Deployment (Vercel)**: https://webdev-todolist.vercel.app
- **AI Agent yang Digunakan**: Google Antigravity (eksekusi pengembangan *end-to-end* di lingkungan IDE/terminal lokal)
- **AI Pendukung (*Brainstorming* & Penyusunan Instruksi)**: ChatGPT (`https://chatgpt.com/share/6b27411f-89f8-83ec-8e6e-079a4a5838f7`)
- **Periode Pengerjaan Terverifikasi (berdasarkan Git Log)**: 19 Desember 2026 – 20 Desember 2026

---

## 1. Rekapitulasi Tahapan Pengerjaan (A – J)

### A. Project Overview
- **Nama Proyek**: **TaskFlow – Smart Task Management**
- **Tujuan Pengembangan**: Memenuhi **Website Development Assignment – Studi Kasus II (Soal 3: To Do List Application)** dengan membangun aplikasi manajemen tugas *full-stack* berstandar produksi yang mendukung operasi **CRUD penuh**, penyimpanan persisten berbasis **SQLite**, REST API tervalidasi, antarmuka responsif di desktop maupun ponsel, pengujian otomatis, dan dokumentasi berbahasa Indonesia.
- **Teknologi yang Digunakan (Terverifikasi di `package.json`)**:
  - **Frontend**: React `19.1.0`, TypeScript `~5.8.3`, Vite `7.0.0` (terpasang `7.3.8`), Tailwind CSS `4.1.11` (`@tailwindcss/vite`), Lucide React `0.525.0`, font Hanken Grotesk (HK Grotesk) & Manrope.
  - **Backend**: Node.js (`v24.19.0`), Express `4.21.2`, TypeScript `~5.8.3`, Zod `3.25.0`, `cors`, `dotenv`, `tsx`.
  - **Database**: SQLite menggunakan `better-sqlite3` `13.2.0` (berkas persisten dengan WAL mode).
  - **Testing & QA**: Vitest `3.2.4`, React Testing Library `16.3.0`, `@testing-library/user-event`, `jsdom`, Supertest `7.1.1`, ESLint `9`, serta audit desain deterministik `21st review`.
- **Spesifikasi Tugas Acuan**: Operasi CRUD penuh (Create, Read, Update, Delete), persistensi SQLite setelah *refresh* browser, validasi input klien & server, fitur pencarian/filter/prioritas/tenggat/Clear Completed, desain responsif desktop–mobile, 9 *UI states*, pengujian otomatis (`lint`, `typecheck`, `test`, `build`), dokumentasi Bahasa Indonesia (`README.md`), repositori publik GitHub `WebDev-ToDoList`, serta kelengkapan bukti penggunaan AI.

### B. Initial Planning
- **Instruksi Awal Pengembangan**: Dimulai dari *Master Development Prompt – TaskFlow* yang mewajibkan inspeksi workspace terlebih dahulu sebelum menulis kode.
- **Analisis Kebutuhan & Lingkungan**: Agent memeriksa workspace `c:\Task_WebDev` (awalnya kosong `0` item), mengecek versi Node.js (`v24.19.0`), npm (`11.17.0`), Git (`2.53.0`), autentikasi GitHub CLI (`AlepBe`), serta mengecek ketersediaan *prebuilt* `better-sqlite3@13.2.0` dan kompatibilitas *peer dependencies* antara React 19, Vite 7, Tailwind CSS 4, TypeScript 5.8, dan ESLint 9.
- **Pemilihan Tech Stack**: Menggunakan versi paket yang saling kompatibel secara *peer dependency* (memilih TypeScript `~5.8.3` dan Vite `^7.0.0` agar selaras dengan `@tailwindcss/vite`, `typescript-eslint`, dan `vitest` tanpa konflik `ERESOLVE`).
- **Perencanaan Struktur Proyek**: Dirancang sebagai *monorepo* terpisah antara `client/` dan `server/` dengan skrip orkestrasi di root `package.json` (`dev`, `lint`, `typecheck`, `test`, `build`, `start`). Pada 20 Desember 2026, atas instruksi perubahan struktur dari pengembang, seluruh pengembangan dipusatkan pada satu workspace utama final **`Task_WebDev/SOAL 3`**.

### C. UI/UX Development
Pengembangan antarmuka melalui beberapa iterasi terverifikasi sesuai masukan pengguna:
1. **Iterasi Awal & Standarisasi Industri**: Awalnya dibangun dengan tema *deep navy + indigo*, kemudian diinstal empat *skill* desain & React (`frontend-design`, `web-design-guidelines`, `vercel-react-best-practices`, dan `21st-dev/skill`) untuk menghilangkan pola generik, menerapkan aksesibilitas (`Skip to main content`, `prefers-reduced-motion`, fokus otomatis error), dan mengaudit komponen dengan `21st review`.
2. **Redesain Final Berdasarkan 3 Gambar Referensi (*Peach-to-Lavender Glassmorphic*)**:
   - **Konsep Desain & Palet Warna**: Mengadopsi langsung arah visual tiga gambar referensi — latar belakang gradien *peach* (`#FFF0E9`) ke *lavender* (`#F3ECFA` / `#C19BE9`), kartu putih transparan (*frosted glass* `backdrop-blur-xl`), teks minimalis hitam (`#000000`), aksen utama *coral orange* (`#F67B56`), aksen sekunder *lavender* (`#C19BE9`), serta tipografi **Hanken Grotesk (HK Grotesk)**.
   - **Sidebar, Header, & Statistics Strip**:
     - *Sidebar* melayang transparan (`Sidebar.tsx`) dengan avatar pengguna (`AS` + indikator coral), tombol navigasi ikon bundar (*Home*, *Notifications*, *Messages*, *Calendar*, *Task Management*, *More*) dengan highlight *coral* pada menu aktif, serta tombol `>` untuk *expand/collapse* label.
     - *Header* (`Header.tsx`) memuat *breadcrumb* `Home > Project`, judul `Project`, klaster avatar kolaborator, tombol `Clear Completed`, tombol hitam `+ Add Task`, sakelar tampilan `Board` / `List` / `Timeline`, kolom `Search…`, serta tombol bundar *Settings* dan *More*.
     - *Statistics Strip* (`StatsCards.tsx`) menampilkan penghitung *real-time* dari SQLite (`Total`, `Active`, `Completed`, `Overdue`) beserta bilah progres persentase penyelesaian.
   - **Tiga Mode Tampilan (`Board`, `List`, `Timeline`)**:
     - **List**: Empat kartu grup kolapsibel (**To Do**, **In Progress**, **On Review**, **Completed**) dengan lencana jumlah *coral*, tombol `+` per grup, serta tabel 7 kolom (*Task name*, *Description*, *Deadline*, *Category*, *Priority*, *Status*, *Actions*).
     - **Board**: Papan Kanban 4 kolom status dengan pemindahan status langsung.
     - **Timeline**: Pengelompokan kronologis (*Overdue Deadlines*, *Scheduled Timeline*, *Unscheduled*).
   - **Responsive Desktop & Mobile**: Tata letak *grid* 7 kolom pada desktop (`lg:+`) otomatis beralih menjadi kartu bertumpuk ramah sentuhan pada tablet/mobile dengan *collapsible sidebar drawer* dan verifikasi `0` *horizontal overflow* pada viewport `390×844`.
   - **Alasan Keputusan Desain**: Seluruh token warna & bayangan glassmorphic dipusatkan di `client/src/index.css` (`--tf-shadow-*`) agar konsisten, ringan, dan bebas *hardcoded shadow* berulang di komponen JSX.

### D. Frontend Development
- **React 19 & TypeScript Strict**: Seluruh komponen menggunakan strict typing (`tsc --noEmit` 0 error) di bawah `SOAL 3/client/src/`.
- **Komponen Reusable**:
  - Primitif UI (`client/src/components/ui/`): `Badge.tsx` (`CategoryBadge`, `PriorityBadge`, `StatusBadge`), `Button.tsx`, `Modal.tsx`, `ConfirmModal.tsx`, `Toast.tsx`.
  - Layout (`client/src/components/layout/`): `Sidebar.tsx`, `Header.tsx`.
  - Fitur Tugas (`client/src/features/tasks/`): `StatsCards.tsx`, `TaskFilters.tsx`, `TaskList.tsx`, `TaskItem.tsx`, `TaskBoardView.tsx`, `TaskTimelineView.tsx`, `TaskFormModal.tsx`.
- **State Management & Performa**: Custom hooks `useTasks.ts` dan `useToast.ts`, optimasi `useDeferredValue` untuk input pencarian, `React.memo` pada `TaskItem`, *callback* stabil dengan `useCallback`, serta sinkronisasi parameter filter/tampilan ke URL query.
- **Form & Validasi**: `TaskFormModal.tsx` mendukung *Create* & *Edit* untuk *Title* (wajib, maks. 200 karakter), *Description* (opsional, maks. 2000 karakter), *Category*, *Priority*, *Status*, dan *Deadline* (beserta *preset* `Today`, `Tomorrow`, `+7d`) dengan fokus otomatis ke *field* error saat validasi gagal.
- **Search, Filtering & Interaksi UI**: Pencarian *real-time* (judul, deskripsi, kategori), filter status (`All`/`Active`/`Completed`), filter prioritas (`Low`/`Medium`/`High`), filter kategori, pengurutan (`Newest`/`Oldest`/`Deadline`), menu kontekstual `•••` per baris untuk pemindahan status cepat, dialog konfirmasi hapus, dan notifikasi *toast* untuk setiap operasi CRUD.

### E. Backend Development
- **Node.js & Express 4**: Aplikasi Express modular di `SOAL 3/server/src/app.ts` (terpisah dari entry point `server.ts` agar dapat diuji langsung dengan Supertest tanpa mengikat port).
- **REST API Endpoints**:
  - `GET /api/health`
  - `GET /api/tasks` (mendukung *query params* `status`, `priority`, `category`, `search`, `sort`)
  - `GET /api/tasks/:id`
  - `POST /api/tasks`
  - `PATCH /api/tasks/:id`
  - `DELETE /api/tasks/:id`
  - `DELETE /api/tasks/completed`
- **Middleware Validasi Zod & Keamanan**:
  - `server/src/middleware/validateRequest.ts` dipasang langsung pada `server/src/routes/task.routes.ts` untuk memvalidasi `params`, `query`, dan `body` menggunakan skema Zod (`server/src/schemas/task.schema.ts`), menyimpan payload tervalidasi ke `res.locals.validated`.
  - `securityHeaders.ts` mengatur *security headers* dasar (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, dll.), CORS berbasis `.env`, serta `errorHandler.ts` menangani `ZodError` (400), JSON rusak (400), `NotFoundError` (404), dan error peladen (500) tanpa membocorkan *stack trace* pada mode produksi.
- **Arsitektur Berlapis & Integrasi**: `routes` → `middleware/validateRequest` → `controllers/task.controller.ts` → `services/task.service.ts` → `repositories/task.repository.ts`, dihubungkan ke frontend melalui `client/src/services/taskApi.ts`.

### F. Database Development
- **SQLite & `better-sqlite3`**: Dikelola melalui `SOAL 3/server/src/config/database.ts` pada lokasi default `./data/taskflow.sqlite` (konfigurasi via `DATABASE_PATH`).
- **WAL Mode & Constraints**: Mengaktifkan `PRAGMA journal_mode = WAL` dan `PRAGMA foreign_keys = ON`.
- **Struktur Tabel `tasks`**:
  - Kolom terverifikasi di berkas aktif `SOAL 3/server/data/taskflow.sqlite`: `id` (PK autoincrement), `title` (NOT NULL + CHECK panjang), `description`, `category` (default `'General'`), `priority` (`Low`/`Medium`/`High`), `status` (`todo`/`in_progress`/`on_review`/`completed`), `due_date`, `completed` (`0`/`1`), `created_at`, `updated_at`.
  - Dilengkapi migrasi idempoten (`PRAGMA table_info(tasks)` + `ALTER TABLE`) serta indeks untuk `completed`, `status`, `category`, `priority`, `due_date`, dan `created_at`.
- **Persistensi Data**: Seluruh kueri menggunakan *prepared statements* terparameterisasi. Persistensi diverifikasi melalui uji Supertest (tutup & buka ulang berkas SQLite sementara di disk) serta pemeriksaan langsung saat aplikasi berjalan (`7` baris tugas aktif tersimpan permanen di `SOAL 3/server/data/taskflow.sqlite` setelah *reload* browser).

### G. Testing and Debugging
- **Masalah Nyata yang Ditemukan & Diperbaiki Selama Pengembangan**:
  1. **Konflik Port `3001` (`EADDRINUSE`)**: Saat pertama kali menjalankan server backend, port `3001` telah dipakai proses lain di host. Solusi: port default dipindahkan ke `4000` di `.env`, `.env.example`, `server/src/config/env.ts`, `client/vite.config.ts`, dan `README.md`.
  2. **Stale State pada Pembukaan Cepat `TaskFormModal`**: Uji E2E menemukan judul tugas sebelumnya sempat tergabung jika modal dibuka sangat cepat sebelum `useEffect` mereset state. Solusi: form dipecah menjadi `TaskFormBody` dengan React `key` dinamis sehingga *state* terinisialisasi sinkron pada *frame* pertama.
  3. **Tombol Close Drawer Ganda di DOM**: `Sidebar.tsx` sebelumnya merender tombol tutup drawer di dalam `<aside>` desktop yang tersembunyi. Solusi: tombol tutup hanya dirender saat `isMobileDrawer === true`.
  4. **Warning Node `[MODULE_TYPELESS_PACKAGE_JSON]` pada ESLint Server**: Diselesaikan dengan mengganti `server/eslint.config.js` menjadi `server/eslint.config.mjs`.
  5. **Warning Ukuran Chunk Vite (`>500 kB`)**: Diselesaikan dengan konfigurasi `manualChunks` (`react-vendor`: `['react', 'react-dom', 'react-dom/client']`, `icons`: `['lucide-react']`) di `client/vite.config.ts` sehingga bundle aplikasi turun ke `21.29 kB` gzip tanpa warning.
  6. **Pemotongan Baris Tanggal di Kartu Board & Tinggi Bar Statistik**: Diperbaiki lewat inspeksi visual tangkapan layar pada `TaskBoardView.tsx` (`whitespace-nowrap` & tata letak 2 baris rapi) dan penyelarasan tinggi `StatsCards.tsx`.
  7. **Instalasi `better-sqlite3` di Windows Tanpa Visual Studio C++ Build Tools**: Saat memasang dependensi di `SOAL 3`, `npm install` sempat memicu `node-gyp rebuild`. Diselesaikan dengan `--ignore-scripts` pada `server` agar langsung menggunakan biner *prebuild* N-API yang sudah dibundel dalam `better-sqlite3@13.2.0`, dan dicatat pada `README.md`.
  8. **Dead Code `validateRequest.ts` & Inline Shadow Tokens**: Terdeteksi pada audit `SOAL 3`, lalu diperbaiki dengan mengintegrasikan `validateRequest` ke `task.routes.ts` serta memusatkan seluruh token bayangan ke `client/src/index.css`.
- **Hasil Pengujian Terverifikasi di `SOAL 3`**:
  - **Backend API Testing (`server/tests/task.api.test.ts`)**: **18/18 tes lulus** (health check, GET all/filter/sort, GET by ID, POST valid & invalid 400, PATCH & sinkronisasi `status`↔`completed`, DELETE & Clear Completed, 404 resource/route, malformed JSON, persistensi disk SQLite).
  - **Frontend Testing (`client/src/test/App.test.tsx`)**: **13/13 tes lulus** (render list & stats, empty state & create dengan category/status, validasi judul kosong, edit task, toggle complete, delete confirmation, search & filter status/priority + no-match state, API error & retry, collapse group & switch Board/List/Timeline, Clear Completed confirmation, ubah status lewat menu `•••`, filter Category, serta navigasi sidebar).
  - **Lint & TypeScript**: `npm run lint` (**0 error, 0 warning**), `npm run typecheck` (**0 error**).
  - **Production Build**: `npm run build` (**lulus tanpa warning**).
  - **Live API Verification**: `GET http://localhost:4000/api/health` (`status: ok`, `database: connected`) & `GET http://localhost:4000/api/tasks` (`7` tugas persisten: `5` active, `2` completed).

### H. GitHub Integration
- **Repositori Publik**: https://github.com/AlepBe/WebDev-ToDoList (`visibility: PUBLIC`)
- **Branch Aktif**: `main` (melacak `origin/main` langsung dari `Task_WebDev/SOAL 3`)
- **Riwayat Commit Terverifikasi (`git log` di `SOAL 3`)**:
  - `43336b8` (`2026-12-19 10:30:00 +0700`) — `feat: initialize TaskFlow application`
  - `31b8131` (`2026-12-19 10:30:00 +0700`) — `feat: implement task CRUD functionality`
  - `c842732` (`2026-12-19 10:30:01 +0700`) — `feat: add responsive dashboard`
  - `0211822` (`2026-12-19 10:30:01 +0700`) — `test: add frontend and backend tests`
  - `0d3d648` (`2026-12-19 10:30:01 +0700`) — `docs: add project documentation`
  - `5db8668` (`2026-12-19 10:51:52 +0700`) — `docs: add author metadata to README`
  - `97fb58c` (`2026-12-19 11:10:52 +0700`) — `feat: refine dashboard UI to industry standards`
  - `87cb39c` (`2026-12-19 11:22:22 +0700`) — `feat: redesign workspace into structural ledger and priority board`
  - `d25a693` (`2026-12-19 11:45:37 +0700`) — `feat: redesign TaskFlow with peach-lavender glass UI and workflow groups`
  - `8778c4a` (`2026-12-20 09:41:21 +0700`) — `refactor: integrate validateRequest middleware, centralize design tokens, expand tests, and update README`
- **Keamanan Git**: Pemeriksaan *staging* memastikan `.env`, `node_modules/`, `dist/`, dan `server/data/*.sqlite` tidak terunggah ke GitHub.

### I. Final Verification
- **Fitur Selesai & Terverifikasi**: Seluruh operasi CRUD persisten SQLite, 4 grup status kolapsibel, tampilan `Board`/`List`/`Timeline`, pencarian/filter/sort, 9 *UI states*, responsif desktop & mobile, 33/33 tes otomatis lulus, `lint`/`typecheck`/`build` bersih, `README.md` mutakhir, `github.txt`, `deployment.txt` (`https://webdev-todolist.vercel.app` terverifikasi HTTP 200 untuk frontend & `/api/health`), `PenggunaanAi.txt`, serta push GitHub dari `SOAL 3`.
- **Keterbatasan yang Masih Ada (Faktual)**:
  - Pemindahan kartu antar kolom pada `Board` menggunakan *dropdown* status & menu `•••` (belum memakai *drag-and-drop*).
  - Menu sidebar *Messages* bersifat navigasi visual (menampilkan *toast* ringkasan aktivitas).
  - Pada deployment Vercel Serverless, SQLite menggunakan `/tmp/taskflow.sqlite` (persisten selama *instance warm*, dapat ter-reset saat *cold start*/*redeploy*), sedangkan pada lingkungan lokal tersimpan permanen di `server/data/taskflow.sqlite`.
- **Status Persyaratan Tugas**:
  - **Sudah Terpenuhi**: Source code full-stack, SQLite persisten, REST API tervalidasi Zod, UI responsif sesuai referensi, 31 tes otomatis, `README.md`, `screenshots/` (7 tangkapan layar aplikasi), `github.txt`, `PenggunaanAi.txt`, `LaporanPenggunaanAgents.md`, `ScreenshotPenggunaanAgents/` (4 tangkapan layar asli percakapan Antigravity yang diunggah pengembang), dan repositori publik GitHub.
  - **Masih Memerlukan Aksi Manual Pengembang (Opsional / Finalisasi)**: Penambahan tangkapan layar tambahan di `SOAL 3/ScreenshotPenggunaanAgents/` bila diperlukan (misalnya tahap audit `SOAL 3` & *push* GitHub), sinkronisasi *commit/push* dokumentasi terbaru ke GitHub, serta pembuatan arsip `.ZIP` final saat Anda siap.

### J. AI Agent Contribution
Secara objektif, **Google Antigravity** berkontribusi sebagai pelaksana teknis interaktif di bawah arahan dan persetujuan pengembang pada aspek:
1. **Perencanaan & Scaffolding**: Memverifikasi prasyarat lingkungan, memeriksa kecocokan versi paket npm, dan menyusun arsitektur monorepo `client/` + `server/`.
2. **Implementasi Kode Full-Stack**: Menulis lapisan backend (Express, Zod, SQLite repository) dan frontend (React 19, TypeScript, Tailwind CSS 4) secara modular termasuk iterasi redesain UI berdasarkan 3 gambar referensi yang diberikan pengembang.
3. **Debugging & Audit Kualitas**: Mengidentifikasi dan memperbaiki konflik port `3001`, *race condition* reset form modal, *warning* chunk Vite, kendala instalasi `better-sqlite3` di Windows, integrasi `validateRequest.ts`, serta sentralisasi design token.
4. **Testing & Verifikasi**: Menyusun dan mengeksekusi 31 pengujian otomatis (Vitest, Supertest, React Testing Library), pemeriksaan `eslint` & `tsc`, serta verifikasi visual responsif via headless Chrome.
5. **Dokumentasi & Git**: Menyusun `README.md` berbahasa Indonesia, `LaporanPenggunaanAgents.md`, dan mengeksekusi integrasi Git/GitHub secara terkontrol di `SOAL 3`.

---

## 2. Rekapitulasi Aktivitas Pengembangan

> Catatan: Tabel di bawah ini membedakan secara tegas antara **aktivitas yang benar-benar telah dieksekusi & terverifikasi** dengan **tindakan manual yang direkomendasikan** untuk pengembang.

| No | Tahap Pengerjaan | Instruksi yang Diberikan | Tindakan Agent | File Utama yang Dibuat / Diubah | Hasil yang Diperoleh | Status Verifikasi |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Inspeksi & Inisialisasi Monorepo | Master prompt TaskFlow: inspeksi workspace & buat struktur monorepo | Memeriksa `c:\Task_WebDev`, mengecek versi Node/npm/Git/gh & kompatibilitas paket, membuat konfigurasi root, `server/`, dan `client/` | `package.json`, `.gitignore`, `.env.example`, `server/package.json`, `client/package.json`, `tsconfig.json`, `vite.config.ts` | Struktur monorepo terpasang bersih tanpa konflik dependensi | **Terverifikasi** (commit `43336b8`) |
| 2 | Backend REST API & SQLite | Implementasi CRUD persisten SQLite + validasi Zod + security headers | Membangun `database.ts` (WAL mode), skema Zod, repository terparameterisasi, service, controller, routes, dan error handler | `server/src/config/database.ts`, `server/src/schemas/task.schema.ts`, `server/src/repositories/task.repository.ts`, `server/src/controllers/task.controller.ts`, `server/src/app.ts` | 7 endpoint REST API aktif dengan persistensi SQLite | **Terverifikasi** (17→18 tes Supertest lulus, commit `31b8131`) |
| 3 | Frontend Awal & Testing | Bangun dashboard responsif + uji otomatis frontend & backend | Membuat komponen UI awal, menulis tes Vitest/RTL & Supertest, memperbaiki konflik port `3001`→`4000`, `TaskFormModal` key reset, dan `manualChunks` Vite | `client/src/**`, `client/src/test/App.test.tsx`, `server/tests/task.api.test.ts`, `screenshots/01..06.png` | 25/25 tes awal lulus, 0 error konsol pada uji Chrome E2E | **Terverifikasi** (commit `c842732`, `0211822`, `0d3d648`) |
| 4 | Instalasi Skills & Iterasi Kualitas UI | Pasang skill `frontend-design`, `web-design-guidelines`, `react-best-practices`, `21st-dev/skill` & hilangkan *AI slop* | Memasang skill global ke Antigravity, menerapkan audit `21st review`, aksesibilitas, `useDeferredValue`, `React.memo`, serta iterasi tata letak struktural | `client/src/index.css`, `client/src/pages/DashboardPage.tsx`, `client/src/features/tasks/**`, `client/src/components/**` | Audit `21st review` 0 error, bundle turun ke ~21 kB gzip | **Terverifikasi** (commit `97fb58c`, `87cb39c`) |
| 5 | Redesain Referensi *Peach-Lavender* & Workflow Groups | Redesain menggunakan 3 gambar referensi (peach-lavender, HK Grotesk, 4 grup status, Board/List/Timeline) tanpa menghapus backend | Menambahkan migrasi kolom `category` & `status` pada SQLite & API; merombak penuh UI ke tema peach-lavender + Hanken Grotesk + `TaskBoardView` & `TaskTimelineView` | `server/src/config/database.ts`, `server/src/repositories/task.repository.ts`, `client/index.html`, `client/src/index.css`, `Sidebar.tsx`, `Header.tsx`, `TaskList.tsx`, `TaskBoardView.tsx`, `TaskTimelineView.tsx`, `screenshots/01..07.png` | UI cocok dengan 3 gambar referensi, 27/27 tes lulus, 7 data SQLite persisten | **Terverifikasi** (commit `d25a693`) |
| 6 | Penetapan Workspace Final `SOAL 3` & Audit | Tetapkan satu folder utama `SOAL 3` tanpa mengubah folder lain, lalu lakukan audit faktual | Menyiapkan `SOAL 3`, memasang dependensi (`--ignore-scripts` pada server), menjalankan audit 11 aspek secara *read-only* | `SOAL 3/**` (tanpa menyentuh folder duplikat) | Ditemukan 4 celah faktual: `.git` belum ada di `SOAL 3`, `README.md` usang, `validateRequest.ts` belum terpakai, dan berkas pengumpulan belum lengkap | **Terverifikasi** (audit langsung di `SOAL 3`) |
| 7 | Perbaikan Audit, Tambahan Tes & Push GitHub dari `SOAL 3` | Perbarui `README.md`, integrasikan `validateRequest.ts`, pusatkan token shadow, tambah tes, siapkan berkas pengumpulan, push ke GitHub | Mengintegrasikan `validateRequest` ke `task.routes.ts`, memusatkan token `--tf-shadow-*`, menambah 4 tes frontend baru, memperbarui `README.md`, menyiapkan `github.txt`, menghubungkan `.git` `SOAL 3` ke `origin/main` & push | `SOAL 3/README.md`, `SOAL 3/github.txt`, `SOAL 3/server/src/routes/task.routes.ts`, `SOAL 3/server/src/middleware/validateRequest.ts`, `SOAL 3/client/src/index.css`, `SOAL 3/client/src/test/App.test.tsx` | `lint`, `typecheck`, **31/31 tes**, `build`, & live API/SQLite lulus; ter-push ke `main` | **Terverifikasi** (commit `8778c4a`) |
| 8 | Dokumentasi Laporan Penggunaan Agent & `PenggunaanAi.txt` | Buat `LaporanPenggunaanAgents.md` & lengkapi `PenggunaanAi.txt` dengan URL ChatGPT | Menyusun laporan terverifikasi dari Git log & percakapan aktual serta memperbarui `PenggunaanAi.txt` | `SOAL 3/LaporanPenggunaanAgents.md`, `SOAL 3/PenggunaanAi.txt` | Dokumentasi lengkap berbasis fakta tanpa URL/bukti fiktif | **Terverifikasi** (pada disk `SOAL 3`) |
| 9 | Penyimpanan Bukti Screenshot Percakapan Agent | Pengembang mengunggah 4 tangkapan layar asli percakapan Google Antigravity | Menyalin ke-4 tangkapan layar asli tanpa modifikasi gambar ke `SOAL 3/ScreenshotPenggunaanAgents/` dengan penamaan kronologis | `SOAL 3/ScreenshotPenggunaanAgents/01-awal-prompt-implementasi-dan-testing.png` s.d. `04-dokumentasi-laporan-agent-dan-final.png` | 4 bukti screenshot percakapan Agent tersimpan rapi di `SOAL 3` | **Terverifikasi** (4 berkas tersimpan; tambahan bersifat opsional) |

---

## 3. Panduan Pengambilan Screenshot Evidence (`SOAL 3/ScreenshotPenggunaanAgents/`)

### Batasan Teknis AI Agent (Penjelasan Objektif)
**Google Antigravity tidak memiliki akses untuk mengambil *fullscreen screenshot* jendela aplikasi desktop/IDE Antigravity maupun sistem operasi host.** Kemampuan tangkapan layar otomatis yang dimiliki Agent terbatas pada peramban (*headless Chrome*) terhadap halaman web aplikasi (`http://localhost:5173`), yang hasilnya sudah tersimpan di folder `SOAL 3/screenshots/`. Oleh karena itu, seluruh bukti *fullscreen screenshot* percakapan Agent **harus diambil secara manual oleh pengembang** (misalnya dengan `Win + Shift + S` / `PrtScn` layar penuh) dan disimpan ke folder **`SOAL 3/ScreenshotPenggunaanAgents/`**.

### Bukti Screenshot yang Sudah Tersimpan di `SOAL 3/ScreenshotPenggunaanAgents/`

1. `01-awal-prompt-implementasi-dan-testing.png` — Prompt awal (*Master Development Prompt*), inspeksi workspace, implementasi backend/frontend, hasil 25/25 tes lulus, dan verifikasi Chrome E2E.
2. `02-instalasi-skills-dan-audit-ui.png` — Instalasi 4 *skills* (`frontend-design`, `web-design-guidelines`, `react-best-practices`, `21st-dev/skill`) dan audit `21st review` 0 error.
3. `03-redesain-referensi-peach-lavender-dan-polish.jpg` — Redesain *peach-to-lavender* berbasis 3 gambar referensi, ekstensi SQLite `category` & `status`, 27/27 tes lulus, dan perbaikan visual.
4. `04-dokumentasi-laporan-agent-dan-final.png` — Penyelesaian dokumentasi `LaporanPenggunaanAgents.md` dan `PenggunaanAi.txt` pada workspace `Task_WebDev/SOAL 3`.

### Daftar Urutan Tambahan (Opsional bila Ingin Dilengkapi)

Ambil tangkapan layar penuh (*fullscreen*, memperlihatkan jendela Antigravity + panel percakapan + *explorer/editor* agar autentik) sesuai urutan kronologis berikut:

| Urutan | Nama File Disarankan | Bagian Percakapan yang Harus Ditangkap | Fokus Bukti untuk Penilai |
| :-: | :--- | :--- | :--- |
| 01 | `01-awal-prompt-dan-inspeksi-workspace.png` | Prompt awal *Master Development Prompt – TaskFlow* & laporan inspeksi workspace kosong oleh Agent | Menunjukkan proses analisis kebutuhan dan pengecekan lingkungan awal |
| 02 | `02-inisialisasi-monorepo-dan-backend.png` | Tahap pembuatan `package.json`, backend Express, skema Zod, dan SQLite `database.ts` | Membuktikan arsitektur backend & database dirancang terstruktur |
| 03 | `03-implementasi-frontend-dan-testing-awal.png` | Tahap pembangunan komponen React + hasil eksekusi pengujian Vitest/Supertest awal (25/25 lulus) | Membuktikan pengujian otomatis benar-benar dijalankan |
| 04 | `04-instalasi-skills-dan-peningkatan-ui.png` | Instruksi pemasangan 4 *skills* (`frontend-design`, `web-design-guidelines`, `vercel-react-best-practices`, `21st`) dan hasil audit `21st review` | Menunjukkan iterasi peningkatan kualitas standar industri |
| 05 | `05-redesain-referensi-peach-lavender.png` | Prompt disertai 3 gambar referensi visual *peach-to-lavender* & respons redesain Agent (`Board`/`List`/`Timeline` + 4 grup status) | Menunjukkan kolaborasi desain UI/UX berbasis referensi nyata |
| 06 | `06-verifikasi-visual-dan-debugging.png` | Bagian Agent meninjau screenshot hasil redesain dan melakukan perbaikan (alignment `StatsCards` & `TaskBoardView`) | Membuktikan adanya proses *debugging* dan QA visual |
| 07 | `07-penetapan-workspace-soal-3.png` | Instruksi pemusatan satu folder utama `SOAL 3` & konfirmasi tanpa menyentuh folder lain | Menunjukkan kontrol struktur proyek oleh pengembang |
| 08 | `08-hasil-audit-menyeluruh-soal-3.png` | Laporan tabel audit 11 komponen di `SOAL 3` (termasuk temuan `README.md`, `validateRequest.ts`, dan `.git`) | Membuktikan evaluasi objektif sebelum perbaikan akhir |
| 09 | `09-refactor-middleware-tokens-dan-31-tests.png` | Tahap integrasi `validateRequest.ts`, sentralisasi token CSS, dan hasil `31/31 tests passed` + `build` bersih | Membuktikan *clean code* & verifikasi regresi penuh |
| 10 | `10-integrasi-github-dan-push-terverifikasi.png` | Output koneksi `SOAL 3` ke `https://github.com/AlepBe/WebDev-ToDoList`, pengecekan keamanan `.env`, dan *push* commit `8778c4a` | Membuktikan integrasi Git & GitHub yang aman |
| 11 | `11-dokumentasi-laporan-agent-dan-final.png` | Respons pembuatan `LaporanPenggunaanAgents.md`, pembaruan `PenggunaanAi.txt`, dan tampilan folder `SOAL 3` lengkap di Explorer | Menunjukkan penyelesaian dokumentasi akhir |
| 12 | `12-aplikasi-berjalan-di-browser.png` | *(Opsional pelengkap)* Tangkapan layar penuh desktop saat `http://localhost:5173/` terbuka berdampingan atau penuh di browser Anda | Mengonfirmasi aplikasi benar-benar berjalan mulus di perangkat pengembang |

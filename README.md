# TaskFlow – Smart Task Management

> **Live Demo (Vercel):** [https://webdev-todolist.vercel.app](https://webdev-todolist.vercel.app)  
> **Health Check API:** [https://webdev-todolist.vercel.app/api/health](https://webdev-todolist.vercel.app/api/health)  
> **Repositori GitHub:** [https://github.com/AlepBe/WebDev-ToDoList](https://github.com/AlepBe/WebDev-ToDoList)

**TaskFlow** adalah aplikasi web manajemen tugas (*Task Management Web Application*) modern berstandar produksi untuk pemenuhan **Website Development Assignment – Studi Kasus II (Soal 3: To Do List Application)**. Aplikasi ini menghadirkan antarmuka **SaaS Dashboard bergaya *peach-to-lavender glassmorphic*** dengan operasi **CRUD penuh**, penyimpanan persisten berbasis **SQLite (`better-sqlite3`)**, validasi **Zod** terintegrasi di level *middleware*, tiga mode tampilan (**Board**, **List**, **Timeline**), empat kelompok alur kerja tugas (**To Do**, **In Progress**, **On Review**, **Completed**), serta pengujian otomatis untuk *frontend* dan *backend*.

---

## Daftar Isi

1. [Gambaran Umum & Desain Antarmuka](#1-gambaran-umum--desain-antarmuka)
2. [Fitur Utama](#2-fitur-utama)
3. [Tangkapan Layar Antarmuka](#3-tangkapan-layar-antarmuka)
4. [Teknologi yang Digunakan (Tech Stack)](#4-teknologi-yang-digunakan-tech-stack)
5. [Gambaran Arsitektur](#5-gambaran-arsitektur)
6. [Struktur Folder Proyek](#6-struktur-folder-proyek)
7. [Prasyarat Sistem](#7-prasyarat-sistem)
8. [Panduan Instalasi](#8-panduan-instalasi)
9. [Konfigurasi Environment (.env)](#9-konfigurasi-environment-env)
10. [Inisialisasi & Persistensi Basis Data SQLite](#10-inisialisasi--persistensi-basis-data-sqlite)
11. [Cara Menjalankan Frontend & Backend](#11-cara-menjalankan-frontend--backend)
12. [Panduan Pengujian (Testing & QA)](#12-panduan-pengujian-testing--qa)
13. [Build untuk Produksi](#13-build-untuk-produksi)
14. [Dokumentasi REST API](#14-dokumentasi-rest-api)

---

## 1. Gambaran Umum & Desain Antarmuka

TaskFlow dirancang sebagai *monorepo* dengan pemisahan penuh antara lapisan antarmuka (`client/`) dan peladen REST API (`server/`):

- **Bahasa Visual (*Peach-to-Lavender Glassmorphic*)**:
  - Latar gradien lembut *peach* (`#FFF0E9`) menuju *lavender* (`#F3ECFA` / `#C19BE9`) dengan kartu konten putih transparan (*frosted glass* `backdrop-blur-xl`), sudut membulat lembut, dan token elevasi bayangan terpusat di [client/src/index.css](./client/src/index.css).
  - Tipografi minimalis hitam (`#000000`) menggunakan **Hanken Grotesk (HK Grotesk)** dengan *fallback* **Manrope** dan **Inter**.
  - Aksen utama *coral orange* (`#F67B56`) untuk tombol navigasi aktif, tab tampilan aktif, dan penghitung grup, dipadukan aksen sekunder *lavender* (`#C19BE9`).
- **Navigasi & Tata Letak Responsif**:
  - *Sidebar* melayang transparan di sisi kiri dengan avatar pengguna, tombol ikon bundar (*Home*, *Notifications*, *Messages*, *Calendar*, *Task Management*, *More*), serta tombol ekspansi/kolaps (`>`).
  - Mendukung layar desktop, tablet, hingga ponsel (*collapsible drawer* dan kartu tugas bertumpuk tanpa *horizontal overflow*).

---

## 2. Fitur Utama

### Operasi CRUD Terintegrasi SQLite
- **Create (Tambah Tugas)**: Modal **Add New Task** mendukung judul wajib, deskripsi opsional, **Category** (`Design`, `Frontend`, `Backend`, `Research`, `General`), **Priority** (`Low`, `Medium`, `High`), **Status** (`To Do`, `In Progress`, `On Review`, `Completed`), dan **Deadline** opsional (beserta *preset* cepat `Today`, `Tomorrow`, `+7d`).
- **Read (Tampilkan Tugas & Statistik)**: Memuat tugas secara dinamis dari SQLite dengan penghitung *real-time* (**Total**, **Active**, **Completed**, **Overdue**, dan persentase penyelesaian), beserta *loading state*, *empty state*, *error state*, dan *no-search-results state*.
- **Update (Edit, Checkbox & Ubah Status)**: Mendukung penyuntingan seluruh detail tugas melalui modal edit, *toggle* kotak centang yang menyinkronkan status `completed` ↔ `todo`, serta pemindahan cepat status melalui menu kontekstual `•••` atau *dropdown* pada kartu papan.
- **Delete (Hapus & Clear Completed)**: Penghapusan satu tugas maupun seluruh tugas selesai (*Clear Completed*) dilengkapi dialog konfirmasi agar aman dari penghapusan tidak sengaja, diikuti notifikasi *toast*.

### Tampilan & Kontrol Produktivitas
- **Tiga Mode Tampilan**:
  - **List**: Empat kartu grup kolapsibel (**To Do**, **In Progress**, **On Review**, **Completed**) lengkap dengan tabel tugas (*Task name*, *Description*, *Deadline*, *Category*, *Priority*, *Status*, *Actions*) dan tombol `+` cepat di tiap grup.
  - **Board**: Papan Kanban 4 kolom berdasarkan status alur kerja dengan perpindahan status instan.
  - **Timeline**: Tampilan linimasa kronologis yang mengelompokkan tugas berdasarkan tenggat (*Overdue Deadlines*, *Scheduled Timeline*, dan *Unscheduled*).
- **Pencarian, Filter & Pengurutan**: Pencarian *real-time* (judul, deskripsi, kategori), filter status (`All`, `Active`, `Completed`), filter prioritas (`Low` hijau lembut, `Medium` lavender lembut, `High` coral lembut), filter kategori melalui tombol *Settings*, pengurutan (`Newest`, `Oldest`, `Deadline`), serta sinkronisasi parameter filter ke URL.

---

## 3. Tangkapan Layar Antarmuka

| Tampilan List Grup Kolapsibel (Desktop) | Tampilan Board 4 Kolom |
| :---: | :---: |
| ![Dashboard List View](./screenshots/01-dashboard-desktop.png) | ![Dashboard Board View](./screenshots/07-board-view.png) |

| Form Tambah Tugas (Category, Priority, Status, Deadline) | Form Edit Tugas |
| :---: | :---: |
| ![Form Tambah Tugas](./screenshots/02-add-task-modal.png) | ![Form Edit Tugas](./screenshots/03-edit-task-modal.png) |

| Dialog Konfirmasi Hapus & Notifikasi Toast | Tampilan Responsif Mobile |
| :---: | :---: |
| ![Konfirmasi Hapus](./screenshots/04-delete-confirmation.png) | ![Tampilan Mobile](./screenshots/05-mobile-responsive.png) |

---

## 4. Teknologi yang Digunakan (Tech Stack)

| Lapisan | Teknologi | Kegunaan |
| :--- | :--- | :--- |
| **Frontend** | **React 19** + **TypeScript 5.8** | Pengembangan antarmuka modular dan *type-safe* |
| **Build Tool** | **Vite 7** | Server pengembangan HMR cepat & pemaketan produksi |
| **Styling & Ikon** | **Tailwind CSS 4** + **Lucide React** | Sistem desain *peach-lavender glassmorphic* & ikonografi |
| **Backend** | **Node.js** + **Express 4** + **TypeScript** | Peladen HTTP dan arsitektur REST API berlapis |
| **Validasi** | **Zod 3** | Validasi skema *params*, *query*, dan *body* melalui middleware `validateRequest` |
| **Basis Data** | **SQLite (`better-sqlite3`)** | Penyimpanan persisten berbasis berkas dengan mode WAL & *prepared statements* |
| **Pengujian** | **Vitest**, **React Testing Library**, **Supertest** | Pengujian komponen UI dan integrasi endpoint REST API |
| **Kualitas Kode** | **ESLint 9** + **TypeScript Compiler (`tsc`)** | Pemeriksaan kualitas kode statis dan kepatuhan tipe ketat |

---

## 5. Gambaran Arsitektur

1. **Client Layer (`client/src/`)**:
   - `pages/DashboardPage.tsx`: Orkestrasi *state* tampilan (`Board`/`List`/`Timeline`), filter, navigasi sidebar, modal, dan sinkronisasi URL.
   - `features/tasks/`: Komponen domain tugas (`StatsCards`, `TaskFilters`, `TaskList`, `TaskItem`, `TaskBoardView`, `TaskTimelineView`, `TaskFormModal`).
   - `components/`: Komponen layout (`Sidebar`, `Header`) dan primitif UI (`Badge`, `Button`, `Modal`, `ConfirmModal`, `Toast`).
   - `hooks/`: `useTasks` (operasi CRUD asinkron + umpan balik *toast*) dan `useToast`.
   - `services/taskApi.ts`: Lapisan klien HTTP `fetch` terpusat ke backend Express.
2. **Server Layer (`server/src/`)**:
   - `routes/`: Registrasi endpoint `/api/health` dan `/api/tasks` beserta middleware `validateRequest`.
   - `middleware/`: `validateRequest` (validasi Zod deklaratif), `securityHeaders`, `errorHandler` (penanganan error terpusat).
   - `controllers/` → `services/` → `repositories/`: Pemisahan lapisan HTTP, logika bisnis, dan akses SQLite terparameterisasi.

---

## 6. Struktur Folder Proyek

```text
SOAL 3/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/          # Sidebar & Header (breadcrumb, view switcher, search)
│   │   │   └── ui/              # Badge, Button, Modal, ConfirmModal, Toast
│   │   ├── features/
│   │   │   └── tasks/           # StatsCards, TaskFilters, TaskList, TaskItem,
│   │   │                        # TaskBoardView, TaskTimelineView, TaskFormModal
│   │   ├── hooks/               # useTasks, useToast
│   │   ├── pages/               # DashboardPage
│   │   ├── services/            # taskApi (REST client)
│   │   ├── test/                # setup.ts & App.test.tsx (13 unit/UI tests)
│   │   ├── types/               # Definisi tipe TypeScript frontend
│   │   ├── utils/               # Utilitas tanggal, statistik, filter & sort
│   │   ├── App.tsx
│   │   ├── index.css            # Design tokens peach-lavender & shadow utilities
│   │   └── main.tsx
│   ├── index.html
│   ├── eslint.config.js
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/              # env.ts & database.ts (SQLite WAL + migrasi)
│   │   ├── controllers/         # task.controller.ts
│   │   ├── middleware/          # validateRequest.ts, errorHandler.ts, securityHeaders.ts
│   │   ├── repositories/        # task.repository.ts (prepared SQL queries)
│   │   ├── routes/              # health.routes.ts, task.routes.ts, index.ts
│   │   ├── schemas/             # task.schema.ts (Zod schemas)
│   │   ├── services/            # task.service.ts
│   │   ├── types/               # task.types.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   │   └── task.api.test.ts     # 18 pengujian integrasi REST API (Supertest)
│   ├── eslint.config.mjs
│   ├── tsconfig.json
│   ├── tsconfig.build.json
│   ├── vitest.config.ts
│   └── package.json
│
├── screenshots/                 # Tangkapan layar aplikasi (desktop, board, modal, mobile)
├── ScreenshotPenggunaanAgents/  # Bukti tangkapan layar proses pengerjaan Agent (lokal)
├── deployment.txt               # Tautan deployment publik Vercel
├── github.txt                   # Tautan repositori publik GitHub
├── PenggunaanAi.txt             # Tautan percakapan AI selama pengembangan
├── LaporanPenggunaanAgents.md   # Rekapitulasi penggunaan AI Agent
├── vercel.json                  # Konfigurasi Vercel Services (client Vite + server Express)
├── .env.example                 # Template konfigurasi environment non-sensitif
├── .gitignore
├── README.md
└── package.json
```

---

## 7. Prasyarat Sistem

- **Node.js** versi `22.0.0` atau lebih baru (teruji pada `v24.19.0`).
- **npm** versi `10.0.0` atau lebih baru.
- **Git** untuk manajemen versi.

---

## 8. Panduan Instalasi

1. **Kloning repositori atau masuk ke folder proyek:**
   ```bash
   git clone https://github.com/AlepBe/WebDev-ToDoList.git
   cd WebDev-ToDoList
   ```

2. **Pasang seluruh dependensi (root, server, dan client):**
   ```bash
   npm install
   ```
   > **Catatan khusus Windows tanpa Visual Studio C++ Build Tools:** Paket `better-sqlite3@13.2.0` sudah menyertakan biner *prebuild* N-API. Jika `npm install` mencoba menjalankan `node-gyp rebuild` secara otomatis, gunakan perintah berikut:
   > ```bash
   > npm install --ignore-scripts
   > npm --prefix server install --ignore-scripts
   > npm --prefix client install
   > ```

---

## 9. Konfigurasi Environment (.env)

Salin [.env.example](./.env.example) menjadi `.env` di root proyek (file `.env` dikecualikan dari Git melalui `.gitignore`):

```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Contoh isi konfigurasi (`.env.example`):

```dotenv
# Backend Server Configuration
NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173

# SQLite Database File Path (relatif terhadap folder server/)
DATABASE_PATH=./data/taskflow.sqlite

# Frontend Configuration (Vite)
VITE_API_BASE_URL=http://localhost:4000/api
```

---

## 10. Inisialisasi & Persistensi Basis Data SQLite

Inisialisasi basis data berjalan **otomatis** saat backend dijalankan (`server/src/config/database.ts`):
1. Membuat folder `server/data/` secara otomatis bila belum tersedia.
2. Membuka berkas SQLite (`./data/taskflow.sqlite`) dengan **WAL mode** (`PRAGMA journal_mode = WAL`) dan `PRAGMA foreign_keys = ON`.
3. Membuat tabel `tasks` dengan kolom `id`, `title`, `description`, `category`, `priority`, `status`, `due_date`, `completed`, `created_at`, `updated_at`, dilengkapi migrasi idempoten (`ALTER TABLE`) untuk basis data versi sebelumnya serta indeks pencarian.
4. Data tersimpan secara persisten di disk lokal (`server/data/taskflow.sqlite`) dan tetap tersedia setelah browser di-*refresh* atau peladen dijalankan ulang.
5. **Catatan Deployment Vercel (*Serverless*)**: Saat berjalan di Vercel (`VERCEL=1`), SQLite diarahkan otomatis ke `/tmp/taskflow.sqlite` dan diisi otomatis (*auto-seed*) dengan 7 data tugas contoh (`To Do`, `In Progress`, `On Review`, `Completed`) pada inisialisasi pertama agar demo langsung terisi. Karena direktori `/tmp` pada fungsi *serverless* bersifat sementara (*ephemeral*), perubahan di live demo Vercel dapat ter-reset saat *cold start* atau *redeploy*, sedangkan persistensi penuh berlaku saat dijalankan lokal.

---

## 11. Cara Menjalankan Frontend & Backend

Menjalankan **backend** (`http://localhost:4000`) dan **frontend** (`http://localhost:5173`) secara bersamaan dari root folder:

```bash
npm run dev
```

Atau jalankan secara terpisah di dua terminal:

```bash
# Terminal 1 – Backend API (Port 4000)
npm run dev:server

# Terminal 2 – Frontend Vite (Port 5173)
npm run dev:client
```

Buka peramban dan akses **http://localhost:5173/**.

---

## 12. Panduan Pengujian (Testing & QA)

Jalankan seluruh pemeriksaan kualitas kode dan pengujian otomatis dari root proyek:

```bash
# Pemeriksaan ESLint (server + client)
npm run lint

# Pemeriksaan TypeScript strict mode (server + client)
npm run typecheck

# Pengujian otomatis backend (Supertest) & frontend (React Testing Library)
npm test
```

> Seluruh pengujian backend menggunakan SQLite terisolasi (`:memory:` dan direktori sementara untuk uji persistensi disk) sehingga tidak mengubah basis data lokal pengembangan.

---

## 13. Build untuk Produksi

Kompilasi kode TypeScript backend (`server/dist/`) dan aset produksi frontend (`client/dist/`):

```bash
npm run build
```

Menjalankan peladen backend hasil *build* produksi:

```bash
NODE_ENV=production npm start
```

---

## 14. Dokumentasi REST API

Base URL bawaan: `http://localhost:4000/api`

Format respons standar:
- **Sukses**: `{ "success": true, "data": ..., "message"?: "..." }`
- **Error**: `{ "success": false, "error": { "code": "...", "message": "...", "details"?: [...] } }`

### 1. Health Check
- **Endpoint**: `GET /api/health`
- **Respons `200 OK`**:
  ```json
  {
    "success": true,
    "data": {
      "status": "ok",
      "service": "TaskFlow REST API",
      "database": "connected",
      "timestamp": "2026-12-20T02:35:00.000Z"
    }
  }
  ```

### 2. Ambil Semua Tugas
- **Endpoint**: `GET /api/tasks`
- **Query Params Opsional**:
  - `status`: `all` | `active` | `completed` | `todo` | `in_progress` | `on_review`
  - `priority`: `Low` | `Medium` | `High`
  - `category`: nama kategori (misalnya `Design`, `Frontend`, `Backend`, `Research`, `General`)
  - `search`: kata kunci judul, deskripsi, atau kategori
  - `sort`: `newest` | `oldest` | `dueDate`
- **Respons `200 OK`**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": 1,
        "title": "Review project brief",
        "description": "Familiarize with project goals and requirements",
        "category": "Design",
        "priority": "Low",
        "status": "todo",
        "dueDate": "2026-12-26",
        "completed": false,
        "createdAt": "2026-12-19T04:42:00.000Z",
        "updatedAt": "2026-12-19T04:42:00.000Z"
      }
    ],
    "meta": {
      "total": 1,
      "active": 1,
      "completed": 0
    }
  }
  ```

### 3. Ambil Tugas Berdasarkan ID
- **Endpoint**: `GET /api/tasks/:id`
- **Respons `200 OK`**: Objek tugas pada properti `data`.
- **Respons `400 Bad Request`**: Format ID bukan bilangan bulat positif.
- **Respons `404 Not Found`**: Tugas tidak ditemukan.

### 4. Buat Tugas Baru
- **Endpoint**: `POST /api/tasks`
- **Request Body**:
  ```json
  {
    "title": "Frontend layout updates",
    "description": "Maintain responsive frosted cards and filters",
    "category": "Frontend",
    "priority": "Medium",
    "status": "in_progress",
    "dueDate": "2026-12-25"
  }
  ```
- **Respons `201 Created`**: Mengembalikan objek tugas tersimpan dengan `completed` otomatis tersinkron (`true` bila `status: "completed"`, `false` untuk lainnya).
- **Respons `400 Bad Request`**: Validasi Zod gagal (misalnya judul kosong, prioritas/status tidak valid, atau format tanggal salah).

### 5. Perbarui Tugas (Edit / Ubah Status / Checkbox)
- **Endpoint**: `PATCH /api/tasks/:id`
- **Request Body** (minimal satu *field*):
  ```json
  {
    "status": "on_review",
    "priority": "High"
  }
  ```
  atau untuk *toggle checkbox*:
  ```json
  {
    "completed": true
  }
  ```
- **Respons `200 OK`**: Tugas terbarui beserta `updatedAt` baru dan sinkronisasi otomatis `status` ↔ `completed`.

### 6. Hapus Tugas Berdasarkan ID
- **Endpoint**: `DELETE /api/tasks/:id`
- **Respons `200 OK`**:
  ```json
  {
    "success": true,
    "message": "Task deleted successfully",
    "data": { "id": 1 }
  }
  ```

### 7. Hapus Semua Tugas Selesai
- **Endpoint**: `DELETE /api/tasks/completed`
- **Respons `200 OK`**:
  ```json
  {
    "success": true,
    "message": "Cleared 2 completed task(s)",
    "data": { "deletedCount": 2 }
  }
  ```

---

## Pengembang

- **Nama**: Alif Salsabil Salam
- **GitHub**: [@AlepBe](https://github.com/AlepBe)
- **Repositori**: [https://github.com/AlepBe/WebDev-ToDoList](https://github.com/AlepBe/WebDev-ToDoList)
- **Live Demo (Vercel)**: [https://webdev-todolist.vercel.app](https://webdev-todolist.vercel.app)

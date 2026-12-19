# TaskFlow – Smart Task Management

**TaskFlow** adalah aplikasi web manajemen tugas (*Task Management Web Application*) modern berstandar produksi yang dirancang untuk membantu pengguna mengorganisasi, memprioritaskan, dan menyelesaikan pekerjaan harian secara efisien. Proyek ini dikembangkan sebagai pemenuhan **Website Development Assignment – Soal 3: To Do List Application** dengan implementasi penuh operasi **CRUD**, penyimpanan persisten berbasis **SQLite**, arsitektur **REST API** tervalidasi, pengujian otomatis (*automated testing*), serta antarmuka **SaaS Dashboard** yang responsif di perangkat desktop, tablet, dan ponsel.

---

## Daftar Isi

1. [Gambaran Umum Proyek](#1-gambaran-umum-proyek)
2. [Fitur Utama](#2-fitur-utama)
3. [Tangkapan Layar Antarmuka](#3-tangkapan-layar-antarmuka)
4. [Teknologi yang Digunakan (Tech Stack)](#4-teknologi-yang-digunakan-tech-stack)
5. [Gambaran Arsitektur](#5-gambaran-arsitektur)
6. [Struktur Folder Proyek](#6-struktur-folder-proyek)
7. [Prasyarat Sistem](#7-prasyarat-sistem)
8. [Panduan Instalasi](#8-panduan-instalasi)
9. [Konfigurasi Environment (.env)](#9-konfigurasi-environment-env)
10. [Inisialisasi Basis Data SQLite](#10-inisialisasi-basis-data-sqlite)
11. [Perintah Pengembangan (Development)](#11-perintah-pengembangan-development)
12. [Panduan Pengujian (Testing & QA)](#12-panduan-pengujian-testing--qa)
13. [Build untuk Produksi (Production Build)](#13-build-untuk-produksi-production-build)
14. [Dokumentasi REST API](#14-dokumentasi-rest-api)

---

## 1. Gambaran Umum Proyek

TaskFlow memisahkan tanggung jawab antara sisi klien (*frontend*) dan sisi peladen (*backend*) dalam struktur **monorepo** yang rapi dan modular:

- **Frontend (`client/`)**: Dibangun menggunakan **React 19**, **TypeScript**, **Vite**, dan **Tailwind CSS** dengan estetika minimalis ala aplikasi SaaS modern (sidebar *deep navy*, permukaan konten putih bersih, aksen *indigo*, indikator status dan prioritas yang jelas).
- **Backend (`server/`)**: Dibangun menggunakan **Node.js**, **Express.js**, dan **TypeScript** dengan pola berlapis (*Controller → Service → Repository*), validasi skema ketat menggunakan **Zod**, serta kueri SQL terparameterisasi pada **SQLite (`better-sqlite3`)** sehingga data tetap tersimpan secara persisten meskipun peramban (*browser*) dimuat ulang atau peladen dijalankan kembali.

---

## 2. Fitur Utama

### Operasi Inti CRUD
- **Create (Tambah Tugas)**: Membuat tugas baru dengan judul wajib, deskripsi opsional, tingkat prioritas (`Low`, `Medium`, `High`), tenggat waktu opsional (`dueDate`), dan status bawaan aktif (`Active`), dilengkapi validasi sisi klien & peladen serta notifikasi *toast*.
- **Read (Tampilkan Tugas & Statistik)**: Menampilkan seluruh daftar tugas beserta kartu statistik *real-time* (Total Tugas, Tugas Aktif, Tugas Selesai, Tugas Terlambat/*Overdue*), persentase penyelesaian tugas, dan tampilan *empty state* yang informatif.
- **Update (Perbarui & Tandai Selesai)**: Mengubah judul, deskripsi, prioritas, tenggat waktu, maupun menandai tugas sebagai selesai (`Completed`) atau aktif kembali (`Active`) dengan pembaruan `updatedAt` secara instan.
- **Delete (Hapus Tugas)**: Menghapus tugas terpilih melalui dialog konfirmasi (*confirmation modal*) agar mencegah penghapusan tidak sengaja, serta memperbarui statistik secara langsung.

### Fitur Produktivitas Tambahan
- **Pencarian Instan**: Mencari tugas berdasarkan kata kunci pada judul maupun deskripsi.
- **Filter Multi-Dimensi**: Menyaring tugas berdasarkan status (`All`, `Active`, `Completed`), tingkat prioritas (`High`, `Medium`, `Low`), maupun tampilan fokus melalui navigasi *sidebar* (`High Priority`, `Overdue`).
- **Pengurutan Fleksibel**: Mengurutkan daftar tugas berdasarkan terbaru (`Newest`), terlama (`Oldest`), atau tenggat waktu terdekat (`Due Date`).
- **Penyorotan Tugas Terlambat (*Overdue Highlight*)**: Tugas aktif yang melewati tanggal tenggat ditandai secara visual dengan lencana dan aksen peringatan.
- **Indikator Persentase Penyelesaian**: Bilah progres penyelesaian tugas (*completion percentage*) pada *sidebar* dan kartu ringkasan.
- **Bersihkan Tugas Selesai (*Clear All Completed*)**: Menghapus seluruh tugas yang telah selesai sekaligus dengan modal konfirmasi.
- **Desain Responsif Penuh**: Mendukung tampilan desktop (*sidebar* penuh & grid multi-kolom), tablet, hingga ponsel (*collapsible drawer*, tata letak satu kolom, bebas *horizontal overflow*).

---

## 3. Tangkapan Layar Antarmuka

| Tampilan Structural Ledger (Desktop) | Tampilan Structural Priority Board |
| :---: | :---: |
| ![Dashboard Ledger](./screenshots/01-dashboard-desktop.png) | ![Priority Board](./screenshots/07-board-view.png) |

| Form Tambah Tugas & Preset Jadwal | Form Edit Tugas |
| :---: | :---: |
| ![Form Tambah Tugas](./screenshots/02-add-task-modal.png) | ![Form Edit Tugas](./screenshots/03-edit-task-modal.png) |

| Dialog Konfirmasi Hapus | Tampilan Responsif Mobile & Empty State |
| :---: | :---: |
| ![Konfirmasi Hapus](./screenshots/04-delete-confirmation.png) | ![Tampilan Mobile](./screenshots/05-mobile-responsive.png) |

---

## 4. Teknologi yang Digunakan (Tech Stack)

| Lapisan | Teknologi | Kegunaan |
| :--- | :--- | :--- |
| **Frontend** | React 19 + TypeScript | Pengembangan komponen UI deklaratif dan *type-safe* |
| **Build Tool** | Vite 7 | Bundler cepat dan *Hot Module Replacement* (HMR) |
| **Styling & Ikon** | Tailwind CSS 4 + Lucide React | Desain antarmuka responsif dan ikonografi konsisten |
| **Backend** | Node.js + Express 4 + TypeScript | Peladen HTTP dan arsitektur REST API |
| **Validasi** | Zod | Validasi *payload*, parameter URL, dan *query string* |
| **Basis Data** | SQLite (`better-sqlite3`) | Penyimpanan relasional persisten berbasis berkas dengan mode WAL |
| **Testing** | Vitest, React Testing Library, Supertest | Pengujian komponen UI dan pengujian integrasi endpoint API |
| **Kualitas Kode** | ESLint 9 + TypeScript Compiler (`tsc`) | Pemeriksaan kualitas kode statis dan keamanan tipe data |

---

## 5. Gambaran Arsitektur

Aplikasi menerapkan pemisahan tanggung jawab (*Separation of Concerns*) secara berlapis:

1. **Client Layer (`client/src`)**
   - `pages/` & `features/tasks/`: Mengelola orkestrasi tampilan dashboard, statistik, daftar tugas, filter, dan form modal.
   - `components/`: Komponen UI generik yang dapat digunakan ulang (`Modal`, `ConfirmModal`, `Button`, `Badge`, `Toast`, `Sidebar`, `Header`).
   - `hooks/`: Custom hooks (`useTasks`, `useToast`) untuk manajemen *state* asinkron dan umpan balik pengguna.
   - `services/taskApi.ts`: Lapisan komunikasi HTTP (`fetch`) terpusat ke REST API backend.
2. **Server Layer (`server/src`)**
   - `routes/`: Definisi *endpoint* HTTP (`/api/health` dan `/api/tasks`).
   - `controllers/`: Menerima permintaan HTTP, memvalidasi masukan menggunakan skema **Zod**, dan mengembalikan respons JSON terstandar.
   - `services/`: Menangani logika bisnis dan melempar `NotFoundError` (404) apabila sumber daya tidak ditemukan.
   - `repositories/`: Menjalankan kueri SQL terparameterisasi (*prepared statements*) ke basis data SQLite.
   - `middleware/`: *Security headers* dasar, pengaturan CORS berbasis `.env`, penanganan rute 404, serta *centralized error-handling middleware*.

---

## 6. Struktur Folder Proyek

```text
WebDev_ToDoList/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/          # Sidebar & Header responsif
│   │   │   └── ui/              # Badge, Button, Modal, ConfirmModal, Toast
│   │   ├── features/
│   │   │   └── tasks/           # StatsCards, TaskFilters, TaskFormModal, TaskItem, TaskList
│   │   ├── hooks/               # useTasks, useToast
│   │   ├── pages/               # DashboardPage
│   │   ├── services/            # taskApi (REST client)
│   │   ├── test/                # Konfigurasi Vitest & pengujian komponen UI
│   │   ├── types/               # Definisi tipe TypeScript frontend
│   │   ├── utils/               # Utilitas tanggal, perhitungan statistik, filter & sort
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/              # Konfigurasi environment & inisialisasi SQLite
│   │   ├── controllers/         # TaskController
│   │   ├── middleware/          # errorHandler, securityHeaders, validateRequest
│   │   ├── repositories/        # TaskRepository (prepared SQL statements)
│   │   ├── routes/              # health.routes, task.routes, index
│   │   ├── schemas/             # Validasi Zod (createTaskSchema, updateTaskSchema, dll.)
│   │   ├── services/            # TaskService
│   │   ├── types/               # Definisi tipe TypeScript backend
│   │   ├── app.ts               # Konfigurasi Express App
│   │   └── server.ts            # Entry point HTTP Server
│   ├── tests/
│   │   └── task.api.test.ts     # Pengujian integrasi REST API dengan Supertest
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   └── package.json
│
├── screenshots/                 # Dokumentasi tangkapan layar aplikasi
├── .env.example                 # Contoh konfigurasi environment variables
├── .gitignore
├── README.md
└── package.json                 # Skrip orkestrasi monorepo
```

---

## 7. Prasyarat Sistem

Pastikan perangkat Anda telah terpasang:
- **Node.js** versi `22.0.0` atau lebih baru (direkomendasikan LTS / v22+ atau v24+).
- **npm** versi `10.0.0` atau lebih baru.
- **Git** untuk manajemen versi.

---

## 8. Panduan Instalasi

1. **Kloning repositori:**
   ```bash
   git clone https://github.com/AlepBe/WebDev-ToDoList.git
   cd WebDev-ToDoList
   ```

2. **Pasang seluruh dependensi (root, server, dan client sekaligus):**
   ```bash
   npm install
   ```
   > Skrip `postinstall` pada `package.json` utama secara otomatis memasang dependensi di dalam folder `server/` dan `client/`.

---

## 9. Konfigurasi Environment (.env)

Salin berkas `.env.example` menjadi `.env` pada direktori utama proyek:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Isi konfigurasi bawaan pada `.env`:

```dotenv
# Konfigurasi Server Backend
NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173

# Lokasi Berkas Basis Data SQLite (relatif terhadap folder server/)
DATABASE_PATH=./data/taskflow.sqlite

# Konfigurasi Frontend (Vite)
VITE_API_BASE_URL=http://localhost:4000/api
```

---

## 10. Inisialisasi Basis Data SQLite

Anda **tidak perlu** menjalankan migrasi manual. Saat peladen backend dijalankan pertama kali:
1. Modul `server/src/config/database.ts` secara otomatis membuat direktori `server/data/` jika belum tersedia.
2. Membuat berkas SQLite sesuai nilai `DATABASE_PATH` (bawaan: `server/data/taskflow.sqlite`) dengan mode **WAL (*Write-Ahead Logging*)** untuk performa dan keandalan konkurensi.
3. Mengeksekusi pembuatan tabel `tasks` beserta *constraints* dan indeks (`idx_tasks_completed`, `idx_tasks_priority`, `idx_tasks_due_date`, `idx_tasks_created_at`).

---

## 11. Perintah Pengembangan (Development)

Menjalankan **Backend API** (`http://localhost:4000`) dan **Frontend Vite** (`http://localhost:5173`) secara bersamaan dari direktori utama:

```bash
npm run dev
```

Atau menjalankannya secara terpisah:

```bash
# Menjalankan backend saja (port 4000)
npm run dev:server

# Menjalankan frontend saja (port 5173)
npm run dev:client
```

Setelah berjalan, buka peramban dan kunjungi `http://localhost:5173`.

---

## 12. Panduan Pengujian (Testing & QA)

Proyek dilengkapi pemeriksaan kualitas kode statis dan rangkaian pengujian otomatis untuk backend maupun frontend:

```bash
# 1. Menjalankan pemeriksaan ESLint pada server & client
npm run lint

# 2. Menjalankan pemeriksaan tipe TypeScript pada server & client
npm run typecheck

# 3. Menjalankan seluruh unit & integration tests (Vitest + Supertest + React Testing Library)
npm test
```

Untuk menjalankan pengujian per paket secara spesifik:
```bash
npm --prefix server test
npm --prefix client test
```

> Catatan: Pengujian backend menggunakan basis data SQLite terisolasi (`:memory:` dan berkas sementara pada pengujian persistensi), sehingga tidak akan mengubah atau menghapus data lokal pengembangan Anda.

---

## 13. Build untuk Produksi (Production Build)

Untuk mengompilasi TypeScript backend ke `server/dist/` dan memaketkan aset statis frontend ke `client/dist/`:

```bash
npm run build
```

Menjalankan server backend hasil kompilasi produksi:

```bash
NODE_ENV=production npm start
```

---

## 14. Dokumentasi REST API

Base URL bawaan: `http://localhost:4000/api`

Seluruh respons API menggunakan struktur JSON yang konsisten:
- **Sukses**: `{ "success": true, "data": ... }`
- **Gagal**: `{ "success": false, "error": { "code": "...", "message": "...", "details": [...] } }`

### 1. Pemeriksaan Kesehatan Server
- **Endpoint**: `GET /api/health`
- **Respons `200 OK`**:
  ```json
  {
    "success": true,
    "data": {
      "status": "ok",
      "service": "TaskFlow REST API",
      "database": "connected",
      "timestamp": "2026-12-19T03:20:00.000Z"
    }
  }
  ```

### 2. Mengambil Seluruh Tugas
- **Endpoint**: `GET /api/tasks`
- **Query Parameters Opsional**:
  - `status`: `all` | `active` | `completed`
  - `priority`: `Low` | `Medium` | `High`
  - `search`: kata kunci pencarian pada judul/deskripsi
  - `sort`: `newest` | `oldest` | `dueDate`
- **Respons `200 OK`**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": 1,
        "title": "Menyelesaikan laporan arsitektur sistem",
        "description": "Menyusun diagram alur REST API dan skema SQLite",
        "priority": "High",
        "dueDate": "2026-12-25",
        "completed": false,
        "createdAt": "2026-12-19T03:00:00.000Z",
        "updatedAt": "2026-12-19T03:00:00.000Z"
      }
    ],
    "meta": {
      "total": 1,
      "active": 1,
      "completed": 0
    }
  }
  ```

### 3. Mengambil Detail Tugas Berdasarkan ID
- **Endpoint**: `GET /api/tasks/:id`
- **Respons `200 OK`**: Mengembalikan objek tugas pada properti `data`.
- **Respons `404 Not Found`** (jika ID tidak ditemukan):
  ```json
  {
    "success": false,
    "error": {
      "code": "NOT_FOUND",
      "message": "Task with ID 99 was not found"
    }
  }
  ```

### 4. Membuat Tugas Baru
- **Endpoint**: `POST /api/tasks`
- **Contoh Request Body**:
  ```json
  {
    "title": "Implementasi pengujian otomatis",
    "description": "Menambahkan pengujian Vitest dan Supertest",
    "priority": "High",
    "dueDate": "2026-12-24"
  }
  ```
- **Respons `201 Created`**:
  ```json
  {
    "success": true,
    "message": "Task created successfully",
    "data": {
      "id": 2,
      "title": "Implementasi pengujian otomatis",
      "description": "Menambahkan pengujian Vitest dan Supertest",
      "priority": "High",
      "dueDate": "2026-12-24",
      "completed": false,
      "createdAt": "2026-12-19T03:15:00.000Z",
      "updatedAt": "2026-12-19T03:15:00.000Z"
    }
  }
  ```
- **Respons `400 Bad Request`** (contoh judul kosong):
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Task title cannot be empty",
      "details": [
        {
          "field": "title",
          "message": "Task title cannot be empty"
        }
      ]
    }
  }
  ```

### 5. Memperbarui Tugas (Edit / Toggle Selesai)
- **Endpoint**: `PATCH /api/tasks/:id`
- **Contoh Request Body**:
  ```json
  {
    "priority": "Medium",
    "completed": true
  }
  ```
- **Respons `200 OK`**:
  ```json
  {
    "success": true,
    "message": "Task updated successfully",
    "data": {
      "id": 2,
      "title": "Implementasi pengujian otomatis",
      "description": "Menambahkan pengujian Vitest dan Supertest",
      "priority": "Medium",
      "dueDate": "2026-12-24",
      "completed": true,
      "createdAt": "2026-12-19T03:15:00.000Z",
      "updatedAt": "2026-12-19T03:25:00.000Z"
    }
  }
  ```

### 6. Menghapus Tugas Berdasarkan ID
- **Endpoint**: `DELETE /api/tasks/:id`
- **Respons `200 OK`**:
  ```json
  {
    "success": true,
    "message": "Task deleted successfully",
    "data": {
      "id": 2
    }
  }
  ```

### 7. Menghapus Seluruh Tugas yang Selesai
- **Endpoint**: `DELETE /api/tasks/completed`
- **Respons `200 OK`**:
  ```json
  {
    "success": true,
    "message": "Cleared 3 completed task(s)",
    "data": {
      "deletedCount": 3
    }
  }
  ```

---

## Pengembang

- **Nama**: Alif Salsabil Salam
- **GitHub**: [@AlepBe](https://github.com/AlepBe)
- **Repositori**: [https://github.com/AlepBe/WebDev-ToDoList](https://github.com/AlepBe/WebDev-ToDoList)


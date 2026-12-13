# NUSA-QUEST Next.js + Prisma ORM 7 + PostgreSQL (`nusa-quest-next`)

**NUSA-QUEST** adalah game petualangan edukasi sejarah dan budaya Nusantara full-stack yang dibangun menggunakan **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, **Prisma ORM 7**, dan **PostgreSQL**.

Seluruh fitur utama (autentikasi berbasis password hash `scrypt`, pemilihan karakter, Beranda dengan Quiz Harian zona waktu `Asia/Jakarta` & Misi Mingguan, Peta Nusantara 6 kepulauan, Arena Quest dengan evaluasi jawaban di server, Papan Peringkat terpaginasi, serta Profil & 15 Lencana pencapaian) terintegrasi penuh ke **PostgreSQL** melalui Prisma Client 7 + `@prisma/adapter-pg`, sambil tetap mempertahankan **Mode Jelajah Lokal (Guest Mode)** yang aman dan terisolasi di browser.

---

## Teknologi Utama

- **Framework**: Next.js 16 (App Router, Route Handlers & Server Actions)
- **UI & Bahasa**: React 19, TypeScript 5, Tailwind CSS v4, Lucide React, Framer Motion
- **Database**: PostgreSQL 16 (Docker Compose untuk pengembangan lokal)
- **ORM**: Prisma ORM 7 (`prisma@7`, `@prisma/client@7`, `@prisma/adapter-pg`, `pg`, `dotenv`)
- **Validasi & Keamanan**: Zod, `crypto.scrypt` password hashing, HMAC-SHA256 `HttpOnly` session cookies, transaksi database atomik (`prisma.$transaction`)

---

## Panduan Instalasi & Menjalankan dari Nol

Ikuti langkah berikut secara berurutan di Windows, macOS, maupun Linux:

### 1. Install Dependency

```bash
npm install
```

### 2. Jalankan PostgreSQL Lokal (Docker Compose)

Pastikan Docker Desktop / Docker Engine aktif, lalu jalankan container PostgreSQL 16 dengan persistent volume dan healthcheck:

```bash
docker compose up -d
```

Cek status container sampai `healthy`:

```bash
docker compose ps
```

### 3. Siapkan File `.env`

Salin `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Ubah nilai di `.env` agar sesuai dengan PostgreSQL lokal (default `docker-compose.yml` memakai password `nusaquest_local_dev`):

```env
DATABASE_URL="postgresql://postgres:nusaquest_local_dev@localhost:5432/nusa_quest?schema=public"
AUTH_SECRET="ganti-dengan-string-acak-minimal-32-karakter"
```

> **Penting**: Jangan pernah meng-commit file `.env` ke Git. File `.env` sudah masuk dalam `.gitignore`.

### 4. Jalankan Prisma Migration

Terapkan schema dan migration ke database PostgreSQL:

```bash
npx prisma migrate dev --name init
```

*(Atau untuk menerapkan migration yang sudah tersedia pada environment produksi/staging: `npm run db:deploy` / `npx prisma migrate deploy`.)*

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Jalankan Seed Database (Idempotent)

Isi database dengan 2 karakter utama (Mas Jaka & Lilis), 6 wilayah kepulauan Nusantara, 12 situs quest sejarah (48 soal), bank Quiz Harian, 15 lencana (5 kategori × 3 tingkatan), serta 4 Misi Mingguan awal:

```bash
npx prisma db seed
```

Script seed menggunakan `upsert` sehingga aman dijalankan berulang kali tanpa menimbulkan data duplikat.

### 7. Buka Prisma Studio (Opsional)

Untuk meninjau tabel, relasi, dan data secara visual di browser:

```bash
npx prisma studio
```

### 8. Jalankan Next.js

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## Daftar Script `package.json`

| Perintah | Deskripsi |
| :--- | :--- |
| `npm run dev` | Menjalankan Next.js development server di port `3000` |
| `npm run build` | Menjalankan `prisma generate` lalu membangun bundle produksi Next.js |
| `npm run start` | Menjalankan server produksi Next.js di port `3000` |
| `npm run lint` | Menjalankan ESLint di seluruh codebase |
| `npm run typecheck` | Memeriksa tipe TypeScript (`tsc --noEmit`) |
| `npm test` | Menjalankan unit test logika game & timezone WIB (`node:test`) |
| `npm run db:migrate` | Membuat/menerapkan Prisma Migration (`prisma migrate dev`) |
| `npm run db:deploy` | Menerapkan migration di produksi (`prisma migrate deploy`) |
| `npm run db:generate` | Menghasilkan Prisma Client 7 (`generated/prisma`) |
| `npm run db:seed` | Menjalankan seed idempotent (`prisma/seed.ts`) |
| `npm run db:studio` | Membuka antarmuka visual Prisma Studio |

---

## Dokumentasi Database & Relasi Tabel

Schema didefinisikan pada `prisma/schema.prisma` dan dikonfigurasi lewat `prisma.config.ts` (standar Prisma ORM 7).

### Daftar Model & Fungsi

| Model | Fungsi Utama | Constraint & Index Kunci |
| :--- | :--- | :--- |
| **`User`** | Akun terdaftar (`name`, `username`, `email`, `passwordHash`, `role`, `lastLoginAt`) | `@unique` pada `username` & `email` |
| **`Character`** | Karakter Nusantara (`Mas Jaka`, `Lilis`) & path avatar | `@unique` pada `slug` |
| **`GameProfile`** | Profil progres 1-to-1 milik `User` (`totalXP`, `currentLevel`, `totalScore`, `totalPlaySeconds`, `currentStreak`, `longestStreak`, `lastDailyQuizAt`) | `@unique` pada `userId`, index `(totalXP DESC, totalScore DESC)` |
| **`Island`** | 6 kepulauan Nusantara (`sumatra`, `jawa`, `kalimantan`, `sulawesimlk`, `bali-nusa-tenggara`, `papua`) | `@unique` pada `slug`, index `sortOrder` |
| **`Quest`** | 12 situs sejarah peta + bank quest harian (`difficulty`, `type`, `xpRequired`, `rewardXP`, `maxScore`) | `@unique` pada `slug`, FK ke `Island` (`Restrict`) |
| **`Question`** | Pertanyaan tiap quest beserta penjelasan sejarah & poin | FK ke `Quest` (`Cascade`) |
| **`AnswerOption`** | Opsi pilihan ganda & flag `isCorrect` (tidak pernah dikirim ke browser sebelum evaluasi server) | FK ke `Question` (`Cascade`) |
| **`QuestAttempt`** | Riwayat sesi pengerjaan quest (`IN_PROGRESS`, `COMPLETED`, `ABANDONED`, skor, XP, durasi) | Index `(userId, questId, status)` |
| **`QuestAnswer`** | Detail jawaban per soal dalam sebuah `QuestAttempt` | `@@unique([attemptId, questionId])` |
| **`UserQuestProgress`** | Status buka, selesai, dan skor terbaik tiap quest per pemain | `@@unique([userId, questId])` |
| **`DailyQuiz`** | Jadwal Quiz Harian per tanggal `YYYY-MM-DD` zona waktu `Asia/Jakarta` | `@unique` pada `quizDate` |
| **`DailyQuizAttempt`** | Riwayat pengerjaan Quiz Harian pemain (mencegah submit ganda) | `@@unique([userId, dailyQuizId])` |
| **`WeeklyMission`** | Daftar misi mingguan aktif (`COMPLETE_QUESTS`, `PERFECT_SCORE`, `DAILY_QUIZ_STREAK`, `EARN_XP`) | `@unique` pada `slug` |
| **`UserMissionProgress`** | Progres aktual & timestamp klaim hadiah (`claimedAt`) per pemain | `@@unique([userId, missionId])` |
| **`Badge`** | 15 lencana pencapaian (5 kategori × 3 tingkatan) | `@unique` pada `slug` |
| **`UserBadge`** | Lencana yang telah diraih pemain (mencegah duplikasi lencana) | `@@unique([userId, badgeId])` |
| **`UserIslandProgress`** | Progres eksplorasi per pulau untuk Peta Nusantara | `@@unique([userId, islandId])` |

### Ringkasan Relasi (ERD)

```text
User (1) ────── (1) GameProfile (N) ────── (1) Character
 │
 ├── (1:N) QuestAttempt (1) ── (1:N) QuestAnswer ── (N:1) Question / AnswerOption
 ├── (1:N) UserQuestProgress (N:1) ── Quest (N:1) ── Island
 ├── (1:N) UserIslandProgress (N:1) ── Island
 ├── (1:N) DailyQuizAttempt (N:1) ── DailyQuiz (N:1) ── Quest
 ├── (1:N) UserMissionProgress (N:1) ── WeeklyMission
 └── (1:N) UserBadge (N:1) ── Badge
```

---

## Arsitektur Backend & Keamanan Gameplay

- **Prisma Client Server-Only**: `lib/prisma.ts` menginisialisasi `PrismaClient` dengan `@prisma/adapter-pg` + `pg.Pool` secara lazy dan menolak eksekusi di browser.
- **Evaluasi Jawaban di Server**: Endpoint `/api/quests/start` dan `/api/beranda` tidak pernah mengirimkan `isCorrect` ke browser sebelum pemain mengirim jawaban.
- **Anti-Reward Ganda & Transaksi Atomik**: Penyelesaian quest (`/api/quests/[attemptId]/submit`), Daily Quiz (`/api/daily-quiz/submit`), dan klaim misi mingguan (`/api/missions/[missionId]/claim`) menggunakan `prisma.$transaction` dengan kunci status/unique constraint agar XP, skor, progres pulau, misi, dan lencana selalu konsisten.
- **Validasi Input**: Seluruh payload API dan Server Actions divalidasi dengan Zod (`lib/validations/schemas.ts`).
- **Mode Jelajah Lokal (Guest Mode)**: Pengunjung tetap dapat langsung bermain di browser tanpa registrasi. Data guest tersimpan lokal, tidak pernah memanipulasi leaderboard PostgreSQL, dan saat guest mendaftar akun baru, progres awal yang valid dapat dimigrasikan secara aman oleh server.

---

## Struktur Folder Utama

```text
nusa-quest-next/
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
│       ├── migration_lock.toml
│       └── 20260101000000_init/migration.sql
├── prisma.config.ts
├── docker-compose.yml
├── actions/                  # Next.js Server Actions
├── app/
│   ├── (auth)/               # Login, Register, Character Select
│   ├── (game)/               # Beranda, Peta, Peringkat, Akun
│   ├── quest/[slug]/         # Arena Quest
│   └── api/                  # Route Handlers PostgreSQL
├── components/
├── features/
├── hooks/
├── lib/
│   ├── prisma.ts             # Prisma ORM 7 + @prisma/adapter-pg
│   ├── auth.ts               # scrypt + HMAC-SHA256 HttpOnly cookie
│   ├── timezone.ts           # Perhitungan tanggal & streak Asia/Jakarta
│   ├── gameRules.ts
│   └── validations/schemas.ts
├── services/                 # Server repositories (*.service.ts) & client adapters
├── types/
└── public/images/
```

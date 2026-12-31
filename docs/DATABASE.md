# Database

PostgreSQL 16, Prisma 7. Sumber kebenaran: `apps/api/prisma/schema.prisma`; perubahan lewat migrasi (`npx prisma migrate dev --name ...` di `apps/api`).
Semua tabel punya kunci UUID, `created_at`, dan `updated_at`. Menghapus orang tua atau anak menghapus semua baris turunannya; baris konten yang masih dipakai tidak bisa dihapus.

| Tabel | Isi |
|---|---|
| `parents` | Akun: email unik, kata sandi scrypt, versi token, versi dan waktu persetujuan |
| `children` | Profil: nama panggilan (boleh kosong), kelompok umur, avatar, total bintang dan koin. Tanpa tanggal lahir |
| `child_settings` | Bahasa, suara, musik, aksesori yang dipakai, waktu perubahan per isian |
| `parent_controls` | Batas menit per hari |
| `game_sessions` | Permainan yang dimainkan; unik per anak dan ID kejadian; `missed` berisi kata Inggris yang perlu diulang atau jenis soal Asah Otak yang masih sulit |
| `quest_progress` | Status misi dan benda yang sudah ditemukan |
| `child_progress` | Per dunia: bintang, misi selesai, terbuka atau belum |
| `child_rewards`, `child_achievements` | Stiker, hewan, aksesori, lencana milik anak |
| `child_game_levels` | Tingkat kesulitan per mini-game |
| `child_play_days` | Detik bermain per hari setempat |
| `sync_events` | ID kejadian yang sudah diterapkan, tanpa isinya |
| `avatars`, `game_worlds`, `world_levels`, `characters`, `quests`, `mini_games`, `rewards`, `achievements` | Konten, disalin dari `packages/content` oleh `src/seed.ts`; aman dijalankan ulang |
| `content_assets` | Semua gambar, model, dan suara; `is_temporary` menandai yang perlu aset final |

Tabel tambahan dari PRD: `child_game_levels` dan `child_play_days`. `birth_year` dari contoh PRD sengaja tidak dibuat karena kelompok umur sudah cukup.
Batas nilai (skor, menit, bintang) dijaga `CHECK` di migrasi pertama. Cadangan database diatur di tempat hosting; belum ada.

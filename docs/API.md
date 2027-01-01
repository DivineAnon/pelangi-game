# API

Alamat dasar `/api/v1`. Sukses: `{ "data": ... }`. Gagal: `{ "error": { "code", "message", "details"? } }`; `code` tetap dan dipakai aplikasi.
Isian yang tidak dikenal ditolak (400). Batas: 300 permintaan per menit per alamat IP, 10 untuk login, daftar, ganti kata sandi, dan hapus akun. Per anak dalam 24 jam: 20.000 kejadian dan 200 sesi yang belum selesai; lebih dari itu dijawab 429, dan perangkat mengirim sisanya nanti.

## Token

| Token | Umur | Disimpan | Boleh |
|---|---|---|---|
| `token` (orang tua) | 30 menit | Hanya di memori, hilang saat area orang tua ditutup | Semua milik akun |
| `deviceToken` | 1 tahun, atau sampai keluar | Di perangkat | Hanya `POST /children/:id/sync` dan `POST /parent/logout` |

Dikirim sebagai `Authorization: Bearer ...`. Ganti kata sandi mematikan semua token lama; `POST /parent/logout` mematikan token dari satu login saja. ID anak dari klien tidak pernah dipercaya:
setiap rute mencocokkannya dengan orang tua dari token, dan anak milik orang lain dijawab 404, sama seperti anak yang tidak ada.

## Rute

| Metode | Rute | Akses | Guna |
|---|---|---|---|
| POST | `/parent/register` | umum | `email, password (≥10), consent: true, consentVersion, displayName?`. `consentVersion` harus versi kebijakan yang berlaku; selain itu 409 `policy_changed` |
| POST | `/parent/login` | umum | `email, password` |
| POST | `/parent/logout` | orang tua atau perangkat | Keluar dari perangkat ini saja |
| GET, PATCH | `/parent/me` | orang tua | Lihat akun, ubah `displayName` |
| DELETE | `/parent/me` | orang tua + `password` | Hapus akun dan seluruh data anak |
| POST | `/parent/password` | orang tua | `password, newPassword` |
| GET | `/parent/export` | orang tua | Semua data keluarga |
| GET | `/parent/reports/:childId?days=30` | orang tua | Laporan kegiatan, tanpa nilai |
| GET, PUT | `/parent/controls/:childId` | orang tua | `dailyMinutes` 5–600 atau null |
| GET, POST | `/children` | orang tua | Daftar; buat (`id?, nickname?, ageGroup, avatarId, lang`), maksimal 10 |
| GET, PATCH, DELETE | `/children/:id` | orang tua | Satu profil |
| POST | `/children/:id/sync` | orang tua atau perangkat | `events` (maks. 500) → profil lengkap terbaru |
| POST | `/game-sessions` | orang tua | `childId, game, quest?` |
| PATCH | `/game-sessions/:id` | orang tua | `seconds, score, rounds` |
| POST | `/game-sessions/:id/complete` | orang tua | sama; memberi hadiah satu kali |
| GET | `/progress/:childId`, `/rewards/:childId`, `/achievements/:childId` | orang tua | Progres, hadiah, lencana |
| GET | `/worlds`, `/worlds/:code`, `/quests`, `/mini-games`, `/avatars`, `/achievements`, `/health` | umum | Konten |

Konten diubah lewat rilis (`packages/content`, lalu `npm run db`), bukan lewat API, jadi tidak ada akun admin yang bisa dibobol.

## Sinkronisasi

Progres adalah daftar kejadian kecil (`GameEvent` di `packages/game-core/src/types.ts`), masing-masing dengan UUID. Perangkat menerapkannya
langsung dan menyimpannya di `outbox`; server menerapkan aturan yang sama (`applyEvent`) dalam satu transaksi dengan baris anak dikunci.

- Kejadian yang sudah pernah diterima diabaikan, jadi pengiriman ulang selalu aman.
- Dua perangkat luring: permainan, bintang, dan waktu dijumlahkan; misi yang sama hanya memberi hadiah sekali; pengaturan terbaru menang per isian.
- Hadiah dihitung server. Perangkat tidak bisa mengirim jumlah bintang atau koin.
- Kejadian rusak dihitung di `ignored`, tidak menghentikan kejadian lain.

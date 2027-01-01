# Arsitektur dan status

## Struktur

| Folder | Isi | Aturan |
|---|---|---|
| `packages/game-core` | Aturan main: misi, hadiah, tingkat kesulitan, gerak, bentuk data | Fungsi murni, tanpa browser, semua dites |
| `packages/content` | Dunia, karakter, misi, teks Indonesia/Inggris | Hanya data |
| `apps/web/game/adventure-3d` | Dunia 3D (React Three Fiber) | Menggambar `WorldDef` apa pun |
| `apps/web/game/mini-games-2d` | Empat belas mini-game (Phaser 3), dimuat saat dibuka | Satu berkas per game, didaftarkan di `registry.ts` |
| `apps/web/features` | Layar aplikasi; `parent/` untuk orang tua | |
| `apps/web/services` | Penyimpanan (IndexedDB), suara, API, sinkronisasi | |
| `apps/web/scripts` | Service worker dan pembuatnya | Jalan otomatis setelah `next build` |
| `apps/web/android`, `apps/web/ios` | Proyek Capacitor | Isinya dari `npm run native` |
| `apps/api` | API NestJS + Prisma | Lihat [API](API.md) dan [database](DATABASE.md) |
| `e2e` | Tes bermain penuh | |

Alur data: layar memanggil `dispatch(kejadian)`; `applyEvent` di game-core menghasilkan profil baru yang langsung disimpan ke IndexedDB.
Untuk anak yang punya akun, kejadian yang sama dikirim ke server saat ada internet. Data tersimpan yang rusak tidak ditimpa, tetapi disalin ke `pelangi:save:unreadable`.

## Menambah konten

- **Misi:** tambah `QuestDef` di `packages/content/src/worlds.ts`. Tes otomatis memastikan semua objek bisa dijangkau dan semua misi bisa selesai.
- **Dunia:** tambah `WorldDef` dan posisinya di `MapScreen.tsx`. Objek baru perlu bentuk 3D di `Props.tsx`.
- **Benda:** tambah nama di `things.ts` dan gambarnya di `apps/web/game/art.ts`.
- **Mini-game:** turunkan `GameScene`, daftarkan di `registry.ts` dan `games.ts`.
- Setelah itu jalankan `npm run db` supaya server mengenal konten baru.

## Keputusan yang berbeda dari PRD atau perlu diketahui

- **Phaser 3.90**, sesuai PRD, walau versi 4 sudah terbit. **Prisma 7.10**, karena client dan adapter untuk versi 8 belum terbit.
- **Next.js static export.** Satu hasil build untuk web, PWA, dan Capacitor. Semua API ada di NestJS.
- **Bintang diberikan karena menyelesaikan permainan, bukan per jawaban benar.** Percobaan pertama hanya dicatat untuk tingkat kesulitan.
- **Laporan berisi seberapa sering anak mencoba**, dengan kata "Mulai mencoba", "Aktif", "Berkembang". Skor tidak ditampilkan.
- **Mode tamu tidak meminta nama.** Progres tamu dipindah ke akun hanya bila orang tua menekan "Simpan ke akun".
- **Gerbang orang tua adalah soal perkalian**, untuk mencegah anak masuk tanpa sengaja. Yang melindungi akun adalah kata sandi.
- **Asah Otak bergaya tes IQ, tetapi tanpa angka IQ.** PRD melarang label untuk anak, dan angka tanpa uji baku akan menyesatkan orang tua. Asah Otak, Bahasa, Matematika, dan Belajar Inggris hanya ada di menu Permainan, bukan di misi, dan tidak menjadi syarat lencana "semua permainan".
- **Asah Otak berisi enam soal, satu per jenis:** pola, angka, hubungan kata, logika, ingatan, ruang (`game-core/src/brain.ts`). Jenis yang tidak benar pada percobaan pertama disimpan di `missed` pada sesi. Anak hanya melihat bintang dan pujian; orang tua melihat "Kuat", "Cukup baik", atau "Perlu latihan" per jenis dari 10 permainan terakhir, setelah minimal 3 permainan. Tidak ada nilai gabungan.
- **Soal ketiganya dibuat di `packages/game-core/src/questions.ts`** (jenis soal per kelompok umur dan tingkat); kata, pasangan, dan suku kata ada di `packages/content/src/questions.ts`. `Quiz.ts` hanya menampilkannya.
- **Belajar Inggris mengajar dulu, baru menguji:** tiga kartu belajar, lalu lima soal tentang kartu itu saja (`game-core/src/english.ts`). Yang salah disimpan di sesi (`missed`) dan kembali di permainan berikutnya, paling banyak dua sekaligus. ID kata dan aturan di `content/src/english.ts` jangan diganti. Isinya perlu dibaca guru bahasa Inggris.
- **Enam kelompok umur: 3–4, 4–5, 5–6, 7–9, 10–12, 13–15** (`AGES` di `types.ts`). Mulai umur 7 aturannya terpisah (`isOlder`): soal di `questions-older.ts`, teks soal dan fakta hewan di `packages/content/src/older.ts`. Isi teks itu perlu dibaca guru sebelum dipakai luas.
- **Tokoh Kota Ceria mengenalkan sedikit bahasa Inggris** lewat `english` pada baris percakapan: ditulis di bawah kalimat Indonesia dan dibaca suara Inggris. Dunia baru ditaruh di akhir urutan supaya progres anak yang sudah ada tidak berubah.
- **Batas waktu layar** tidak memotong mini-game yang sedang dimainkan, dan tidak ada hitung mundur untuk anak.
- **Cadangan cloud Android dimatikan** supaya data anak tidak ikut tersalin ke akun Google.

## Aset sementara

| Sekarang | Pengganti untuk rilis |
|---|---|
| Karakter dan bangunan dari bentuk dasar di kode | Model GLB dengan rig, bila diinginkan |
| Suara karakter dari mesin suara perangkat; diam bila tidak ada suara Indonesia | Rekaman pengisi suara Bahasa Indonesia dan Inggris |
| Musik dan efek dibuat Web Audio | Boleh dipertahankan (lagu asli, bebas lisensi) atau diganti rekaman |

## Status terhadap target MVP

| Kriteria | Target | Sekarang |
|---|---|---|
| Dunia | 6 | 8, terbuka bertahap setelah dua misi di dunia sebelumnya |
| Mini-game | 10 | 14, semua dimainkan sampai selesai oleh tes di tiga ukuran layar |
| Karakter utama / NPC / misi | 5 / 12 / 30 | 5 / 16 / 40 |
| Hadiah | lengkap | Bintang, koin, 40 stiker, hewan, 6 aksesori, 14 lencana |
| Akun, dasbor, parental gate, hapus data | ada | Ada |
| Backend, database, sinkronisasi | ada | Ada, berjalan lokal; belum dipasang di hosting |
| PWA dan luring | ada | Ada; dites di Chrome |
| Android dan iOS | siap uji | Proyek dibuat dan tersinkron, **belum pernah dikompilasi** (tidak ada Android SDK dan Xcode di mesin ini) |

## Batas yang diketahui

- Lupa kata sandi belum bisa dipulihkan: butuh penyedia email. Email saat daftar juga belum diverifikasi.
- Token perangkat dicabut lewat ganti kata sandi, bukan per perangkat.
- Pembatas percobaan login dihitung di memori satu server.
- Dua tab game yang terbuka bersamaan di satu browser bisa saling menimpa progres yang belum terkirim.
- `npm audit` melaporkan `mysql2` dan `effect` di dalam alat baris perintah Prisma. Keduanya tidak dipakai API saat berjalan; perbarui saat Prisma client 8 terbit.
- Penyimpanan aset S3/CDN belum dipakai karena semua aset (3,3 MB) ikut di dalam aplikasi.

## Sebelum rilis

1. Kompilasi dan uji di HP Android serta iPhone/iPad asli; uji Safari dan Firefox; dengarkan suaranya.
2. Rekaman pengisi suara. Nama dan kontak pengelola di kebijakan privasi diisi saat membangun web lewat `NEXT_PUBLIC_PRIVACY_NAME` dan `NEXT_PUBLIC_PRIVACY_CONTACT` (simpan di `apps/web/.env.production.local`, jangan di-commit). Tanpa keduanya, bagian itu tidak tampil.
3. Hosting API dan database dengan https, cadangan terjadwal, serta header keamanan di hosting web. Untuk tunnel header itu sudah dipasang di `scripts/tunnel.vite.mjs`; hosting lain perlu yang sama.
4. Penyedia email untuk pemulihan kata sandi.
5. Tinjauan hukum privasi (UU PDP, aturan aplikasi anak di Play Store dan App Store) dan uji keamanan oleh pihak lain.
6. Uji bermain dengan anak yang didampingi orang dewasa.

# Petualangan Pelangi

Game petualangan edukatif gratis untuk anak 3–15 tahun. Tanpa iklan, tanpa pembelian, tanpa pelacakan.

## Menjalankan

Bermain tanpa akun hanya butuh dua perintah pertama. Akun orang tua butuh Docker (Postgres di port 5433) dan API.

```bash
npm install
npm run dev          # game: http://localhost:3100
cp apps/api/.env.example apps/api/.env   # lalu isi JWT_SECRET dengan hasil: openssl rand -hex 32
npm run db           # nyalakan Postgres, jalankan migrasi, isi konten game
npm run dev:api      # API: http://localhost:4000/api/v1
```

Butuh Node 22.18 atau lebih baru.

## Memeriksa

```bash
npm test             # aturan game, konten, gambar, penyimpanan
npm run test:api     # API di Postgres sungguhan (database pelangi_test)
npm run typecheck
npm run e2e          # bermain sampai tamat di tiga ukuran layar, akun, dan mode luring (butuh Google Chrome dan npm run db)
```

Matikan `npm run dev` sebelum `npm run e2e`. Tes menyalakan game dan API sendiri (port 4010) di database `pelangi_test`, jadi akun di port 4000 tidak tersentuh.
`npm run e2e` membangun ulang `apps/web/out` dengan alamat server uji. Jalankan `npm run build` lagi sebelum merilis.

## Membuka lewat internet (uji coba)

```bash
npm run tunnel       # https://pelangi.andrianus.web.id, selama perintah ini berjalan
```

Butuh API yang menyala (`npm run dev:api`) dan `cloudflared tunnel login` satu kali. Perintah ini membangun ulang game, jadi jalankan lagi
setelah ada perubahan. Data tersimpan di database komputer ini, dan setiap pengunjung (alamat IP) punya batas sendiri: 10 percobaan login per menit.

Supaya menyala sendiri saat login ke Mac, tanpa terminal:

```bash
scripts/service.sh install   # atau status, stop
```

Skrip ini menyalin hasil build ke `~/Services/pelangi`, menyalakan OrbStack dan database, lalu menjaga API, web, dan terowongan lewat launchd.
Jalankan lagi setiap kali `apps/web/out-public` atau `apps/api/dist` diperbarui dan migrasi sudah dipasang. Log ada di `~/Library/Logs/pelangi`.
Selama layanan ini menyala, port 4000 dan 3200 terpakai: jalankan `scripts/service.sh stop` sebelum `npm run dev:api` atau `npm run tunnel`. Mac yang tidur tetap memutus situs.

## Merilis

```bash
NEXT_PUBLIC_API_URL=https://api.contoh.id NEXT_PUBLIC_PRIVACY_CONTACT="Hubungi: ..." npm run build   # web dan PWA: apps/web/out
NEXT_PUBLIC_API_URL=https://api.contoh.id npm run native   # build yang sama masuk ke proyek Android dan iOS
```

Tanpa `NEXT_PUBLIC_API_URL`, game tetap lengkap tetapi menu akun dinonaktifkan. PWA wajib disajikan lewat https; kirim `sw.js`
dan `index.html` dengan `Cache-Control: no-cache`, sisanya boleh disimpan lama.

Android dibuka dengan `npx cap open android` (perlu Android Studio), iOS dengan `npx cap open ios` (perlu Xcode), dari `apps/web`.

Kontrol: tombol panah/WASD, ketuk tempat tujuan, atau joystick (layar sentuh). Enter/Spasi untuk menyapa.

Dokumen: [arsitektur dan status](docs/ARCHITECTURE.md), [API](docs/API.md), [database](docs/DATABASE.md).

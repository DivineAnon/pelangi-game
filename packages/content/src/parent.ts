import type { Activity, Skill, Strength, Text } from '@pelangi/game-core';

const t = (id: string, en: string): Text => ({ id, en });

/** Texts for grown-ups. Nothing here is read aloud. */
export const pui = {
  gateTitle: t('Khusus orang tua', 'For parents'),
  gateAsk: t('Jawab dulu untuk masuk', 'Answer to continue'),
  gateWrong: t('Belum tepat. Coba soal ini.', 'Not quite. Try this one.'),
  erase: t('Hapus angka', 'Erase digit'),
  toGame: t('Kembali ke permainan', 'Back to the game'),
  report: t('Laporan', 'Report'), child: t('Profil anak', 'Child profile'), account: t('Akun', 'Account'), privacy: t('Privasi & data', 'Privacy & data'),
  noChild: t('Belum ada profil anak di perangkat ini.', 'There is no child profile on this device yet.'),
  addChild: t('Tambah anak', 'Add child'), child1: t('Anak', 'Child'),
  today: t('Hari ini', 'Today'), minutes: t('menit', 'minutes'), min: t('mnt', 'min'),
  gamesToday: t('permainan selesai', 'games finished'), questsAll: t('misi selesai sejak awal', 'quests done so far'),
  timePlayed: t('Waktu bermain, 7 hari terakhir', 'Time played, last 7 days'),
  learning: t('Yang sudah dijelajahi', 'What they explored'),
  learningNote: t('Menunjukkan seberapa sering anak mencoba, bukan seberapa pintar.', 'Shows how often your child tried things, not how clever they are.'),
  times: t('kali', 'times'),
  thinking: t('Kekuatan di Asah Otak', 'Strengths in Brain Teasers'),
  thinkingNote: t('Dari 10 permainan Asah Otak terakhir. Soalnya mengikuti umur dan kemampuan anak. Ini bukan tes IQ dan tidak membandingkan dengan anak lain.', 'From the last 10 plays of Brain Teasers. The questions follow your child\'s age and level. This is not an IQ test and does not compare with other children.'),
  history: t('Kegiatan terakhir', 'Latest activities'), historyEmpty: t('Permainan yang selesai akan muncul di sini.', 'Finished games will show up here.'),
  nickname: t('Nama panggilan (boleh dikosongkan)', 'Nickname (optional)'),
  age: t('Kelompok umur', 'Age group'), character: t('Karakter', 'Character'), language: t('Bahasa', 'Language'), sound: t('Suara', 'Sound'), music: t('Musik', 'Music'),
  on: t('Nyala', 'On'), off: t('Mati', 'Off'),
  limit: t('Batas waktu layar per hari', 'Daily screen time'), noLimit: t('Tanpa batas', 'No limit'),
  limitNote: t('Saat waktunya habis, permainan yang sedang dimainkan boleh diselesaikan dulu.', 'When time is up, the mini-game in progress may still be finished.'),
  save: t('Simpan', 'Save'), saved: t('Tersimpan', 'Saved'), cancel: t('Batal', 'Cancel'),
  deleteChild: t('Hapus profil anak', 'Delete child profile'),
  deleteChildAsk: t('Semua bintang, stiker, dan riwayat bermain profil ini akan dihapus selamanya. Tidak bisa dibatalkan.', 'All stars, stickers and play history of this profile will be deleted forever. This cannot be undone.'),
  deleteYes: t('Hapus selamanya', 'Delete forever'),
  accountWhy: t('Dengan akun, progres anak tersimpan aman dan bisa dilanjutkan di perangkat lain. Bermain tanpa akun tetap bisa.', 'With an account, progress is kept safe and continues on other devices. Playing without an account still works.'),
  noServer: t('Versi ini belum terhubung ke layanan akun. Semua progres tersimpan di perangkat ini.', 'This version is not connected to the account service. All progress stays on this device.'),
  login: t('Masuk', 'Sign in'), register: t('Buat akun', 'Create account'),
  email: t('Email', 'Email'), password: t('Kata sandi', 'Password'), passwordNew: t('Kata sandi baru', 'New password'), passwordRule: t('Minimal 10 karakter', 'At least 10 characters'),
  consent: t('Saya orang tua atau wali, sudah membaca kebijakan privasi, dan setuju data bermain anak saya disimpan di akun ini.', "I am the parent or guardian, have read the privacy policy, and agree that my child's play data is kept in this account."),
  readPolicy: t('Baca kebijakan privasi', 'Read the privacy policy'),
  signedIn: t('Masuk sebagai', 'Signed in as'), signInAgain: t('Masukkan kata sandi untuk mengelola akun ini.', 'Enter your password to manage this account.'),
  synced: t('Semua progres sudah tersimpan di akun.', 'All progress is saved to the account.'),
  waiting: t('Ada progres yang belum terkirim. Akan dikirim saat terhubung ke internet.', 'Some progress is not sent yet. It will be sent once you are online.'),
  syncStopped: t('Sinkronisasi berhenti. Masuk lagi untuk melanjutkan.', 'Syncing has stopped. Sign in again to continue.'),
  syncNow: t('Kirim sekarang', 'Send now'),
  onlyHere: t('Hanya tersimpan di perangkat ini:', 'Only kept on this device:'), moveUp: t('Simpan ke akun', 'Save to account'),
  changePassword: t('Ganti kata sandi', 'Change password'), changePasswordNote: t('Perangkat lain harus masuk lagi setelah ini.', 'Other devices must sign in again after this.'),
  export: t('Unduh semua data', 'Download all data'),
  operator: t('Pengelola dan kontak', 'Operator and contact'), runBy: t('Petualangan Pelangi dikelola oleh', 'Petualangan Pelangi is run by'),
  contactUs: t('Untuk pertanyaan atau permintaan tentang data anak, hubungi', "For questions or requests about your child's data, contact"),
  logout: t('Keluar dari perangkat ini', 'Sign out of this device'),
  logoutAsk: t('Profil anak dari akun ini akan hilang dari perangkat, tetapi tetap ada di akun.', 'Child profiles of this account leave this device but stay in the account.'),
  logoutUnsent: t('Perhatian: ada progres yang belum terkirim dan akan hilang jika keluar sekarang.', 'Careful: some progress is not sent yet and will be lost if you sign out now.'),
  deleteAccount: t('Hapus akun', 'Delete account'),
  deleteAccountAsk: t('Akun, semua profil anak di dalamnya, dan seluruh riwayatnya akan dihapus selamanya dari server dan perangkat ini.', 'The account, all child profiles in it and their history will be deleted forever from the server and this device.'),
  moreTime: t('Tambah 15 menit', 'Add 15 minutes'),
} satisfies Record<string, Text>;

export const activityNames: Record<Activity, Text> = {
  new: t('Belum dicoba', 'Not tried yet'), started: t('Mulai mencoba', 'Getting started'), active: t('Aktif', 'Active'), growing: t('Berkembang', 'Growing'),
};

export const skillNames: Record<Skill, Text> = {
  pattern: t('Pola gambar', 'Picture patterns'), numbers: t('Angka dan jumlah', 'Numbers and amounts'), words: t('Hubungan kata dan benda', 'How words and things relate'),
  logic: t('Logika', 'Logic'), memory: t('Ingatan', 'Memory'), space: t('Bentuk dan ruang', 'Shapes and space'),
};
export const strengthNames: Record<Strength, Text> = {
  few: t('Main 3 kali dulu', 'Play 3 times first'), practice: t('Perlu latihan', 'Needs practice'), steady: t('Cukup baik', 'Doing well'), strong: t('Kuat', 'Strong'),
};

export const apiErrors: Record<string, Text> = {
  offline: t('Tidak bisa terhubung. Periksa internet, lalu coba lagi.', 'No connection. Check your internet and try again.'),
  wrong_login: t('Email atau kata sandi salah.', 'Wrong email or password.'),
  wrong_password: t('Kata sandi salah.', 'Wrong password.'),
  email_taken: t('Email ini sudah punya akun. Pilih Masuk.', 'This email already has an account. Choose Sign in.'),
  policy_changed: t('Kebijakan privasi sudah diperbarui. Tutup permainan, buka lagi, lalu baca kebijakan yang baru.', 'The privacy policy has been updated. Close the game, open it again, and read the new policy.'),
  invalid_request: t('Periksa lagi isian di atas.', 'Please check the fields above.'),
  too_many_requests: t('Terlalu banyak percobaan. Tunggu satu menit, lalu coba lagi.', 'Too many attempts. Wait a minute and try again.'),
  too_many_children: t('Satu akun bisa menyimpan 10 profil anak. Hapus satu profil untuk menambah yang baru.', 'One account can keep 10 child profiles. Delete one to add another.'),
  unauthorized: t('Sesi berakhir. Masukkan kata sandi lagi.', 'Your session ended. Enter your password again.'),
  server_error: t('Layanan sedang bermasalah. Coba lagi beberapa saat lagi.', 'The service has a problem. Try again in a while.'),
};

/** Stored with the parent's consent. Change it whenever the policy below changes. */
export const POLICY_VERSION = '2027-01-01.2';
export const policy: { title: Text; text: Text }[] = [
  { title: t('Yang kami simpan', 'What we keep'), text: t(
    'Kelompok umur, karakter, nama panggilan bila Anda mengisinya, pengaturan, dan kegiatan bermain: permainan yang selesai, kata bahasa Inggris yang perlu diulang, jenis soal Asah Otak yang masih sulit, misi, hadiah, dan lama bermain per hari. Kami tidak meminta nama lengkap, tanggal lahir, foto, atau lokasi anak.',
    "Age group, character, a nickname if you enter one, settings, and play activity: finished games, English words to practise again, kinds of brain teasers that are still hard, quests, rewards and time played per day. We never ask for your child's full name, birthday, photos or location.") },
  { title: t('Di mana disimpan', 'Where it is kept'), text: t(
    'Tanpa akun, semuanya hanya ada di perangkat ini. Dengan akun, data yang sama disimpan juga di server kami bersama email Anda dan kata sandi yang sudah diacak. Server kami adalah komputer milik pengelola. Data dari dan ke server lewat jaringan Cloudflare, yang juga memproses alamat internet Anda. Kami memakai alamat itu sebentar untuk membatasi percobaan login dan tidak menyimpannya di database.',
    'Without an account, everything stays on this device. With an account, the same data is also kept on our server with your email and a scrambled form of your password. Our server is a computer owned by the operator. Data travels to and from it through the Cloudflare network, which also processes your internet address. We use that address briefly to limit login attempts and do not keep it in the database.') },
  { title: t('Untuk apa', 'What it is for'), text: t(
    'Menyimpan progres, menyesuaikan tingkat permainan, dan membuat laporan untuk Anda. Tidak ada iklan, pelacak pihak ketiga, obrolan, pembelian, atau papan peringkat. Data tidak dijual, dan tidak dibagikan selain kepada Cloudflare untuk menghubungkan perangkat Anda ke server.',
    'To save progress, adjust the level of the games, and make reports for you. There are no ads, third-party trackers, chat, purchases or leaderboards. Data is not sold, and is shared with no one except Cloudflare, to connect your device to the server.') },
  { title: t('Suara', 'Voice'), text: t(
    'Kalimat dibacakan oleh mesin suara bawaan perangkat atau browser Anda. Beberapa browser memakai suara online milik pembuatnya untuk membacakan teks permainan. Permainan tidak pernah merekam suara.',
    "Lines are read by the speech engine of your device or browser. Some browsers use their maker's online voices to read the game's text. The game never records sound.") },
  { title: t('Hak Anda', 'Your rights'), text: t(
    'Anda bisa melihat, mengubah, mengunduh, dan menghapus data kapan saja dari area orang tua. Menghapus profil atau akun langsung menghapus datanya dari server. Data yang dihapus masih ada di salinan cadangan sampai cadangan itu dihapus, sekitar 30 hari kemudian.',
    'You can view, change, download and delete the data at any time in the parent area. Deleting a profile or account removes its data from the server at once. Deleted data stays in backup copies until those are deleted, about 30 days later.') },
];

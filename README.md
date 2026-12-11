# Untuk Nabila

Website kejutan ulang tahun satu halaman untuk Nabila Syahzani Putri. Dibuat mengikuti PRD 8 bagian.

## Mulai

```bash
npm install
npm run generate:media
npm run dev
```

Buka alamat yang ditampilkan Vite (biasanya `http://localhost:5173`).

## Ganti isi

Semua teks, tanggal, kuis, kartu, kado, surat, kupon, dan jalur media ada di:

```text
src/content/content.json
```

- `meta.secretCode`: tanggal jadian (kode gerbang).
- `meta.birthdayISO` dan `meta.birthdayTime`: hitung mundur pembuka. Jika diisi waktu yang sudah lewat, pembuka langsung aktif.
- `meta.birthDateISO`: tanggal lahir untuk menghitung usia.
- `meta.letter.text`: surat, pisahkan paragraf dengan baris kosong (`\n\n`).
- `meta.timeline`, `meta.gifts`, `meta.reasons`, `meta.quiz`: konten tiap bagian.

Ganti foto contoh di `public/media/` (WebP/JPG/PNG, maksimal sekitar 150 KB per foto) lalu ubah jalur di `content.json`. Ganti `voice-note.wav.txt`, `bgm.wav.txt`, dan efek suara `*.wav.txt` dengan MP3/AAC buatan sendiri atau rekaman/lisensi sendiri; kalau ekstensi baru bukan `.wav.txt`, perbarui jalur di `content.json`, `src/lib/sound.ts`, header hosting, dan format Howler jika perlu. Nama berkas hanya contoh; yang penting jalurnya cocok.

## Build dan rilis

```bash
npm run build
```

Hasil ada di `dist/`. Unggah ke Cloudflare Pages, Netlify, atau Vercel. Proyek sudah punya:

- `public/robots.txt`, `public/_headers`, dan meta `noindex` untuk F-03.
- `public/_redirects` untuk Netlify dan `vercel.json` untuk Vercel.
- Semua data tersimpan hanya di `localStorage` perangkat.

Sebelum mengirim tautan:

1. Ubah konten contoh dan `meta.secretCode`, termasuk petunjuk lucu di `content.json`.
2. Uji jalur lengkap di satu Android dan satu iPhone, termasuk mikrofon, goyangan, dan mode `prefers-reduced-motion`.
3. Pilih jalur berkas statis dengan kode acak minimal 12 karakter (misalnya `/n-x7k2p9qa4m3z/`) sesuai layanan hosting.
4. Kompresi foto dan siapkan video cadangan, seperti direncanakan di PRD.

## Catatan teknis

- Lagu dan efek audio contoh dibangkitkan oleh `scripts/generate-audio.mjs` (nada lembut, bukan lagu berhak cipta). Ganti dengan rekaman/lisensi sendiri.
- Foto contoh adalah SVG placeholder. Ganti dengan foto asli sebelum rilis.
- Fitur opsional (video, balas chat) tidak menggunakan layanan luar kecuali saat pengguna menekan tautan bagikan WhatsApp.
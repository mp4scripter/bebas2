# Kado digital

Next.js (App Router) + TypeScript + Tailwind v4 + Motion + Supabase.
Bahasa antarmuka: Indonesia.

## Jalankan

1. Buat project di Supabase, lalu jalankan isi `supabase/schema.sql` di **SQL Editor** (sekali saja).
   Ini membuat tabel `gifts`, fungsi `get_gift`, dan bucket foto `gift-assets`.
2. Salin `.env.example` jadi `.env.local`, isi URL dan anon key project Supabase kamu.
3. `npm install` lalu `npm run dev` → buka http://localhost:3000

## Alur

- `/` — editor: PAP-nya → Hal kecil yang kamu notice → Kartu pujian → Surat penutup.
  Kolom kanan = pratinjau gambar diam; "Lihat tampilan isi" memainkan satu bagian,
  "Mainkan kado penuh" memainkan semuanya. TERBITKAN → foto diunggah, kado disimpan, dapat link.
- `/gift/[id]` — halaman penerima (tanpa login).

## Struktur

- `src/components/editor/*` — form, crop foto 4:5, pratinjau, dialog link.
- `src/components/gift/*` — `GiftPlayer` dan tiap stage (galeri/scan, titik glow, kartu pujian, surat).
  Prop `still` dipakai untuk pratinjau gambar diam di editor.
- `src/lib/defaults.ts` — teks bawaan (kolom kosong = pakai bawaan) dan `resolveGift`.
- `supabase/schema.sql` — tabel, RLS, bucket. Tabel hanya bisa di-insert; kado dibaca lewat `get_gift(id)`,
  jadi isi tabel tidak bisa di-list lewat API.

## Catatan

- Nomor WhatsApp (kalau dinyalakan) ikut tersimpan di data kado, jadi terlihat oleh penerima.
- Tanpa akun, siapa pun bisa membuat kado. Kalau nanti ada penyalahgunaan, tambahkan rate limit di sisi server.

## Fitur tambahan (opsional)
Pembuka, Kenangan, Kupon janji, Pesan rahasia, dan Lagu. Kolom kosong = dilewati.
Project Supabase yang sudah berjalan: jalankan `supabase/upgrade.sql` sekali di SQL Editor.

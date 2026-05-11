# ExpenseAI

ExpenseAI adalah aplikasi manajemen keuangan pribadi cerdas yang menggabungkan kemudahan pelacakan pengeluaran dengan kecerdasan buatan (AI). Aplikasi ini memungkinkan pengguna untuk mencatat transaksi secara otomatis melalui pemindaian struk berbasis AI, menganalisis pola pengeluaran, dan berinteraksi dengan asisten keuangan pribadi.

## Fitur Utama

1. Dashboard Interaktif: Visualisasi data pengeluaran dan pemasukan melalui grafik area dan breakdown kategori yang responsif.
2. AI Receipt Scanner: Unggah foto struk belanja Anda, dan AI akan secara otomatis mengekstrak nama merchant, kategori, item barang, serta total harga.
3. Manajemen Transaksi: Pencatatan manual pengeluaran dan pemasukan dengan detail lengkap.
4. Riwayat Transaksi: Daftar transaksi yang dapat difilter berdasarkan bulan atau kategori, serta diurutkan berdasarkan nominal (termahal/termurah).
5. Ekspor Data: Fitur untuk mengunduh laporan keuangan dalam format CSV yang kompatibel dengan Excel.
6. AI Financial Assistant: Chatbot cerdas yang dapat menjawab pertanyaan seputar kondisi keuangan Anda dan memberikan saran penghematan.
7. Konfigurasi BYOK (Bring Your Own Key): Pengguna dapat menggunakan API Key Gemini pribadi untuk memastikan performa AI yang optimal dan tanpa antrean.
8. Manajemen Profil: Fitur untuk memperbarui informasi akun seperti nama, email, dan kata sandi secara mandiri.

## Teknologi yang Digunakan

- Framework: Next.js 15 (App Router)
- Bahasa: TypeScript
- Styling: Tailwind CSS & Shadcn UI
- Database & Auth: Supabase
- AI Engine: Google Gemini API (2.0 Flash)
- State Management: Zustand
- Animasi: Framer Motion
- Grafik: Recharts

## Prasyarat

Sebelum memulai, pastikan Anda telah memiliki:
- Node.js versi 18 atau yang terbaru.
- Akun Supabase untuk database dan autentikasi.
- Google Gemini API Key (dapat diperoleh secara gratis di Google AI Studio).

## Instalasi

1. Clone repositori ini:
   git clone https://github.com/IbnnuuS/ExpenseAI.git

2. Masuk ke direktori proyek:
   cd ExpenseAI/web

3. Instal dependensi:
   npm install

4. Buat file .env.local di direktori root dan tambahkan konfigurasi berikut:
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

5. Jalankan aplikasi dalam mode pengembangan:
   npm run dev

## Konfigurasi Database (Supabase)

Pastikan tabel `expenses` di Supabase Anda memiliki kolom berikut untuk mendukung fitur penuh:
- id (uuid)
- user_id (uuid)
- amount (numeric)
- category (text)
- store_name (text)
- notes (text)
- items (jsonb)
- image_url (text)
- date (timestamp)

## Lisensi

Proyek ini dibuat untuk tujuan pembelajaran dan portofolio. Seluruh kode tersedia untuk digunakan dan dimodifikasi sesuai kebutuhan.

---
Dibuat dengan dedikasi oleh [IbnnuuS](https://github.com/IbnnuuS).

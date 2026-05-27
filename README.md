# 🧠 UraiNote

> Ubah pikiran berantakanmu jadi jadwal yang terstruktur — dalam satu klik.

UraiNote adalah aplikasi produktivitas AI lokal yang memungkinkan Anda melakukan "brain dump" — tulis semua pikiran, rencana, dan tugas acak — lalu AI bertenaga Google Gemini akan otomatis mengurainya menjadi rancangan draf jadwal terstruktur dengan rincian waktu mulai, estimasi realistis, serta pembagian jeda istirahat yang proporsional.

---

## ✨ Fitur Utama

- **🤖 Brain Dump → Jadwal Otomatis** — Tulis bebas, biarkan AI yang memikirkan pembagian tugasnya.
- **⚡ Cascade Scheduling** — Ubah satu durasi tugas, jam mulai pada seluruh tugas di bawahnya akan bergeser otomatis secara berantai.
- **✅ Task Checklist** — Centang kegiatan selesai, visualisasikan kemajuan harian secara langsung dengan efek strikethrough yang mulus.
- **📊 Analytics Dashboard** — Lengkap dengan *Daily Progress Ring* serta *Monthly Heatmap Calendar Grid* berdasar tingkat pencapaian tugas.
- **📂 Riwayat & Pencarian** — Cari, kelompokkan, dan duplikat tugas bersejarah sebagai template instan.
- **🏠 Fully Self-Hosted** — Berjalan mandiri langsung di komputer atau PC Anda secara privat.

---

## ⚡ Quick Start

1. Clone repositori:
   ```bash
   git clone https://github.com/mufqih31/urainote.git
   cd urainote
   ```

2. Instal dependensi:
   ```bash
   npm install
   ```

3. Salin berkas konfigurasi environment:
   ```bash
   cp .env.example .env.local
   ```

4. Jalankan server lokal:
   ```bash
   npm run dev
   ```

5. Buka `http://localhost:3000` di peramban Anda untuk memulai **Setup Wizard**.

---

## 🛠️ Jaringan Teknologis (Tech Stack)

- **Frontend**: React (Vite, TypeScript, Tailwind CSS)
- **Backend Proxy**: Express Server
- **AI Brain**: Google Gemini 3.5-Flash SDK (@google/genai)
- **Database (Opsional)**: Supabase PostgreSQL, Auth & RLS
- **Icons**: Lucide Icons
- **Visual Grid**: Custom SVG Heatmaps

---

## 📖 Panduan Lengkap & Setup

Untuk panduan mendalam tentang:
- Mendapatkan API key Gemini secara gratis di Google AI Studio
- Konfigurasi migrasi Supabase PostgreSQL
- Mengaktifkan Google OAuth

Silakan baca langkah demi langkah di [SETUP_GUIDE.md](SETUP_GUIDE.md).

---

## 📄 Lisensi

Proyek ini didistribusikan di bawah Lisensi MIT.

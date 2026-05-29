# LamakIn Web App 🍳🤖

LamakIn adalah aplikasi web cerdas (bertenaga AI) yang dapat merombak resep makanan apa pun menjadi versi yang jauh lebih sehat, disesuaikan dengan profil kesehatan pengguna (seperti kondisi medis, alergi, dan preferensi rasa).

## Fitur Utama
- 📸 **Analisis AI Cerdas:** Mampu memindai teks resep, bahkan mengekstrak resep hanya dari foto masakan, lalu merombak bahan dan cara masaknya agar lebih sehat.
- 📆 **Kalender Menu Berbasis Cloud:** Susun jadwal masak sepekan, dan jadwal ini akan selalu tersinkronisasi lintas perangkat (diolah via Supabase).
- 🛒 **Daftar Belanja AI:** Otomatis menghitung dan menjumlahkan takaran bahan yang perlu dibeli berdasarkan resep di kalender (termasuk perkalian berdasarkan jumlah porsi).
- 🖨️ **Mode Kertas Elegan:** Cetak dokumen resep dan daftar belanja (*Save as PDF*) dengan tampilan kertas koran minimalis tanpa memboroskan tinta *printer* untuk pernak-pernik antarmuka *web*.

## Panduan Instalasi Lokal

Karena proyek ini menggunakan AI dan Database Awan (*Supabase*), Anda membutuhkan Kunci API (*API Keys*) khusus agar aplikasi dapat berjalan di komputer/laptop lokal Anda.

### 1. Kloning Repositori
Silakan jalankan perintah ini di terminal Anda:
```bash
git clone https://github.com/sitialiani/LamakIn-Web-App.git
cd LamakIn-Web-App
```

### 2. Instalasi Dependensi
Pastikan Anda sudah menginstal Node.js yang memadai, lalu jalankan:
```bash
npm install
```

### 3. Konfigurasi Kunci API (PENTING!)
Aplikasi **tidak akan berjalan dengan mulus** jika Anda tidak memiliki file bernama `.env`. Terdapat dua opsi untuk mendapatkan file rahasia ini:

- **Opsi A (Rekan Satu Tim):** Jangan buat kunci sendiri. Mintalah file `.env` asli. Taruh file `.env` tersebut persis di folder utama repositori ini (bersebelahan dengan file `package.json`).
- **Opsi B (Eksperimen Sendiri):** 
  1. Cari file bernama `.env.example` di dalam folder ini.
  2. Gandakan (*copy*) file tersebut dan ubah nama hasil gandanya menjadi `.env`.
  3. Buka file `.env` tersebut dan isi nilainya dengan *URL Supabase*, *Anon Key Supabase*, dan *API Key Google Gemini* milik Anda sendiri.

### 4. Nyalakan Mesin!
Setelah tahap 3 selesai, jalankan perintah:
```bash
npm run dev
```
Buka *browser* Anda dan kunjungi alamat lokal yang tertera (biasanya `http://localhost:5173`).

---
> ⚠️ **PERINGATAN KEAMANAN:** 
> File `.env` sangat rahasia. **Jangan pernah** menekan perintah `git add .env` atau melakukan *commit* / *push* file `.env` asli Anda ke repositori GitHub. Hal ini untuk mencegah pihak luar mencuri kuota batas pemakaian AI dan meretas Database Anda.

# PAMSEE — Marketplace Civitas Academica Universitas Pamulang

Aplikasi web React + Vite + TypeScript + Tailwind CSS.

## Prasyarat

- **Node.js** (disarankan v18+ / terbaru; teruji di `v26.13.1`)
- **npm** (biasanya sudah terpasang bersama Node.js)

## Cara Menjalankan dari Awal

1. **Masuk ke folder proyek:**
   ```bash
   cd path/to/pamsee-main
   ```

2. **Install dependensi:**
   ```bash
   npm install --legacy-peer-deps
   ```
   > **Catatan:** Flag `--legacy-peer-deps` diperlukan karena adanya perbedaan versi peer dependency opsional antara `esbuild@^0.25.0` di `package.json` dengan `vite@^8.3.0` (`vite@8.4.0`).

3. **Jalankan development server:**
   ```bash
   npm run dev
   ```

4. **Buka aplikasi di browser:**
   - Local: `http://localhost:3000/`
   - Network: sesuai alamat IP lokal yang tampil di terminal (port `3000`).

---

## Catatan Khusus Pengguna Windows (PowerShell)

Jika saat menjalankan `npm` di PowerShell muncul error seperti:
```text
npm.ps1 cannot be loaded because running scripts is disabled on this system
```
Anda dapat mengatasinya dengan salah satu cara berikut:
- Gunakan `npm.cmd` sebagai pengganti `npm`:
  ```powershell
  npm.cmd install --legacy-peer-deps
  npm.cmd run dev
  ```
- Atau jalankan lewat **Command Prompt (`cmd`)**.
- Atau izinkan eksekusi script lokal di PowerShell (cukup dijalankan sekali):
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
  ```

---

## Script Lain yang Tersedia

| Perintah | Keterangan |
| --- | --- |
| `npm run dev` | Menjalankan Vite dev server di port `3000` (`--host=0.0.0.0`) |
| `npm run build` | Mem-build aplikasi untuk produksi ke folder `dist/` |
| `npm run preview` | Menjalankan pratinjau hasil build produksi |
| `npm run lint` | Mengecek tipe TypeScript (`tsc --noEmit`) |
| `npm run clean` | Menghapus folder `dist` dan file `server.js` |

---

## Konfigurasi Environment (`.env`)

Tersedia template [`.env.example`](.env.example), namun kode di folder `src/` saat ini belum menggunakan `GEMINI_API_KEY` atau variabel lingkungan lainnya sehingga aplikasi dapat langsung dijalankan tanpa membuat file `.env`.

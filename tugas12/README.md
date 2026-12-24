# TUGAS 12 - OTOMATISASI GUI DAN PENGUJIAN KINERJA

## Identitas
- Nama: Lestari Vebrianti
- NPM: 243040044
- Kelas: B
- Mata Kuliah: Verifikasi dan Validasi Perangkat Lunak
- Kode Mata Kuliah: IF21W0504

## 1. Deskripsi
Tugas ini membuat aplikasi latihan KRS berbasis web lokal dan melakukan pengujian otomatis menggunakan Playwright.

Aplikasi digunakan untuk menguji alur mahasiswa mulai dari login, mencari kelas IF-301, menambahkan kelas, sampai mengirim pengajuan KRS.

Aplikasi berjalan pada komputer lokal dan menggunakan data sintetis. Pengujian tidak dilakukan pada portal akademik kampus atau sistem produksi.

## 2. Teknologi
- Node.js
- npm
- Playwright
- Chromium
- HTML, CSS, dan JavaScript
- PowerShell

## 3. Struktur Folder
- app/: aplikasi latihan KRS lokal.
- tests/: skrip otomatisasi pengujian GUI.
- hasil/: screenshot, log, dan riwayat 10 kali pengujian.
- performance/: model beban dan analisis hasil simulasi.
- docs/bukti/: dokumentasi screenshot pengerjaan.

## 4. Instalasi
Jalankan perintah berikut dari folder utama proyek:

`npm install`

`npx playwright install chromium`

## 5. Menjalankan Aplikasi
Buka terminal PowerShell pertama:

`node .\tugas12\app\server.js`

Aplikasi berjalan pada alamat:

http://127.0.0.1:3000/

Biarkan terminal server tetap terbuka.

## 6. Menjalankan Pengujian GUI
Buka terminal PowerShell kedua dari folder utama proyek:

`node .\tugas12\tests\test_krs.js`

Pengujian dilakukan sebanyak 10 kali menggunakan konteks browser baru pada setiap pengulangan.

## 7. Hasil Pengujian GUI
Hasil pengujian akhir:
- Total pengujian: 10
- Berhasil: 10
- Gagal: 0
- Tingkat keberhasilan: 100%
- Rata-rata durasi: 753,80 ms
- Browser: Chromium 161.0.8219.4

Hasil lengkap tersimpan dalam:
- hasil/riwayat_10_run.csv
- hasil/riwayat_10_run.json
- hasil/logs/
- hasil/RUN-01.png sampai RUN-10.png

## 8. Pengujian Kinerja
Folder performance berisi model beban dan analisis simulasi pengujian kinerja.

Model menggunakan skenario 300 VU sebagai baseline dan 600 VU sebagai target, dengan profil ramp-up 10 menit, hold 20 menit, dan ramp-down 5 menit.

Angka kinerja pada dokumen analisis merupakan data simulasi, bukan hasil pengujian beban nyata pada server.

Pengujian beban nyata tidak dilakukan karena belum tersedia lingkungan staging dan pemantauan server yang mendapat izin.

## 9. Batasan Pengujian
- Aplikasi hanya berjalan secara lokal.
- Data yang digunakan merupakan data sintetis.
- Pengujian GUI tidak terhubung dengan sistem akademik kampus.
- Hasil pengujian GUI dan data simulasi kinerja dibedakan.
- Pengujian beban nyata tidak dilakukan.

## 10. Kesimpulan
Berdasarkan pengujian GUI akhir, seluruh 10 pengulangan berhasil menyelesaikan proses login, pencarian kelas, penambahan kelas, dan pengiriman KRS.

Tingkat keberhasilan pengujian GUI mencapai 100%. Sementara itu, analisis kinerja menggunakan data simulasi untuk membandingkan kondisi baseline dan target serta mengidentifikasi bagian yang perlu diperhatikan.
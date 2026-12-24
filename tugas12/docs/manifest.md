# MANIFEST TUGAS 12

## 1. Identitas
- Nama: Lestari Vebrianti
- NPM: 243040044
- Kelas: B
- Mata Kuliah: Verifikasi dan Validasi Perangkat Lunak
- Kode: IF21W0504

## 2. Lingkungan Pengujian
- Sistem operasi: Windows 10
- Runtime: Node.js v24.22.1
- Package manager: npm 11.19.1
- Framework otomatisasi: Playwright
- Browser: Chromium 161.0.8219.4
- Alamat aplikasi: http://127.0.0.1:3000/
- Jenis aplikasi: Portal KRS latihan lokal
- Data: Data sintetis

## 3. Hasil Pengujian GUI
- Jumlah pengulangan: 10
- Berhasil: 10
- Gagal: 0
- Tingkat keberhasilan: 100%
- Rata-rata durasi: 753,80 ms
- Durasi tercepat: 588,37 ms
- Durasi terlama: 1.439,62 ms

## 4. Artefak Pengujian
- app/index.html: halaman aplikasi latihan.
- app/server.js: server lokal.
- tests/test_krs.js: skrip otomatisasi GUI.
- hasil/riwayat_10_run.csv: riwayat hasil pengujian.
- hasil/riwayat_10_run.json: hasil pengujian dalam format JSON.
- hasil/RUN-01.png sampai RUN-10.png: screenshot hasil pengujian.
- hasil/logs/: log setiap pengulangan.
- hasil/*-failure.png: screenshot dari percobaan sebelumnya yang gagal.
- performance/model_beban.md: rancangan model beban.
- performance/hasil_simulasi.csv: data simulasi.
- performance/analisis_performa.md: analisis data simulasi.
- performance/riwayat_kegagalan.md: catatan kendala dan perbaikan.

## 5. Data Performa
Data performa merupakan data simulasi dari materi tugas, bukan hasil pengujian beban langsung pada aplikasi lokal.

Profil yang didokumentasikan:
- Baseline: 300 VU.
- Target: 600 VU.
- Ramp-up: 10 menit.
- Hold: 20 menit.
- Ramp-down: 5 menit.

## 6. Batasan
- Pengujian GUI dilakukan pada aplikasi lokal.
- Data mahasiswa dan kelas merupakan data sintetis.
- Tidak ada akses ke portal akademik kampus.
- Pengujian beban nyata tidak dilakukan.
- Data simulasi dan hasil pengujian GUI disajikan secara terpisah.

## 7. Catatan
Screenshot tambahan untuk bukti pengerjaan akan disimpan pada folder docs/bukti.

Manifest ini digunakan sebagai daftar identitas, lingkungan, hasil, dan artefak yang disertakan dalam Tugas 12.
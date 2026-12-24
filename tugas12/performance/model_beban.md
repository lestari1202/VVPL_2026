# Model Beban Pengujian Tugas 12

## 1. Tujuan
Model ini digunakan untuk menganalisis skenario beban Portal KRS berdasarkan data simulasi materi tugas. Model bukan hasil pengujian beban langsung pada aplikasi lokal.

## 2. Lingkungan Simulasi
- Build simulasi: SIM-1
- Snapshot data: DS-01
- Periode pengamatan stabil: 20 menit
- Profil baseline: 300 virtual users (VU)
- Profil target: 600 virtual users (VU)
- Ramp-up: 10 menit
- Hold: 20 menit
- Ramp-down: 5 menit

## 3. Dataset
- 20.000 mahasiswa sintetis.
- 1.200 kelas sintetis.

## 4. Proporsi Aktivitas
| Aktivitas | Proporsi |
|---|---:|
| Pencarian dan melihat kelas | 55% |
| Menambah dan menghapus kelas | 25% |
| Mengirim KRS | 15% |
| Persetujuan PA | 5% |
| Total | 100% |

## 5. Think Time
Think time 1–3 detik digunakan sebagai asumsi rancangan untuk memberi jeda antaraktivitas pengguna. Nilai ini merupakan asumsi dokumentasi, bukan angka hasil pengukuran.

## 6. Batas Performa
| Aktivitas | Target p95 |
|---|---:|
| Pencarian dan melihat kelas | < 2,0 detik |
| Menambah dan menghapus kelas | < 2,5 detik |
| Mengirim KRS | < 3,0 detik |
| Persetujuan PA | < 2,5 detik |

Target tambahan pengiriman KRS: error rate < 1%.

## 7. Kondisi Penghentian
Pengujian harus dihentikan apabila salah satu kondisi berikut terjadi:
- Error rate > 5% selama 2 menit berturut-turut.
- p99 > 10 detik selama 3 menit berturut-turut.
- Antrean database lock > 100.

## 8. Catatan Keselamatan dan Batasan
Profil 600 VU merupakan rancangan simulasi sesuai materi tugas, bukan izin untuk menjalankan beban nyata. Pengujian beban nyata tidak dilakukan karena belum tersedia lingkungan staging yang diizinkan dan terpantau.

Aplikasi lokal yang digunakan untuk pengujian GUI tidak menerima beban 300 atau 600 VU. Hasil otomatisasi GUI dan data performa simulasi harus dibaca sebagai dua jenis pengujian yang berbeda.

# Analisis Hasil Pengujian Performa Tugas 12

## 1. Sumber Data
Analisis menggunakan data simulasi pada build SIM-1 dan snapshot DS-01. Perbandingan dilakukan pada profil baseline 300 VU dan target 600 VU dengan periode pengamatan stabil 20 menit.

Data ini merupakan data simulasi dari materi tugas, bukan hasil pengukuran beban langsung pada aplikasi lokal.

## 2. Perbandingan p95

| Aktivitas | Baseline 300 VU | Target 600 VU | Batas p95 | Penilaian Target |
|---|---:|---:|---:|---|
| Pencarian dan melihat kelas | 0,9 detik | 1,7 detik | < 2,0 detik | Memenuhi |
| Menambah dan menghapus kelas | 1,3 detik | 2,3 detik | < 2,5 detik | Memenuhi |
| Mengirim KRS | 1,8 detik | 3,2 detik | < 3,0 detik | Tidak memenuhi |
| Persetujuan PA | 1,2 detik | 2,0 detik | < 2,5 detik | Memenuhi |

Pada profil target, tiga aktivitas memenuhi batas p95. Pengiriman KRS melewati batas 0,2 detik.

## 3. Metrik Pengiriman KRS

| Metrik | Baseline 300 VU | Target 600 VU |
|---|---:|---:|
| p50 | 0,8 detik | 1,1 detik |
| p95 | 1,8 detik | 3,2 detik |
| p99 | 3,6 detik | 7,8 detik |
| Jumlah pengajuan | 1.200 | 1.440 |
| Jumlah gagal | 6 | 20 |
| Throughput pengajuan | 1,00 per detik | 1,20 per detik |
| Error rate | 0,50% | 1,39% |

Throughput dihitung dari jumlah pengajuan dibagi periode stabil 1.200 detik. Error rate dihitung dari jumlah pengajuan gagal dibagi jumlah seluruh pengajuan.

Perhitungan:
- Baseline throughput = 1.200 / 1.200 = 1,00 pengajuan/detik.
- Target throughput = 1.440 / 1.200 = 1,20 pengajuan/detik.
- Baseline error rate = 6 / 1.200 x 100% = 0,50%.
- Target error rate = 20 / 1.440 x 100% = 1,39%.

Error rate target belum memenuhi sasaran kurang dari 1%.

## 4. Perubahan Kinerja
Pada target 600 VU, p95 pengiriman KRS meningkat dari 1,8 detik menjadi 3,2 detik. Peningkatannya sebesar 1,4 detik atau sekitar 77,8%.

Nilai p99 juga meningkat dari 3,6 detik menjadi 7,8 detik. Hal ini menunjukkan bahwa waktu respons pada bagian ekor distribusi menjadi lebih tinggi pada profil target.

Jumlah pengajuan meningkat dari 1.200 menjadi 1.440, sedangkan jumlah kegagalan meningkat dari 6 menjadi 20.

## 5. Pemeriksaan Kondisi Penghentian
Ringkasan tiga menit terakhir pada profil target:

| Menit pengamatan | Error rate | p99 | Antrean database lock |
|---|---:|---:|---:|
| Menit 1 | 2,0% | 7,0 detik | Tidak melebihi 96 |
| Menit 2 | 4,2% | 8,5 detik | Tidak melebihi 96 |
| Menit 3 | 4,8% | 9,6 detik | Maksimum 96 |

Berdasarkan ringkasan tersebut, tidak terlihat kondisi penghentian yang melewati batas yang ditetapkan: error rate tidak melebihi 5%, p99 tidak melebihi 10 detik, dan antrean database lock tidak melebihi 100.

Penilaian ini terbatas pada angka ringkasan yang tersedia. Data tersebut tidak membuktikan kondisi pemantauan setiap detik selama seluruh pengujian.

## 6. Kemungkinan Area yang Perlu Diperiksa
Pengiriman KRS menjadi prioritas pemeriksaan karena p95 dan error rate pada profil target tidak memenuhi sasaran.

Area yang dapat diperiksa pada pengujian lanjutan:
1. Waktu pemrosesan transaksi pengiriman KRS.
2. Penggunaan indeks dan waktu query database.
3. Antrean koneksi database.
4. Penguncian transaksi ketika banyak mahasiswa mengirim KRS secara bersamaan.

Penyebab keterlambatan belum dapat dipastikan karena data CPU, memori, query database, dan detail transaksi tidak tersedia. Daftar tersebut merupakan dugaan area pemeriksaan, bukan penyebab yang sudah terbukti.

## 7. Keterbatasan
Data simulasi yang tersedia mencakup p95 empat aktivitas serta p50, p99, jumlah pengajuan, dan jumlah kegagalan untuk pengiriman KRS. Metrik p50 dan p99 aktivitas lainnya serta penggunaan CPU dan memori tidak tersedia.

Pengujian beban nyata tidak dilakukan karena belum tersedia lingkungan staging yang diizinkan dan terpantau. Oleh karena itu, angka simulasi tidak boleh dianggap sebagai hasil pengukuran aplikasi latihan lokal.

## 8. Kesimpulan
Pada profil target 600 VU, pencarian dan melihat kelas, penambahan dan penghapusan kelas, serta persetujuan PA memenuhi target p95. Pengiriman KRS belum memenuhi target karena p95 mencapai 3,2 detik, lebih tinggi 0,2 detik dari batas 3,0 detik. Error rate pengiriman KRS juga mencapai 1,39%, lebih tinggi dari sasaran kurang dari 1%.

Pengiriman KRS perlu menjadi fokus pemeriksaan lanjutan, terutama pada pemrosesan transaksi dan interaksi dengan database. Kesimpulan ini berdasarkan data simulasi materi tugas, bukan pengujian beban nyata.

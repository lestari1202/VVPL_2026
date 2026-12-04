# Pengujian Unit, TDD, dan Pengujian Integrasi – Portal KRS

## Identitas

- Nama: Lestari Vebrianti
- NPM: 243040044
- Kelas: B
- Mata Kuliah: Verifikasi dan Validasi Perangkat Lunak
- Kode Mata Kuliah: IF21W0504
- Project: VVPL_2026
- Versi Kasus Tugas 08: U8 versi 1.0
- Tugas 09: Pengujian Integrasi, Cakupan Kode, dan Kakas Analisis

---

# BAGIAN I – TUGAS 08 PENGUJIAN UNIT DAN TDD

## 1. Deskripsi

Tugas ini melakukan pengujian unit dan penerapan Test-Driven Development (TDD) pada fungsi `submitEnrollment` untuk kasus Portal KRS.

Pengujian dilakukan menggunakan unit test dengan test runner `node:test` pada Node.js. Pengujian menggunakan test double dalam memori sehingga tidak menggunakan database atau jaringan nyata.

Batas pengujian berada pada fungsi `submitEnrollment` beserta port yang digunakan untuk proses idempotency, reservasi kursi, dan penyimpanan enrollment.

## 2. Runtime

- Node.js
- ECMAScript Module (ESM)
- Test runner: `node:test`

Versi Node.js yang digunakan:

- Node.js v24.22.1

## 3. Struktur Project Tugas 08

```text
VVPL_2026/
├── src/
│   ├── enrollment.js
│   └── doubles.js
├── test/
│   └── enrollment.test.js
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 4. Instalasi

```bash
npm install
```

Perintah ini digunakan untuk memasang dependency yang diperlukan oleh project.

## 5. Menjalankan Seluruh Unit Test

```bash
npm test
```

Perintah tersebut menjalankan seluruh unit test menggunakan `node:test`.

Hasil pengujian Tugas 08:

```text
tests 12
suites 0
pass 12
fail 0
cancelled 0
skipped 0
todo 0
```

Seluruh 12 unit test berhasil dijalankan tanpa kegagalan.

## 6. Menjalankan Satu Test

```bash
node --test --test-name-pattern="UT01"
```

Perintah tersebut digunakan untuk menjalankan satu test berdasarkan nama test.

## 7. Skenario Unit Test

Project mencakup 12 skenario pengujian berdasarkan aturan U8:

- UT01 – Key baru dan kursi tersedia menghasilkan enrollment.
- UT02 – Replay key dan payload sama mengembalikan hasil pertama tanpa efek tambahan.
- UT03 – Key sama dengan `classId` berbeda menghasilkan conflict.
- UT04 – Kelas penuh tidak membuat enrollment.
- UT05 – Save gagal setelah reservasi melepas kursi sekali dan membersihkan klaim.
- UT06 – Retry setelah save gagal dapat berhasil.
- UT07 – Key dengan panjang 15 ditolak tanpa mutasi.
- UT08 – Key dengan panjang 16 diterima.
- UT09 – Key dengan panjang 64 diterima.
- UT10 – Key dengan panjang 65 ditolak tanpa mutasi.
- UT11 – Key sama pada scope mahasiswa berbeda tidak saling mengambil hasil.
- UT12 – Replay mengembalikan hasil pertama walaupun kursi sekarang penuh.

Skenario tersebut mengacu pada aturan kasus U8 yang mensyaratkan minimal 12 skenario pengujian.

## 8. Test Double

Pengujian menggunakan test double dalam memori untuk menjaga isolasi unit.

Double digunakan untuk mensimulasikan:

- Idempotency.
- Reservasi kursi.
- Penyimpanan enrollment.
- Release kursi.
- Kondisi save gagal.

Pengujian tidak menggunakan database atau jaringan nyata.

## 9. Unit Boundary

Unit utama yang diuji adalah:

```js
submitEnrollment({ studentId, classId, term, idempotencyKey }, ports);
```

Port yang digunakan sebagai dependency adalah:

```text
idempotency.find()
idempotency.reserve()
idempotency.complete()
idempotency.abort()
seat.tryReserve()
seat.release()
enrollment.save()
```

Dengan pendekatan ini, test dapat menguji perilaku `submitEnrollment` secara terisolasi menggunakan double dalam memori.

## 10. Mutation Testing

Mutation dilakukan secara sementara tanpa membuat commit baru.

Pada `src/enrollment.js`, pemeriksaan fingerprint untuk key yang sudah digunakan diubah sementara dari:

```js
if (existing) {
  if (existing.fingerprint === fingerprint) {
    return existing.result;
  }

  return {
    code: "IDEMPOTENCY_CONFLICT",
  };
}
```

Menjadi:

```js
if (existing) {
  return existing.result;
}
```

Perubahan tersebut digunakan untuk menguji apakah test UT03 dapat mendeteksi hilangnya pemeriksaan fingerprint.

Test yang dijalankan:

```bash
npm test -- --test-name-pattern="UT03"
```

Test UT03 digunakan karena skenario tersebut menguji key yang sama dengan payload berbeda dan seharusnya menghasilkan `IDEMPOTENCY_CONFLICT`.

Hasil mutation menunjukkan bahwa UT03 gagal karena perilaku conflict tidak lagi sesuai setelah pemeriksaan fingerprint dihilangkan. Kegagalan tersebut merupakan kegagalan assertion perilaku, bukan error syntax, import, atau setup.

Setelah pengujian mutation selesai, kode pada `src/enrollment.js` dikembalikan ke implementasi semula.

Kemudian seluruh test dijalankan kembali:

```bash
npm test
```

Hasil akhir setelah kode dikembalikan:

```text
tests 12
pass 12
fail 0
```

Mutation tidak dibuat sebagai commit. Setelah kode dikembalikan, repository diperiksa menggunakan:

```bash
git status
```

Repository kemudian dipastikan kembali ke kondisi bersih.

## 11. TDD

Pengembangan dilakukan dengan pendekatan:

```text
Red → Green → Refactor
```

### Red

Test dibuat terlebih dahulu dan dijalankan untuk memastikan test gagal karena perilaku yang belum diimplementasikan.

### Green

Implementasi minimum dibuat agar test yang sebelumnya gagal menjadi lulus.

### Refactor

Struktur kode diperbaiki tanpa mengubah perilaku yang sudah diuji.

Tugas mensyaratkan sedikitnya dua fitur memiliki bukti siklus TDD lengkap dan replay menjadi salah satu fitur tersebut.

## 12. Git Tugas 08

Riwayat Git digunakan untuk menunjukkan proses TDD.

### Fitur UT01 – Enrollment

```text
Red:
4fd5ef9 - test: add UT01 enrollment test

Green:
4fc572a - green: implement UT01 enrollment

Refactor:
22e1293 - refactor: extract idempotency key validation
```

### Fitur Replay Idempotency

```text
Red:
0eefb93 - test: add replay requirement

Green:
3f88428 - feat: implement replay idempotency

Refactor:
22e1293 - refactor: extract idempotency key validation
```

### Finalisasi Skenario U8

```text
cf77194 - test: complete U8 enrollment scenarios
```

Riwayat commit dipertahankan agar proses TDD dapat diperiksa melalui Git.

## 13. Kesimpulan Tugas 08

Project telah menerapkan unit testing dan Test-Driven Development pada fungsi `submitEnrollment`.

Pengujian menggunakan test double dalam memori sehingga unit dapat diuji secara terisolasi tanpa menggunakan database atau jaringan nyata.

Suite pengujian mencakup skenario keberhasilan, replay, conflict, kelas penuh, kegagalan penyimpanan, retry, serta batas panjang idempotency key sesuai aturan U8.

Hasil akhir pengujian menunjukkan 12 test lulus tanpa kegagalan. Mutation juga diuji dengan menghilangkan pemeriksaan fingerprint sementara dan test conflict digunakan untuk mendeteksi perubahan perilaku tersebut.

---

# BAGIAN II – TUGAS 09 PENGUJIAN INTEGRASI, CAKUPAN KODE, DAN KAKAS ANALISIS

## 14. Deskripsi Tugas 09

Tugas 09 merupakan kelanjutan pengujian pada kasus Portal KRS. Pengujian dilakukan untuk memastikan komponen-komponen yang saling berhubungan dapat bekerja sesuai kontrak integrasi.

Pengujian difokuskan pada alur Enrollment Service yang berinteraksi dengan Auth, Catalog, Payment, Enrollment Repository, dan Notification.

Pengujian mencakup kondisi normal dan kondisi kegagalan. Selain itu, dilakukan pengukuran code coverage, analisis statis, dan analisis dinamis.

## 15. Komponen Integrasi

Komponen yang terlibat dalam pengujian integrasi:

| Komponen              | Fungsi                                    |
| --------------------- | ----------------------------------------- |
| Auth                  | Memeriksa token dan identitas mahasiswa   |
| Catalog               | Menyediakan informasi kelas dan kapasitas |
| Payment Adapter       | Memeriksa status pembayaran               |
| Enrollment Service    | Mengatur proses pengajuan KRS             |
| Enrollment Repository | Menangani penyimpanan enrollment          |
| Notification          | Menerima pemberitahuan enrollment         |

## 16. Strategi Pengujian Integrasi

Pengujian dilakukan dengan memeriksa interaksi antar-komponen menggunakan dependency pengganti seperti stub, simulator, atau fake sesuai kebutuhan skenario.

Penggunaan dependency pengganti membantu menghasilkan kondisi normal maupun kegagalan secara terkontrol dan berulang.

Pengujian juga memeriksa dampak setiap skenario terhadap enrollment, penggunaan kursi, dan notifikasi.

## 17. Skenario Pengujian Integrasi

Pengujian integrasi mencakup lima skenario utama.

### INT01 – Jalur Normal

Kondisi:

- Token valid.
- Kelas tersedia.
- Payment berstatus PAID.

Hasil yang diharapkan:

- Satu enrollment tersimpan.
- Satu kursi terpakai.
- Satu notifikasi diterima.

### INT02 – Payment Timeout

Kondisi:

- Payment tidak memberikan respons dalam batas waktu 2 detik.

Hasil yang diharapkan:

- Status dapat dicoba kembali.
- Tidak ada enrollment baru.
- Tidak ada konfirmasi baru.

### INT03 – Catalog Contract Error

Kondisi:

- Catalog mengirim atribut `seatCapacity` tanpa atribut `capacity`.

Hasil yang diharapkan:

- Pengajuan dihentikan.
- Tidak ada perubahan enrollment.
- Tidak ada perubahan penggunaan kursi.

### INT04 – Duplicate Event

Kondisi:

- Event `EnrollmentConfirmed` yang sama dikirimkan dua kali.

Hasil yang diharapkan:

- Hanya satu notifikasi diterima.
- Event duplikat tidak menghasilkan notifikasi tambahan.

### INT05 – Save Failure dan Rollback

Kondisi:

- Penyimpanan gagal setelah reservasi kursi dilakukan.

Hasil yang diharapkan:

- Kursi dikembalikan.
- Enrollment tidak tersimpan.
- Tidak ada konfirmasi yang diterbitkan.

## 18. Code Coverage

Code coverage digunakan untuk mengetahui bagian kode yang telah dijalankan selama pengujian.

Pengukuran mencakup:

- Statement Coverage: persentase pernyataan kode yang dijalankan.
- Branch Coverage: persentase cabang keputusan yang dijalankan.

Hasil coverage harus dicantumkan berdasarkan pengukuran aktual dari project.

Lokasi penyimpanan laporan:

```text
docs/coverage/
```

## 19. Analisis Statis

Analisis statis dilakukan menggunakan ESLint untuk memeriksa kualitas dan konsistensi kode tanpa menjalankan aplikasi.

Perintah yang digunakan:

```bash
npx eslint src/integration test/integration.test.js
```

Pemeriksaan dilakukan pada file integrasi dan file pengujian integrasi.

Jika terminal tidak menampilkan pesan error atau warning, berarti ESLint tidak menemukan masalah pada file yang diperiksa.

## 20. Analisis Dinamis

Analisis dinamis dilakukan dengan mengamati perilaku sistem ketika pengujian dijalankan.

Pengamatan meliputi:

- Alur komunikasi antar-komponen.
- Hasil pemrosesan setiap skenario.
- Perubahan data enrollment dan penggunaan kursi.
- Pengiriman notifikasi.
- Penanganan kondisi kegagalan.
- Correlation ID untuk membantu menelusuri proses pengujian.

Bukti dynamic trace disimpan pada folder bukti pengujian.

## 21. Lokasi Bukti Pengujian Tugas 09

Seluruh screenshot bukti pengujian disimpan pada:

```text
docs/evidence/
```

Daftar bukti:

| Kode | Keterangan                       | Nama File                 |
| ---- | -------------------------------- | ------------------------- |
| SS01 | Kondisi awal Git                 | SS01_git_awal.png         |
| SS02 | Tugas 08 masih PASS              | SS02_tugas08_pass.png     |
| SS03 | Branch Tugas 09                  | SS03_branch_tugas09.png   |
| SS04 | Hasil INT01–INT05                | SS04_INT01-INT05_PASS.png |
| SS05 | Code coverage                    | SS05_coverage.png         |
| SS06 | Static analysis ESLint           | SS06_eslint.png           |
| SS07 | Dynamic trace dan correlation ID | SS07_dynamic_trace.png    |
| SS08 | Pengujian INT01                  | SS08_INT01.png            |
| SS09 | Pengujian INT02                  | SS09_INT02.png            |
| SS10 | Pengujian INT03                  | SS10_INT03.png            |
| SS11 | Pengujian INT04                  | SS11_INT04.png            |
| SS12 | Pengujian INT05                  | SS12_INT05.png            |
| SS13 | Final test                       | SS13_final_test.png       |
| SS14 | Final Git status                 | SS14_final_git_status.png |

Screenshot harus menunjukkan hasil pengujian yang benar-benar dijalankan dan sesuai dengan nama file masing-masing.

## 22. Struktur Dokumentasi Tugas 09

Dokumentasi dan bukti Tugas 09 disimpan dengan susunan:

```text
docs/
├── evidence/
│   ├── SS01_git_awal.png
│   ├── SS02_tugas08_pass.png
│   ├── SS03_branch_tugas09.png
│   ├── SS04_INT01-INT05_PASS.png
│   ├── SS05_coverage.png
│   ├── SS06_eslint.png
│   ├── SS07_dynamic_trace.png
│   ├── SS08_INT01.png
│   ├── SS09_INT02.png
│   ├── SS10_INT03.png
│   ├── SS11_INT04.png
│   ├── SS12_INT05.png
│   ├── SS13_final_test.png
│   └── SS14_final_git_status.png
├── coverage/
└── integration-map.md
```

## 23. Risiko dan Batasan Pengujian

Pengujian menggunakan stub, simulator, atau fake dependency untuk membantu menghasilkan kondisi tertentu secara berulang.

Beberapa batasan yang perlu diperhatikan:

- Simulasi Payment timeout belum mewakili seluruh variasi kondisi jaringan nyata.
- Kesalahan kontrak Catalog diuji menggunakan response yang dikendalikan.
- Fake penyimpanan dapat membantu memeriksa perubahan data, tetapi tidak membuktikan transaksi database nyata.
- Branch yang belum tercakup perlu diperiksa berdasarkan laporan coverage terakhir.

## 24. Keamanan Data

Dalam project ini, data yang digunakan untuk pengujian harus berupa data sintetis atau data contoh.

Jangan memasukkan:

- Password asli.
- Token autentikasi rahasia.
- Credential database.
- Data pribadi mahasiswa yang sebenarnya.

## 25. Kesimpulan Tugas 09

Tugas 09 berfokus pada pengujian integrasi Enrollment Service dengan komponen Auth, Catalog, Payment, Enrollment Repository, dan Notification.

Lima skenario INT01 sampai INT05 digunakan untuk memeriksa jalur normal dan kondisi kegagalan.

Selain pengujian integrasi, dilakukan pengukuran code coverage, analisis statis menggunakan ESLint, serta analisis dinamis melalui trace dan correlation ID.

Hasil akhir harus mengacu pada output aktual yang tersimpan dalam project dan bukti pengujian yang dilampirkan.

---

# BAGIAN III – PANDUAN MENJALANKAN PROJECT

## 26. Persiapan

Pastikan Node.js dan npm sudah terpasang.

Periksa versi:

```bash
node -v
npm -v
```

Versi yang digunakan pada project:

```text
Node.js v24.22.1
npm 11.19.1
```

## 27. Instalasi Dependency

Jalankan pada terminal VS Code di folder utama project:

```bash
npm install
```

## 28. Menjalankan Pengujian

Jalankan seluruh pengujian menggunakan:

```bash
npm test
```

Untuk menjalankan satu unit test berdasarkan nama:

```bash
node --test --test-name-pattern="UT01"
```

Untuk menjalankan pengujian integrasi, gunakan script dan file test yang tersedia pada `package.json`.

## 29. Menjalankan ESLint

```bash
npx eslint src/integration test/integration.test.js
```

## 30. Menjalankan Code Coverage

Gunakan perintah coverage yang tersedia pada bagian `scripts` di `package.json`.

Jika script `coverage` tersedia, perintahnya:

```bash
npm run coverage
```

Simpan hasil laporan coverage ke folder:

```text
docs/coverage/
```

## 31. Catatan Akhir

README ini merupakan dokumentasi lanjutan dari Tugas 08 ke Tugas 09 pada project Portal KRS.

Bagian Tugas 08 menjelaskan pengujian unit, penerapan TDD, mutation testing, dan riwayat Git.

Bagian Tugas 09 menjelaskan pengujian integrasi, code coverage, analisis statis, analisis dinamis, serta bukti pengujian.

Seluruh hasil akhir harus sesuai dengan source code, konfigurasi, output test, dan bukti yang benar-benar tersedia di dalam project.

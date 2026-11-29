# Tugas 08 Pengujian Unit dan TDD

## Identitas

- Nama: Lestari Vebrianti
- NPM: 243040044
- Kelas: B
- Mata Kuliah: Verifikasi dan Validasi Perangkat Lunak
- Kode Mata Kuliah: IF21W0504
- Versi Kasus: U8 versi 1.0

## Deskripsi

Tugas ini melakukan pengujian unit dan penerapan Test-Driven Development (TDD) pada fungsi `submitEnrollment` untuk kasus Portal KRS.

Pengujian dilakukan menggunakan unit test dengan test runner `node:test` pada Node.js. Pengujian menggunakan test double dalam memori sehingga tidak menggunakan database atau jaringan nyata.

Batas pengujian berada pada fungsi `submitEnrollment` beserta port yang digunakan untuk proses idempotency, reservasi kursi, dan penyimpanan enrollment.

## Runtime

- Node.js
- ECMAScript Module (ESM)
- Test runner: `node:test`

Versi Node.js yang digunakan:

- Node.js v24.22.1

## Struktur Project

```text
VPPL_2026/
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

## Instalasi

```bash
npm install
```

Perintah ini digunakan untuk memasang dependency yang diperlukan oleh project.

## Menjalankan Seluruh Test

```bash
npm test
```

Perintah tersebut menjalankan seluruh unit test menggunakan `node:test`.

Hasil pengujian:

```text
✔ UT01 - key baru dan kursi tersedia menghasilkan enrollment (2.824ms)
✔ UT02 - replay key dan payload sama mengembalikan hasil pertama tanpa efek tambahan (0.3838ms)
✔ UT03 - key sama tetapi classId berbeda menghasilkan conflict (0.3926ms)
✔ UT04 - kelas penuh tidak membuat enrollment (0.4006ms)
✔ UT05 - save gagal setelah reservasi melepas kursi sekali dan membersihkan klaim (0.5515ms)
✔ UT06 - retry setelah save gagal dapat berhasil (0.5313ms)
✔ UT07 - key panjang 15 ditolak tanpa mutasi (0.2854ms)
✔ UT08 - key panjang 16 diterima (0.3886ms)
✔ UT09 - key panjang 64 diterima (0.5676ms)
✔ UT10 - key panjang 65 ditolak tanpa mutasi (0.549ms)
✔ UT11 - key sama pada scope mahasiswa berbeda tidak saling mengambil hasil (0.7533ms)
✔ UT12 - replay mengembalikan hasil pertama walaupun kursi sekarang penuh (0.3863ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 159.2534
```

## Menjalankan Satu Test

```bash
node --test --test-name-pattern="UT01"
```

Perintah tersebut digunakan untuk menjalankan satu test berdasarkan nama test.

## Skenario Unit Test

Project mencakup pengujian terhadap beberapa skenario berdasarkan aturan U8, yaitu:

- UT01 – key baru dan kursi tersedia menghasilkan enrollment.
- UT02 – replay key dan payload sama mengembalikan hasil pertama tanpa efek tambahan.
- UT03 – key sama dengan payload berbeda menghasilkan conflict.
- UT04 – kelas penuh tidak menghasilkan enrollment.
- UT05 – save gagal setelah reservasi melakukan release dan membersihkan klaim key.
- UT06 – retry setelah save gagal dapat diproses kembali.
- UT07 – key dengan panjang 15 ditolak.
- UT08 – key dengan panjang 16 diterima.
- UT09 – key dengan panjang 64 diterima.
- UT10 – key dengan panjang 65 ditolak.
- UT11 – scope berbeda diproses secara terpisah.
- UT12 – replay tetap mengembalikan hasil pertama walaupun kondisi kursi berubah.

Skenario tersebut mengacu pada aturan kasus U8 yang mensyaratkan minimal 12 skenario pengujian.

---

## Test Double

Pengujian menggunakan test double dalam memori untuk menjaga isolasi unit.

Double digunakan untuk mensimulasikan:

- idempotency
- reservasi kursi
- penyimpanan enrollment
- release kursi
- kondisi save gagal

Pengujian tidak menggunakan database atau jaringan nyata.

---

## Unit Boundary

Unit utama yang diuji adalah:

```text
submitEnrollment({ studentId, classId, term, idempotencyKey }, ports)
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

Dengan pendekatan ini, test dapat menguji perilaku `submitEnrollment` secara terisolasi menggunakan double dalam memori. Kontrak tersebut sesuai dengan batas unit pada kasus U8.

---

## Mutation Testing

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

menjadi:

```js
if (existing) {
  return existing.result;
}
```

Perubahan tersebut digunakan untuk menguji apakah test `UT03` dapat mendeteksi hilangnya pemeriksaan fingerprint.

Test yang dijalankan:

```bash
npm test -- --test-name-pattern="UT03"
```

Test `UT03` digunakan karena skenario tersebut menguji key yang sama dengan payload berbeda dan seharusnya menghasilkan `IDEMPOTENCY_CONFLICT`.

Hasil mutation menunjukkan bahwa `UT03` gagal karena perilaku conflict tidak lagi sesuai setelah pemeriksaan fingerprint dihilangkan. Kegagalan tersebut merupakan kegagalan assertion perilaku, bukan error syntax, import, atau setup.

Setelah pengujian mutation selesai, kode pada `src/enrollment.js` dikembalikan ke implementasi semula:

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

---

## TDD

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

---

## Git

Riwayat Git digunakan untuk menunjukkan proses TDD.

### Fitur UT01 - Enrollment

```text
Feature:
UT01 - key baru dan kursi tersedia menghasilkan enrollment.

Red commit:
4fd5ef9 - red: add UT01 enrollment test

Green commit:
4fc572a - green: implement UT01 enrollment

Refactor:
22e1293 - refactor: extract idempotency key validation
```

### Fitur Replay Idempotency

```text
Feature:
UT02 - replay key dan payload sama mengembalikan hasil pertama tanpa efek tambahan.

Red commit:
0eefb93 - test: add replay requirement

Green commit:
3f88428 - feat: implement replay idempotency

Refactor:
22e1293 - refactor: extract idempotency key validation
```

### Finalisasi Skenario U8

```text
cf77194 - test: complete U8 enrollment scenarios
```

Commit tersebut berisi penyelesaian skenario pengujian U8 lainnya.

Riwayat commit dipertahankan agar proses TDD dapat diperiksa melalui Git.

## Kesimpulan

Project telah menerapkan unit testing dan Test-Driven Development pada fungsi `submitEnrollment`.

Pengujian menggunakan test double dalam memori sehingga unit dapat diuji secara terisolasi tanpa menggunakan database atau jaringan nyata.

Suite pengujian mencakup skenario keberhasilan, replay, conflict, kelas penuh, kegagalan penyimpanan, retry, serta batas panjang idempotency key sesuai aturan U8.

Hasil akhir pengujian menunjukkan 12 test lulus tanpa kegagalan. Mutation juga diuji dengan menghilangkan pemeriksaan fingerprint sementara dan test conflict digunakan untuk mendeteksi perubahan perilaku tersebut.

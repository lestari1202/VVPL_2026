# Tugas 09 – Peta Integrasi Layanan

## Alur Integrasi

```text
Mahasiswa
    |
    v
Enrollment Service
    |
    +----> Auth Service
    |         |
    |         +----> Validasi studentId
    |
    +----> Catalog Service
    |         |
    |         +----> Validasi classId
    |         +----> Cek ketersediaan kursi
    |
    +----> Payment Service
    |         |
    |         +----> Proses pembayaran
    |         +----> Timeout / Retry
    |
    v
Enrollment DB
    |
    +----> Simpan enrollment
    +----> Perubahan seat
    |
    v
Enrollment Confirmed
    |
    v
Notification Service
    |
    +----> Kirim notifikasi
```

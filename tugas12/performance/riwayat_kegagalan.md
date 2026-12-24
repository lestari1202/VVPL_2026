# RIWAYAT KEGAGALAN DAN PERBAIKAN PENGUJIAN GUI

## 1. Tujuan
Dokumen ini mencatat kendala yang ditemukan selama proses pengembangan dan pengujian otomatisasi GUI aplikasi latihan KRS.

## 2. Kendala Pertama: Server Lokal Tidak Berjalan
Pada percobaan awal, pengujian tidak dapat membuka aplikasi karena server lokal belum dijalankan.

Pesan kesalahan yang ditemukan:
`ERR_CONNECTION_REFUSED`

**Penyebab:**
Server aplikasi pada alamat lokal belum aktif ketika pengujian dijalankan.

**Perbaikan:**
Menjalankan server menggunakan perintah:

`node .\tugas12\app\server.js`

Setelah server aktif, pengujian dijalankan kembali.

## 3. Kendala Kedua: Pemeriksaan Teks Tidak Sesuai
Pada percobaan berikutnya, pemeriksaan teks bukti pengajuan KRS mengalami kegagalan karena teks yang dibaca mengandung spasi dan baris baru tambahan.

**Penyebab:**
Pengambilan teks menggunakan `textContent()` menghasilkan teks yang belum dibersihkan dari spasi atau baris baru.

**Perbaikan:**
Pemeriksaan diubah menggunakan:

`(await locator.innerText()).trim()`

Cara tersebut membuat teks yang diperiksa lebih sesuai dengan teks yang diharapkan.

## 4. Hasil Setelah Perbaikan
Setelah kedua kendala diperbaiki, pengujian akhir berhasil dijalankan sebanyak 10 kali.

| Keterangan | Hasil |
|---|---:|
| Total pengujian akhir | 10 |
| Berhasil | 10 |
| Gagal | 0 |
| Keberhasilan | 100% |

## 5. Kesimpulan
Kendala selama pengujian dapat diperbaiki dengan memastikan server lokal berjalan sebelum pengujian dan membersihkan teks sebelum melakukan assertion.

Percobaan yang gagal merupakan bagian dari proses perbaikan. Hasil akhir yang digunakan sebagai hasil pengujian adalah 10 pengujian berhasil dari 10 pengulangan.
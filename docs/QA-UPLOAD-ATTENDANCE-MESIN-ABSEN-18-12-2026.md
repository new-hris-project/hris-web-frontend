# QA Upload Attendance: file mesin absen (18-12-2026)

Permintaan pengguna: Upload Attendance juga menerima file "First In And Last Out" tarikan langsung dari mesin absen (ZKBio, `.xls`), tanpa diubah dulu. Template yang diunduh tetap sama.

## Ringkasan

| No | Perubahan | Status |
|---|---|---|
| 1 | Upload Attendance menerima file mesin absen (`.xls`, juga `.xlsx` dengan kolom yang sama) | Selesai, diuji di layar |
| 2 | ID yang bukan karyawan HRIS (tamu, di luar data scope) dilewati dan disebutkan, bukan menolak seluruh file | Selesai |
| 3 | Kolom Reader di tab Taps (nama reader mesin) | Selesai |
| 4 | Jam tap di tab Taps tampil dua kali ("11:17 11:17") | Diperbaiki |

## Sebelum → Sesudah

1. **File mesin absen.** Sebelum: tombol Upload Excel hanya menerima `.xlsx` berformat template (NIK, Date, Time, Location Code), jadi file mesin harus disalin dulu ke template. Sesudah: file `.xls` mesin bisa langsung diunggah. Tiap baris (satu orang, satu hari) menjadi dua tap: First in Time dan Last Out Time (Last Out kosong = satu tap). Kolom dikenali dari judulnya (Personnel ID, First in Time, Last Out Time; urutan bebas, baris judul laporan di atasnya boleh ada).
2. **Baris yang dilewati.** Sebelum (template): satu NIK salah = seluruh file ditolak; satu hari terkunci payroll = seluruh file ditolak. Sesudah (file mesin saja): ID tak dikenal, tap di masa depan, dan hari yang terkunci payroll dilewati lalu dilaporkan di dialog hasil; sisanya disimpan sekaligus (semua atau tidak sama sekali). Aturan template tidak berubah.
3. **Reader.** Nama reader disimpan di `attendance_logs.device_code` (kolom sudah ada) dan tampil di kolom Reader tab Taps.
4. **Tampilan jam tap** (temuan saat uji): tanggal tap diformat dari datetime, jadi jamnya muncul dua kali. Kini sekali.

## Matriks test

| Kasus | Hasil |
|---|---|
| File uji (1.938 baris dari file asli, 25 ID diganti karyawan dummy, baris tamu tetap) | 2.443 tap masuk, 1.253 hari dibuat ulang, 24 ID tamu dilewati dan disebutkan |
| Hari 15-12 EKO dibanding file | Masuk 10:33, keluar 10:49, sama dengan file |
| File yang sama diunggah lagi | 0 tap baru, 2.443 sudah ada |
| File asli pengguna (3 MB, 15.973 baris, 15-09 s.d. 15-12-2026) | Terbaca utuh; 336 ID dilewati karena data lokal hanya dummy; tidak ada yang tersimpan |
| Template `.xlsx` lama | Tetap jalan (1 tap EKO 16-12 07:45) |
| PHPUnit `ModuleTest` (filter attendance) | 2 test OK: xls dan xlsx, tamu, tanggal masa depan, hari terkunci, upload ulang, file bukan laporan mesin, ekstensi salah, file rusak |

Pembacaan file asli di server: 30.816 tap dalam 1,6 detik, memori puncak 171 MB.

## Perubahan field & kontrak data (untuk developer / AI)

- **Endpoint baru** `POST /hris-api/attendance/taps/machine`, hak sama dengan upload template (menu `/upload_attendance`, tombol Upload, data scope).
  - Body: `{"file": {"name": "<nama>.xls|.xlsx", "content": "<base64>"}}`, file maks 12 MB.
  - Jawaban: `{added, existing, days, skipped: {unknown, unknown_ids (maks 50), future, locked_days}}`.
  - 422 `FILE`: bukan workbook, kolom Personnel ID / First in Time / Last Out Time tidak ada, atau tanpa tap.
- Tap disimpan dengan `source = 'Upload'` (sama dengan template, jadi tap yang sama tidak tersimpan dua kali), detik dari mesin ikut, `device_code` = nama reader (maks 50 karakter), `location_code` kosong.
- `GET attendance/taps` kini juga mengirim `device_code`.
- `scripts/serve-hris.mjs`: batas body `POST /hris-api/attendance/taps/machine` 17 MB (path lain tetap 2 MB). **Production: bila ada proxy lain di depan HRIS, batas ukuran body-nya juga harus cukup.**
- Kode: `App\Services\Hris\TimeManagement\MachineAttendanceFile` (pembaca, PhpSpreadsheet yang sudah ada), `TimeController::uploadMachine` + `remakeDays`, FE `43-hris-modules.js` (`xAttMachine`).
- **Skema DB tidak berubah.**

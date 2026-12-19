# QA batas tanggal form cuti untuk cuti panjang (19-12-2026)

| Hal | Hasil |
|---|---|
| Permintaan | Cuti Naik Haji (45 hari) bisa diajukan penuh dalam satu pengajuan, di HRIS dan mobile ESS |
| Skema DB | **Tidak berubah** |
| Aplikasi | hris-backend, hris-web-frontend, api-ess, mobile ESS |

## Sebelum -> Sesudah

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Tanggal paling jauh | 30 hari ke depan untuk semua jenis | Tetap 30 hari. Jenis dengan jatah sendiri lebih dari 30 hari: 30 + 1,5 x jatah (haji 45 hari = 98 hari, melahirkan 90 hari = 165 hari). Dikali 1,5 karena yang dipilih hanya hari kerja |
| Cuti tahunan | 30 hari | Tetap 30 hari, berapa pun sisa saldonya |
| Ganti ke jenis dengan batas lebih pendek | Tidak ada pengaruh | Tanggal di luar batas dilepas, kalender kembali ke bulan terakhir yang boleh |
| HRIS: jumlah tanggal per pengajuan | Maksimal 62, jadi cuti melahirkan 90 hari ditolak | Maksimal 200; jatah per jenis tetap dicek ESS |

14 hari ke belakang tidak berubah.

## Test

| Test | Hasil |
|---|---|
| HRIS di layar: Cuti sampai 18 Jan 2027, Haji sampai 27 Mar 2027 | OK |
| HRIS: haji 45 hari (BIMA, 18 Jan - 19 Mar) dan melahirkan 90 hari (RINA, 18 Jan - 21 Mei) | Terkirim, lalu dibatalkan (372, 373) |
| HRIS dan mobile: pilih 10 Maret di Haji, ganti ke Cuti | Tanggal dilepas, kembali ke Januari |
| Mobile iPhone 17: Haji sampai 27 Mar, Cuti sampai 18 Jan | OK |
| `ActivityDaysAheadTest` 1, `HrisOnBehalfTest` 4, `LeaveOnceTest` 2, `LeaveRequestTest` 7, `flutter test` semua, `flutter analyze` folder leave | OK |

Pengajuan 45 hari belum dikirim dari mobile (hanya dari HRIS; API ESS-nya sama).

## Observasi

- Batas ini hanya di form. API ESS tidak membatasi tanggal ke depan, sama seperti sebelumnya.
- Haji yang berangkat lebih dari sekitar 1 bulan lagi baru bisa diajukan penuh saat sudah dekat.
- Kolom `mst_activity.kode_agama` hanya varchar(5) = satu agama. Memilih beberapa agama (dipisah `;`) gagal disimpan. Sudah begitu sebelumnya, tidak diubah.

## Perubahan field & kontrak data (untuk developer / AI)

- api-ess `GET leave_type` (dan `hris/leave_type`): field baru `days_ahead` (angka), dari `ActivityModel::daysAhead()`. Ikut diteruskan `GET hris-api/leave-request/{nik}` di `types`.
- Mobile `ModelLeaveType.daysAhead`; server lama tanpa field itu = 30 hari.
- `POST hris-api/leave-request/{nik}`: `date` maksimal 200 (sebelumnya 62).
- Tidak ada SQL dan tidak ada setting baru.

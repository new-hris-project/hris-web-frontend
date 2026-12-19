# QA jatah cuti: bulan masuk dan bulan keluar (A5-55, 19-12-2026)

| Hal | Hasil |
|---|---|
| Setting baru | Leave Policy › Working Month: Entry Date (15) dan Resignation Date (20) |
| Skema DB | **Tidak berubah**, tidak ada SQL |
| Aplikasi | hris-backend, hris-web-frontend, api-ess (mobile ikut lewat api-ess) |

Keputusan pengguna 19-12-2026: yang dihitung adalah **bulannya** (bukan saldo periode menjadi 0), dan jatah tahun berjalan karyawan yang keluar **dipotong**.

## Sebelum -> Sesudah

| Keadaan | Sebelum | Sesudah |
|---|---|---|
| Masuk tahun lalu | Bulan masuk dihitung bila masuk tanggal 15 ke bawah, angka tetap di kode | Sama, angkanya dari setting |
| Keluar di tengah periode | Jatah tetap penuh | Jatah x bulan kerja / 12. Bulan keluar dihitung bila keluar tanggal 20 ke atas |
| Karyawan aktif | - | Tidak berubah |

Contoh jatah 12 hari: keluar 25 Juni = 6 hari, keluar 10 Juni = 5 hari, keluar 10 Januari = 0.
Periode tahun sebelumnya yang masih berlaku tidak dipotong. Penyesuaian (Adjust Leave Entitlement) ditambahkan sesudah potongan. Karyawan yang masuk lagi tidak terpotong oleh tanggal keluar lama.
Jatah dihitung saat dibaca, jadi berlaku begitu termination di-Post dan kembali penuh bila di-Unpost.

## Test

| Test | Hasil |
|---|---|
| Banding kode lama dan baru, 192 karyawan periode 2026 | 190 sama; 2 berubah, keduanya sudah keluar (ANDI 8 Des dan WAHYU 1 Des: 15 jadi 14) |
| Setting diubah di layar ke 31 / 5 | DEWI (masuk 30-03-2025) 9 jadi 10, ANDI 14 jadi 15; dikembalikan ke 15 / 20 |
| Teks Leave Regulation mengikuti setting | OK |
| `CutiPlafonResignTest` 3, `HrisOnBehalfTest` 4, `LeaveGoldenTicketTest` 2, `LeaveUnpaidGoldenTicketTest` 4, `LeaveApprovalServiceTest` 6 | OK |
| `TimeEssTest` 4, `ApiPublicDataTest` 8, `PolicyTest` 3, `SeveranceEditorTest` 7 | OK |

Belum diuji: layar mobile ESS (angkanya dari service yang sama), dan Unpost termination (hanya dari cara hitungnya).

## Observasi

- **Pesangon (kode rekan, O-42) memakai saldo ini.** Cuti yang dibayarkan ikut turun; bila sudah memakai lebih dari jatah, saldo minus menjadi potongan.
- Termination yang baru Approved belum mengisi tanggal keluar, jadi hitungan pesangon di tahap itu masih memakai jatah penuh. Angka akhirnya benar sesudah Posted.

## Perubahan field & kontrak data (untuk developer / AI)

- `resources/hris/policies.json` `lv`: `entry_day`, `resign_day` (angka, 1-31, `PolicyController::RANGE`); bawaan 15 / 20 di `config/hris.php` `policy_default.lv`.
- API v1 `GET report-settings`: tambah `leave_entry_day`, `leave_resign_day`. Scope tetap `settings.report`, key tidak perlu diganti. api-ess memakai 15 / 20 bila field belum ada.
- api-ess `CutiPlafonService::sampaiKeluar()` + `monthDays()`; hris-backend `ESSTransaksiController::proses_generate_cuti` memakai `entry_day` yang sama.
- FE `111` (tab Working Month) dan `113` (teks Leave Regulation).

## Uji layar lanjutan (19-12-2026 malam)

| Test | Hasil |
|---|---|
| HRIS: terminasi MADE LESTARI UAT 9954656631, efektif 19-12-2026, Approve lalu Post (TRM/2026/0004) | Annual Leave Posting 12 -> 11 hari |
| HRIS: Unpost terminasi yang sama | Kembali 12 hari. Dokumennya lalu dibatalkan |
| Mobile iPhone 17: ANISA, tanggal keluar 19-12-2026 diisi sementara langsung di database lokal | 15 -> 14 hari; tanggal keluar sudah dikosongkan lagi |

Observasi: bila cuti yang sudah dipakai melebihi jatah sesudah dipotong, kartu periode di mobile menampilkan minus (ANISA: "-1 / 14 days"), sedangkan Available di atasnya 0. Tidak diubah.

# QA Debt Leave, cuti sekali saja, dan periode Leave requests (19-12-2026)

| Permintaan | Hasil |
|---|---|
| A5-54: boleh pinjam cuti atau tidak, dan maksimalnya, per perusahaan | Selesai: menu baru Leave Administration › Setup › Debt Leave |
| A5-48: cuti yang hanya boleh diambil sekali (Cuti Naik Haji) | Selesai: centang "Is Only Once" di Time Management › Activity |
| U-19: periode awal tab Leave requests | Selesai: 14 hari ke belakang s.d. 30 hari ke depan, bisa diatur di Leave Policy › Leave Requests |
| Skema DB | Berubah: 1 kolom baru `ess_master_api.mst_activity.is_only_once` |

## Sebelum -> Sesudah

1. **Debt Leave.** Sebelum: batas pinjam ada di tabel `mst_setting_cuti`, tetapi tidak ada layarnya. Sesudah: HR memilih Allow borrowing Yes/No dan Maximum days (1-60) per perusahaan aktif. "No" disimpan sebagai 0. Langsung dipakai mobile ESS dan Schedule Leave & Absence, karena keduanya menghitung lewat api-ess. Hari yang sudah dipinjam tidak berubah.
2. **Is Only Once.** Sebelum: cuti yang sama bisa diajukan berkali-kali. Sesudah: pengajuan kedua sejak tanggal masuk ditolak: "This leave can be taken only once during employment." (Indonesia: "Cuti ini hanya bisa diambil sekali selama masa kerja."). Yang ditolak atau dibatalkan tidak dihitung; yang masih pending dihitung. Berlaku juga dari HRIS.
3. **Periode Leave requests.** Sebelum: bulan berjalan. Sesudah: hari ini dikurangi 14 sampai hari ini ditambah 30. Angkanya di Leave Policy (0-180). Periode yang diganti user di layar tetap dipakai selama halaman tidak dimuat ulang. Tab Leave & absence records tidak berubah.

## Test

| Uji | Hasil |
|---|---|
| `TimeEssTest` (hris-backend): hak lihat/Edit, batas 1-60, perusahaan tidak aktif ditolak, audit, Leave Policy 181 ditolak | 3 test OK |
| `LeaveOnceTest` (api-ess, baru): kedua ditolak; boleh lagi sesudah reject/cancel; sebelum tanggal masuk tidak dihitung; tanpa centang bebas | 2 test OK |
| `LeaveGoldenTicketTest`, `LeaveUnpaidGoldenTicketTest`, `HrisOnBehalfTest` | 2 + 4 + 4 OK |
| Layar Debt Leave J05: isi "abc" ditolak; No -> sisa pinjam TEGUH, EKO, PUTRA jadi 0, FITRI (O01) tetap 3; Yes 3 -> kembali | OK |
| Layar Activity ACT009 dicentang, TEGUH mengajukan dua kali | pertama dibuat, kedua ditolak dengan pesan di form; sesudah dibatalkan bisa lagi |
| Leave Policy 7/45 -> periode 12-12-2026 s.d. 02-02-2027; 200 ditolak; dikembalikan 14/30 | OK |

Belum diuji: layar mobile ESS (aturannya diuji lewat API yang sama), SQL di MySQL 8.4.
Data uji: pengajuan TEGUH 369, 370, 371 sudah Canceled.

## Observasi

- **Cuti Naik Haji di data lokal berisi agama Hindu (AG004)**, sehingga karyawan Islam tidak melihatnya. Di lokal diganti Islam (AG005) dan dicentang Only Once. Data rekan dan production perlu dicek.
- **Form cuti (HRIS dan mobile) hanya membuka 14 hari ke belakang sampai 30 hari ke depan**, jadi Cuti Naik Haji 45 hari tidak bisa dipilih penuh dalam satu pengajuan, dan sisanya ditolak oleh Only Once. Sudah diperbaiki: `QA-BATAS-TANGGAL-CUTI-PANJANG-19-12-2026.md`.
- Leave Policy: bila server menolak angka, dialog "Not saved" muncul bersama toast "saved". Ini perilaku umum semua layar Policy (kode rekan), tidak diubah.

## Perubahan field & kontrak data (untuk developer / AI)

- `ess_master_api.mst_activity.is_only_once` tinyint(1) NOT NULL DEFAULT 0. SQL: `api-employee-self-service/database/sql/2026_12_19_activity_only_once.sql`. **Jalankan sebelum memakai kode ini**, kalau tidak simpan Activity gagal.
- `time-ess/ess_activity` (GET/POST/PUT) dan daftar tipe cuti api-ess ikut membawa `is_only_once`.
- api-ess `create_leave`: penolakan baru `domain.leave_only_once`; logika di `App\Services\LeaveOnceService`.
- HRIS baru: `GET hris-api/leave-debt?page=&limit=&search=` -> `{rows:[{company,name,allowed,max_days}],total,total_page,current_page}`; `PUT hris-api/leave-debt` `{company,allowed,max_days}` (hak Edit menu `/debt_leave`). Tabel `mst_setting_cuti` tidak berubah; model baru `SettingCutiModel` di hris-backend.
- Leave Policy (`policies/lv`): field baru `lr_back` dan `lr_ahead` (angka 0-180), bawaan 14 dan 30.
- File rekan yang ditambah isinya: `resources/hris/policies.json` (2 field) dan `PolicyController::RANGE` (2 batas).
- Frontend: `98`, `111`, `113`.

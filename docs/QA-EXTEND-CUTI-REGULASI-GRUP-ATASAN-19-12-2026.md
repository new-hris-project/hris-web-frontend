# QA Extend Annual Leave, regulasi per grup bisnis, cuti tanpa atasan (A5-52, A5-53, U-22, 19-12-2026)

| Hal | Hasil |
|---|---|
| A5-52 | Menu baru Leave Administration › Activities › Extend Annual Leave (`/leave_extend`) |
| A5-53 | Leave Regulation bisa untuk satu perusahaan atau untuk semua perusahaan sebuah grup bisnis |
| U-22 | Karyawan tanpa atasan tidak bisa mengajukan cuti/izin, dan diberi tahu untuk menghubungi HRD |
| Skema DB | **Berubah**: 1 kolom + 1 tabel di `ess_transaction_api` (`2026_12_19_leave_group_and_extension.sql`) |
| Aplikasi | hris-backend, hris-web-frontend, api-ess, mobile ESS |

## Sebelum -> Sesudah

| Keadaan | Sebelum | Sesudah |
|---|---|---|
| Masa berlaku cuti perlu diperpanjang | Tidak bisa di luar regulasi | Pilih karyawan (satu per satu atau semua dalam filter), periode, Extended Until, Description. Berlaku langsung di HRIS dan mobile |
| Perpanjangan salah | - | Edit, atau Delete (tanggal habis kembali ke yang lama). Riwayatnya tetap tersimpan |
| Regulasi cuti | Satu baris per perusahaan | Bisa per grup bisnis. Regulasi perusahaan sendiri menang; bila tidak ada yang berlaku, dipakai milik grupnya |
| Cuti tanpa atasan | Terkirim, lalu menunggu selamanya | Ditolak. Form HRIS dan mobile langsung menampilkan "hubungi HRD" |
| Batalkan cuti yang sudah disetujui, tanpa atasan | Permintaan batal menunggu selamanya | Ditolak dengan pesan yang sama. Cuti yang belum disetujui tetap bisa dibatalkan |

Aturan perpanjangan: harus sesudah tanggal habis sekarang, paling lambat 31 Desember tiga tahun sesudah tahun periode. Hanya perpanjangan terakhir yang bisa diubah atau dihapus. Tidak bisa dimundurkan melewati cuti yang sudah diambil. Hanya karyawan aktif dalam data scope.
Golden ticket cuti tetap bisa tanpa atasan, karena memang disetujui otomatis.
Regulasi dihitung saat dibaca: menambah regulasi grup langsung mengubah jatah periode yang sudah ada bagi perusahaan tanpa regulasi sendiri. Tanggal habisnya tidak berubah. Teks konfirmasi Delete diperbaiki karena sebelumnya menyebut sebaliknya.

## Test

| Test | Hasil |
|---|---|
| Layar: perpanjang 1 karyawan, validasi kosong dan lewat batas, Edit, Delete | OK; tanggal habis di Annual Leave Posting ikut berubah dan kembali |
| Layar: semua karyawan J05 (32) | 32 diperpanjang |
| Layar: 6 karyawan, 1 sudah lebih panjang | 5 diperpanjang, 1 dilewati dengan alasan |
| Layar: regulasi grup IT (17 hari), karyawan J27 tanpa regulasi sendiri | 18 jadi 17, kembali 18 sesudah dihapus |
| Generate 2027 (dibatalkan lagi): J27 lewat grup, J05 regulasi sendiri | 17 hari s.d. 30-06-2028; 15 hari s.d. 31-12-2028 |
| Form cuti HRIS, ANDI 9994385910 tanpa atasan | Pesan tampil, Submit mati, API menolak |
| Mobile iPhone 17, atasan ANISA dikosongkan sementara | Pesan tampil di form dan saat Submit; atasan sudah dikembalikan |
| api-ess: `LeaveExtensionTest` 4 (baru) dan 6 file test cuti lain | OK |
| HRIS: `LeaveExtensionTest` 3 (baru), `TimeEssTest` 5, `LeaveRequestTest` 7 | OK |
| Mobile: `flutter test` | OK |
| Data uji dikembalikan | 192 periode cuti sama persis dengan cadangan `~/hris-backup/sebelum-cuti-grup-20261219/` |

### Uji layar lanjutan (19-12-2026 malam)

| Test | Hasil |
|---|---|
| Mobile iPhone 17: periode ANISA diperpanjang di HRIS | Leave dashboard menampilkan "until 31 Dec 2027" |
| Mobile: batalkan cuti yang sudah disetujui, atasan dikosongkan sementara | Ditolak, pengajuan tidak berubah. Pesannya salah konteks ("leave cannot be requested"), **diperbaiki** menjadi "cuti ini belum bisa dibatalkan" (`leave_cancel_superior_missing`). Pesan baru dicek lewat API dan test, belum dilihat lagi di layar |
| HRIS: Edit regulasi grup FR 14 jadi 16 hari | Tersimpan sebagai versi baru; grup terkunci saat Edit |
| HRIS: C&B Proposal CAND2026120015 (B01, grup FR, tanpa regulasi sendiri) | Hari Cuti: kosong -> 14 -> 16 hari, kosong lagi sesudah regulasi dihapus |
| Data uji | Lima tabel cuti sama dengan cadangan `~/hris-backup/sebelum-uji-layar-20261219/`, kecuali jam ubah (`updated_at`) satu periode |

Belum diuji: SQL di MySQL 8.4.

## Observasi

- Koreksi absensi masih bisa diajukan tanpa atasan dan akan menunggu. Keputusan pengguna baru untuk cuti; belum diubah.
- Karyawan aktif tanpa atasan di lokal: 9994385910, 2026120001, 2026120002.

## Perubahan field & kontrak data (untuk developer / AI)

| Tempat | Perubahan |
|---|---|
| `trn_batas_plafon_cuti.kode_grup_bisnis` | varchar(10) NULL. Baris grup: `kode_perusahaan = ''` dan kolom ini terisi |
| `trn_plafon_cuti_extension` | tabel baru: `id_plafon`, `nik`, `exp_date_lama`, `exp_date_baru`, `description`, audit, `deleted_at/by`. Tanggal yang berlaku tetap `trn_plafon_cuti.exp_date` |
| `GET/POST/PUT time-ess/batas_plafon_cuti` | + `kode_grup_bisnis` (dan `nama_grup_bisnis` di respons). Isi perusahaan ATAU grup; tidak bisa diganti saat Edit |
| `GET hris-api/time-ess-business-groups` | baru: `[{kode, nama, companies}]` |
| `hris-api/leave-extension` | baru: `GET ?page&limit&search`, `GET /periods?year&company&location&search`, `POST {year, all, employee_no[], until, description}` -> `{extended, skipped[]}`, `PUT /{id}`, `DELETE /{id}` |
| api-ess `POST hris/leave_periods`, `leave_extensions`, `leave_extend`, `leave_extension_change`, `leave_extension_delete` | baru, hanya `X-Service-Key` |
| api-ess `GET leave_type` | + `superior_missing` (bool) per baris |
| api-ess `create_leave`, `cancel_leave` | tolak dengan `code: superior_missing` |
| Scope `TrnBatasPlafonCutiModel::forCompany()` | urutan perusahaan lalu grup; harus sama di hris-backend dan api-ess |

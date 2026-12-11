# QA LegacySync: atasan, posisi karyawan, dan kota besar — 11-12-2026

Permintaan pengguna (11-12-2026): tambahkan penyalinan dua data yang dibaca aplikasi lain tetapi belum diisi LegacySync:
- `mst_biodata.nik_superior_01/02` (atasan karyawan)
- `hr_transaksi_2026.trn_riwayat_posisi` (posisi karyawan)

Konsep LegacySync lain (hapus lalu isi ulang tiap tabel) **tidak diubah**; perbaikan konsep masih didiskusikan pengguna dengan rekan.

## Ringkasan

| # | Perubahan | Hasil |
|---|-----------|-------|
| L1 | `mst_biodata.nik_superior_01` = atasan karyawan di HRIS (`employees.manager_employee_id`) | OK |
| L2 | `mst_biodata.nik_superior_02` = atasan dari atasan itu | OK |
| L3 | `trn_riwayat_posisi` diisi satu baris per karyawan: kotak (`trn_posisi`) karyawan | OK |
| L4 | Temuan: kotak `trn_posisi` yang dibuat langsung di database lama hilang setiap sync | Catatan (tidak diubah) |
| L5 | Kota besar Business Trip (`mst_kota.is_kota_besar`, `tampil_regional`) tidak lagi hilang saat sync: isian baru di master City HRIS + pengisian awal dari data lama | OK |
| L6 | Uji salinan semua tabel yang ditimpa LegacySync (lihat bagian "Uji salinan") | OK |

## Sebelum → Sesudah

**L1/L2 Atasan**
- Sebelum: `mst_biodata` diisi ulang tanpa kolom atasan. Dengan `HRIS_LEGACY=on`, setiap 5 menit atasan semua karyawan menjadi kosong, sehingga approval cuti, dinas dan medical ESS berhenti, dan My Team MSS kosong.
- Sesudah:
  - `nik_superior_01` = karyawan yang menjadi atasan di HRIS.
  - `nik_superior_02` = atasan dari atasan itu.
  - Kosong bila tidak ada atasan, atasannya diri sendiri, atau `02` sama dengan `01`.
- Dasar aturan `02`: di data lama lokal, 156 dari 156 baris `nik_superior_02` berisi atasan dari `nik_superior_01`. ESS memakai keduanya sebagai penyetuju dan untuk membangun tim (`BaseController`, `GeneralController`, `PendingApprovalService`, `SyncController`).
- Atasan HRIS cocok dengan `nik_superior_01` data lama untuk 189 dari 189 karyawan yang punya atasan.

**L3 Posisi**
- Sebelum:
  - `trn_riwayat_posisi` tidak ditulis siapa pun sejak HRIS baru (lokal 0 baris).
  - ESS `PositionName` (nama jabatan di MSS, approval, email, IDP/Talent) dan api-users-new tidak menemukan jabatan karyawan.
- Sesudah: satu baris per karyawan.
  - `id` = id karyawan HRIS, `nik`, `id_posisi`, tanggal sama dengan riwayat lain (`tanggal_awal` = start/join, `tanggal_akhir` = resign, `tanggal_akhir_kontrak`).
  - Urutan pemilihan `id_posisi`:
    1. kotak terbaru karyawan di struktur organisasi final (`trn_struktur_organisasi` → `mst_struktur_organisasi_detail.id_trn_posisi`, yang belum berakhir), **asal kotak itu ada di master HRIS `/trn_posisi`**
    2. kotak aktif dengan jabatan + department + lokasi karyawan
    3. jabatan + department
    4. jabatan saja
  - Tidak cocok sama sekali: tidak ada baris.

**L4 Temuan (tidak diubah)**
- LegacySync menulis ulang `trn_posisi` dari master HRIS. Kotak yang dibuat langsung di database lama hilang setelah sync, dan slot struktur yang memakainya merujuk ke kotak yang tidak ada.
- Di lokal ada 3 kotak seperti itu (36486, 36488, 36489), dibuat skrip data uji `om-dummy.php` dan sejenisnya untuk slot 577, 17, 578.
- Di production, kotak dibuat lewat master HRIS sehingga aman. Yang berisiko hanya kotak yang dibuat langsung di database lama (skrip, aplikasi lama).
- Ini masuk diskusi perbaikan konsep LegacySync.

**L5 Kota besar (permintaan pengguna 11-12-2026, setelah diskusi LegacySync)**
- Sebelum:
  - Master City HRIS (`/kota`) hanya punya Province, Code, Name, BPJS TK Location Code. Kolom lama `mst_kota.is_kota_besar` dan `tampil_regional` tidak ada di HRIS; aplikasi HRIS lama juga tidak punya form untuknya (diisi langsung di database).
  - LegacySync menulis ulang `mst_kota` dari HRIS, sehingga semua kota kembali ke nilai bawaan (`is_kota_besar` = 0, `tampil_regional` = 1).
  - Akibat: Business Trip (`DinasRuleService`, `HrMasterController::get_kota` `area`) menolak semua trip Domestic National dan International (hanya ke kota besar), dan HR tidak punya tempat untuk mengisinya lagi.
- Sesudah:
  - Form City HRIS punya "Big City (Business Trip)" dan "Show for Regional Trip" (Yes/No); kolom daftar + detail "Big City" dan "Regional Trip".
  - LegacySync menulis Yes/No HRIS menjadi 1/0. Kota yang belum punya jawaban di HRIS memakai nilai tabel lama (bukan nilai bawaan), jadi tidak ada yang hilang walau langkah pengisian awal terlupa.
  - Perintah sekali jalan `php artisan hris:legacy-city-flags [--dry]`: mengisi kedua isian dari `mst_kota` lama untuk kota HRIS yang belum punya jawaban; jawaban yang sudah ada di HRIS tidak diubah. Satu baris audit (`user_code` system, route `/kota`). Dijalankan lagi = 0 kota.
  - Lokal: dijalankan, 2138 kota terisi; kota besar JAKA, KLUMPUR, MEDAN, SIN (dari skrip uji BT).

## Uji salinan (L6)

LegacySync + LegacyDetailsSync dijalankan terhadap **salinan** semua tabel yang ditimpa (database lama asli tidak disentuh, salinan dihapus lagi), lalu dibandingkan kolom per kolom dengan aslinya.

| Tabel | Yang terjadi | Penilaian |
|---|---|---|
| `mst_kota` | sebelum L5: `is_kota_besar` 4 kota kembali 0. Sesudah L5: tidak ada yang hilang; hanya perubahan yang memang dibuat di HRIS | OK |
| `mst_biodata` | +2 karyawan baru dari HRIS; `nik_superior_01` FITRI kosong (di HRIS tanpa atasan); 1 `tanggal_resign` mengikuti HRIS | benar (HRIS sumber) |
| `trn_riwayat_detail_perusahaan`, `_tipe_karyawan`, `_tingkat_jabatan` | +2 baris; 1 baris berubah mengikuti HRIS; tidak ada riwayat terpotong (lokal 1 baris per karyawan) | benar |
| `trn_posisi`, `trn_department` | 3 + 1 baris yang hanya ada di database lama hilang (3 dari skrip uji, L4) | aman di lokal; cek di production |
| 19 master lain, `trn_hari_libur`, `trn_detail_perusahaan`, `mst_talent_request_rule`, keluarga, pendidikan, kartu, pengalaman, kontak darurat | tidak berubah | OK |
| `mst_biodata.nomor_npwp` | lokal semua berisi nilai bawaan kolom `'1'` (bukan NPWP asli); tetap `'1'` | OK di lokal; cek isi production |

Siapa yang menulis tabel-tabel itu (dicek di kode): ESS, api-users-new, portal, login kandidat, psikotes tidak ada. Kode HRIS lama di hris-backend (`EmployeeController`, `HRMasterInputController`, `HRTransaksi*Controller`, `SystemOrgController`, `TalentRequestRuleController`) menulis semuanya, tetapi rutenya tertutup di HRIS baru. Attendance Correction Setting (Time ESS) menyimpan ke `ess_master.mst_setting_attendance`, bukan `mst_perusahaan`.

## Matriks test

| # | Skenario | Hasil |
|---|----------|-------|
| 1 | Rantai atasan B1 ← B2 ← E1 ← E2: E1 = (B2, B1), E2 = (E1, B2), B2 = (B1, kosong); B1 atasan diri sendiri = kosong | OK (`LegacySyncTest`) |
| 2 | Atasan diganti di HRIS → sync berikutnya mengikuti | OK |
| 3 | Kotak dari struktur didahulukan walau jabatan berbeda (B2) | OK |
| 4 | Kotak terbaru di struktur tidak ada di HRIS → kotak berdasarkan jabatan (E1) | OK |
| 5 | Kotak nonaktif dilewati; jabatan + department + lokasi dipilih | OK |
| 6 | Penempatan struktur yang sudah berakhir diabaikan; jabatan tanpa kotak = tanpa baris (B1) | OK |
| 7 | Struktur organisasi tidak ditulis (S1) | OK |
| 8 | Salinan database lama lokal (bukan aslinya): sync 0,8 dtk, 194 karyawan, 194 posisi | OK |
| 9 | Di salinan: query ESS `PositionName` memberi nama jabatan untuk semua karyawan aktif (192/194; 2 sisanya sudah resign), sama dengan jabatan HRIS | OK |
| 10 | Di salinan: atasan 01 sama dengan data lama untuk 191/192; beda 1 = FITRI, atasan dummy diisi manual di database lama, di HRIS tanpa atasan (HRIS sumber utama) | OK |
| 11 | Tabel struktur di salinan tidak berubah (196/197 baris) | OK |
| 12 | `hris:legacy-city-flags --dry`: hanya menghitung (MDN belum berubah) | OK (`LegacySyncTest`) |
| 13 | Pengisian awal: kota tanpa jawaban diisi dari tabel lama; jawaban HRIS (SBY `No`, BDG `Yes`) tetap; kota baru yang tidak ada di tabel lama dilewati; versi +1; audit `system`; dijalankan lagi = 0 | OK |
| 14 | Sync: Yes/No → 1/0; kota tanpa jawaban memakai nilai tabel lama; kota baru tanpa jawaban = nilai bawaan | OK |
| 15 | Lokal: `hris:legacy-city-flags` → 2138 kota, kota besar JAKA, KLUMPUR, MEDAN, SIN; dijalankan lagi = 0 | OK |
| 16 | Layar City (uatadmin): kolom Big City + Regional Trip, detail, form Yes/No; Medan Krio diubah ke Yes → tersimpan (`is_kota_besar` Yes), lalu dikembalikan ke No | OK |
| 17 | Uji salinan sesudah L5: `mst_kota` tanpa kolom yang hilang; perubahan Medan Krio (0→1) ikut tersalin | OK |
| 18 | Test lain: `MasterTest` 11, `TripTest` 1, `BusinessTripTest` 5, `RecruitmentBridgeTest` 4, `EmployeeTest` 11 OK. `NewEmployeeTest` 9 gagal juga tanpa perubahan ini (aturan penomoran NIK, bukan regresi) | OK |

Test: `LegacySyncTest` 4 OK (37 assertion), `OrganizationTest` 3 OK. Database salinan uji sudah dihapus; database lama lokal asli tidak disentuh. Lokal tetap `HRIS_LEGACY=off`.

## Skema DB

Tidak berubah. Kolom `nik_superior_01/02`, tabel `trn_riwayat_posisi`, dan kolom `mst_kota.is_kota_besar`/`tampil_regional` sudah ada di database lama. Isian kota besar HRIS disimpan di JSON `master_records.data` (tanpa kolom baru).

## Perubahan field & kontrak data (untuk developer / AI)

- `App\Services\Hris\Bridge\LegacySync::run()`:
  - `{hr_master}.mst_biodata` + `nik_superior_01`, `nik_superior_02` (NIK; null bila tidak ada).
  - Tabel baru yang ditulis: `{hr_transaksi}.trn_riwayat_posisi` (`id` = `employees.id`, `nik`, `id_posisi` = id `trn_posisi`, `tanggal_awal`, `tanggal_akhir`, `tanggal_akhir_kontrak`).
  - Cara tulis sama dengan tabel lain (hapus lalu isi ulang, foreign key check dimatikan).
- `employees()` membaca juga `manager_employee_id`.
- Metode baru `positions($m, $t, $orgPositions)`: membaca struktur final dari koneksi lama (read-only); bila tabel struktur tidak ada, hanya pencocokan jabatan.
- Aplikasi pembaca yang terdampak (tanpa perubahan kode):
  - api-employee-self-service: `PositionName`, `SyncController`, `TeamController`, approval/notifikasi atasan, `PendingApprovalService`, IDP/Talent resource.
  - api-users-new: `TrnRiwayatPosisiModel`.
- **Master City `/kota` (`resources/hris/schema.json`)**: field baru `is_kota_besar` dan `tampil_regional`, tipe `bool` (`Yes`/`No`, tidak wajib). Disimpan di `master_records.data`. API master HRIS (`MasterController`, validasi `FieldRules` tipe `bool`) menerima dan mengirim keduanya.
- FE `prototype/server/98-hris-bt-master.js`: `CFG['/kota']` + form "Big City (Business Trip)#is_kota_besar:bool", "Show for Regional Trip#tampil_regional:bool"; kolom "Big City", "Regional Trip".
- `LegacySync`: `mst_kota.is_kota_besar`/`tampil_regional` = `Yes` → 1, `No` → 0, kosong → nilai `mst_kota` lama (metode baru `oldCityFlags($m)`; bila kolom lama tidak ada, nilai bawaan).
- Perintah baru `hris:legacy-city-flags {--dry}` (`App\Console\Commands\HrisLegacyCityFlags`): sekali sebelum `HRIS_LEGACY=on`; dicatat di `CATATAN-SETTING-PRODUCTION.txt` no. 7.
- `LegacySyncTest::tearDown` mengosongkan `employees.manager_employee_id`: test atasan meninggalkan karyawan yang saling menunjuk, yang membuat pembersihan `employees` di test berikutnya gagal (foreign key).


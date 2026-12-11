# QA LegacySync: atasan dan posisi karyawan — 11-12-2026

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

Test: `LegacySyncTest` 3 OK, `OrganizationTest` 3 OK. Database salinan uji sudah dihapus; database lama lokal asli tidak disentuh. Lokal tetap `HRIS_LEGACY=off`.

## Skema DB

Tidak berubah. Kolom `nik_superior_01/02` dan tabel `trn_riwayat_posisi` sudah ada di database lama.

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

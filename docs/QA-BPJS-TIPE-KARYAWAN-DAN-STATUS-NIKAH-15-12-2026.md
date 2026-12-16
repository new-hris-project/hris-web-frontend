# QA: BPJS/KPP per tipe karyawan di C&B Proposal, dan cek Belum Nikah dengan pasangan (15-12-2026)

Menyamakan Recruitment dengan dua aturan baru tim HRIS (15-12): Members KPP / BU BPJS per Employee Type (termasuk "Not registered"), dan New Employee menolak karyawan Belum Nikah yang punya suami/istri.

## Ringkasan

| No | Hal | Status |
|---|---|---|
| 1 | C&B Proposal dan Onboarding memakai tipe karyawan PTK/offer saat mencari KPP, NPP BPJS TK, NPP BPJS Kesehatan | Selesai, diuji |
| 2 | Web-career menolak kirim form lamaran bila Belum Nikah tetapi ada suami/istri | Selesai, diuji di layar |
| 3 | Confirmation Data memberi peringatan + tombol Perbaiki data, Pass ditahan | Selesai, diuji di layar |

Skema database **tidak berubah**.

## Sebelum → Sesudah

1. **BPJS per tipe karyawan**
   - Sebelum: portal tidak mengirim tipe karyawan, jadi Magang "Not registered" tetap dihitung memakai iuran BPJS Kesehatan di proposal, padahal HRIS menyimpannya tanpa BPJS Kesehatan.
   - Sesudah: iuran karyawan dan premi perusahaan BPJS Kesehatan = Rp 0 (PPh ikut menyesuaikan), proposal tetap bisa dihitung dan dikirim, ada catatan di sheet, "Detail membership" menampilkan "Tidak didaftarkan", dan bagian BPJS Kesehatan tidak dikirim saat Pass.
   - Versi proposal yang dihitung sebelum aturan berubah ditandai "isian berubah: BPJS Kesehatan" dan perlu dihitung ulang. Angkanya tidak diubah otomatis.
   - Onboarding memakai tipe yang dikirim ke HRIS (Permanent dengan masa percobaan = `PBT`); proposal memakai tipe PTK.
   - Ringkasan C&B Proposal menulis "Tidak didaftarkan" (bukan "No mapping" merah), dan offering yang sudah Passed tidak lagi ditandai "Tidak valid, buat versi baru" bila setting HRIS berubah sesudahnya.
   - **Aturan Magang belum ada** (permintaan pengguna 15-12): kotak peringatan di C&B Proposal + tombol "Buka BU BPJS Kesehatan" (user tanpa akses menu melihat petunjuk minta admin), dan **Send to VP HR ditolak** sampai aturannya dibuat. Tombol "Buka ..." juga muncul untuk KPP, BPJS TK, dan template PPh.
2. **Belum Nikah + suami/istri**
   - Sebelum: form bisa dikirim; penolakan baru muncul di HRIS saat Pass.
   - Sesudah: tombol Kirim form mati dengan penjelasan, dan API portal juga menolak. Duda, Janda, dan Nikah tidak terpengaruh.
   - Confirmation Data: Employee Profile dan Family merah, kartu "Pass belum bisa", tombol **Perbaiki data** (status dari profil) atau **Perbaiki data KTP** (status dari dokumen KTP yang disetujui, karena data itu yang dikirim). Pass membuka panel ini.

## Matriks test

| Test | Hasil |
|---|---|
| HRIS `ApiPublicDataTest` (di atas kode rekan `1a30a60`): tipe Magang → `not_registered`; tipe lain / tanpa tipe → NPP biasa | 8 OK |
| HRIS `PlacementCheckTest`, `NewEmployeeTest`, `RecruitmentPortalTest` | 6, 14, 11 OK |
| Portal unit test (baru: hitungan tanpa BPJS Kesehatan) | 136 OK |
| Hitung CAND2026120006 (MGN): iuran -44.000 → 0, premi 176.000 → 0, nett 4.524.000 → 4.568.000, proposal lengkap | OK (jawaban HRIS disimulasikan) |
| Hitung CAND2026120008 (PMN): semua angka sama sebelum dan sesudah | OK |
| Web-career `/portal/form`: Belum Nikah + istri → tombol mati + pesan; Nikah dan Duda → tombol aktif | OK (CAND2026120014, data dikembalikan, checksum sama) |
| `POST portal/submit` langsung → 422 `unmarried_with_spouse` | OK |
| Confirmation Data sumber profil dan KTP, tombol membuka form yang benar, Pass tertahan | OK (respons disimulasikan di browser uji) |
| Portal mendeteksi konflik dari data KTP | OK (transaksi di-rollback) |

### Uji penuh nomor 1 dengan kode rekan (15-12 malam)

Server lokal 3389/3390 sudah memuat `origin/full-api` (`1a30a60` / `40b4663`). Aturan "Not registered" untuk MGN di J05 dipasang sementara lewat API admin, lalu dikembalikan (isi setting sama dengan semula).

| Test | Hasil |
|---|---|
| CAND2026120006 (MGN): iuran dan premi BPJS Kesehatan 0, nett 4.568.000, Detail membership "tidak terdaftar", `bpjs_kes` tidak dikirim | OK |
| CAND2026120008 (PMN) | OK, tidak berubah (nett 8.494.056) |
| New Employee HRIS menerima kiriman magang: `is_member` = No, alasan = alasan dari aturan (transaksi di-rollback; nomor KTP dan rekening diganti karena kandidat sudah pernah dikirim) | OK |
| Tanpa aturan: anggota dengan NPP J05-0001 seperti sebelumnya | OK |

## Perubahan field & kontrak data (untuk developer / AI)

- **API v1 HRIS** `POST payroll/memberships`: input opsional `employee_type_code`; `errors.bpjs_health` bisa `not_registered` (`bpjs_health` = `null`). Tanpa input itu perilaku sama seperti sebelumnya.
- **Portal** `PayrollRates::{memberships,nppTk,kpp,nppKes}` + parameter `$type`; `kesTidakTerdaftar()` baru; `forCalc()` menerima `kode_bpjs_kes` null = tidak didaftarkan.
- **Portal** `GET cnb-proposals/options`: `bpjs_kes_tidak_terdaftar` (bool); `membership.bpjs_template` dan `membership.bpjs_npp` bisa `{tidak_terdaftar: true}`.
- **Portal** `hasil.sumber.bpjs_kes_tidak_terdaftar`, `sheet.info.bpjs_kes_tidak_terdaftar` (bool); `sheet.info.warnings[]` jenis `bpjs_kes_tidak_terdaftar`.
- **Portal** payload New Employee: `bpjs_kes` tidak dikirim bila tipe tidak didaftarkan (alasan di `dilewati`).
- **Portal** `POST portal/submit`: 422 `data.reason = unmarried_with_spouse`, `data.missing = []`.
- **Portal** `GET onboardings/{id}/hris-preview`: `pasangan_belum_nikah` = `null` atau `{nama, relasi, sumber: ktp|profil}`.
- **web-career** teks baru `portal.form.unmarriedWithSpouse` (ID, EN).
- File FE HRIS: `91`, `92`, `94`.
- **Bridge HRIS** `POST hris-bridge/recruitment_placement_check`: masalah baru `kode = bpjs_kes_magang` (tipe `MGN` atau tipe bernama "Magang" tanpa kombinasi "Not registered" yang cocok). Portal meneruskan apa adanya di `cek-penempatan` dan penolakan 422 `penempatan_belum_lengkap`. Test `PlacementCheckTest` 6 OK.
- **Data lokal:** aturan "Not registered" MGN, semua perusahaan, alasan BKR05, dibuat di BU BPJS Kesehatan › Members. **Production wajib membuat aturan yang sama** sebelum merekrut Magang.
- Test `DevelopmentTest` (hris-backend): nama database `talent_development` → `talent_development_api` (2 test gagal karena membaca DB lama; sekarang 4 OK).

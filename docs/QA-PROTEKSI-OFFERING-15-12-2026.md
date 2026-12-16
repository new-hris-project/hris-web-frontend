# QA Proteksi penempatan di tahap Offering (15-12-2026)

Permintaan pengguna saat UAT: CAND2026120015 (B01/KB01) lolos Offering dan sudah disetujui kandidat, tetapi ditolak HRIS di Onboarding karena setting B01 belum lengkap. Kekurangan itu harus ketahuan di Offering.

## Ringkasan

| Hal | Hasil |
|---|---|
| Simpan penempatan | Template gaji milik perusahaan lain ditolak dan tidak muncul di pilihan |
| Halaman Offering | Kotak peringatan berisi setting HRIS yang belum cocok dan menu untuk mengaturnya |
| Send to VP HR | Ditolak (422) selama masih ada yang kurang; 502 bila HRIS tidak bisa ditanya |
| Skema DB | Tidak berubah |
| Commit | Belum |

## Sebelum → Sesudah

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Template gaji | Perusahaan tanpa daftar template (C&B Proposal Settings) boleh memakai semua template, termasuk milik perusahaan lain | Hanya template tanpa perusahaan atau milik perusahaan itu |
| Department, posisi, KPP, BPJS, template PPh, akses data | Baru dicek di Onboarding | Dicek di Offering dan saat dikirim ke VP HR |

Cek akhir HRIS saat Pass Onboarding tetap ada.

## Perubahan field & kontrak data (untuk developer / AI)

- **HRIS bridge baru** `POST hris-bridge/recruitment_placement_check` (token bridge yang sama dengan `new_employee_form`). Body: `kode_perusahaan`, `kode_lokasi_payroll`, `kode_tingkat_jabatan`, `kode_template_gaji`, `tanggal_berlaku` (Y-m-d) wajib; `kode_lokasi`, `kode_department`, `kode_posisi`, `kode_tipe_karyawan[]` opsional. Jawaban `{success, data:{problems:[{kode, bagian, pesan, menu}]}}`; tidak menyimpan apa pun.
  - `kode`: `ptk`, `akses`, `lokasi_payroll`, `department`, `posisi`, `template_perusahaan`, `template_members`, `kpp`, `bpjs_tk`, `bpjs_kes`, `pph`.
  - Kode: `App\Services\Hris\Recruitment\PlacementCheck`. Aturan mengikuti `NewEmployeeService::job()`, `salary()`, `mappings()`; membership memanggil `Membership` langsung. Bila aturan New Employee berubah, samakan di sini.
  - `akses` memakai Data Scope pengguna yang sedang login.
- **Portal baru** `GET candidates/{kode}/cnb-proposals/cek-penempatan` (hak `recruitment_cnb_proposal.create`): `{ran, message, problems}`.
- **Portal** `POST candidates/{kode}/cnb-proposals/{versi}/submit`: 422 `data.reason = penempatan_belum_lengkap` + `data.problems`; 502 bila HRIS tidak terjangkau.
- **Portal** `PayrollRates::companyTemplates()` / `templateBelongsToCompany()` menyaring `kode_perusahaan` template (master v1 `salary-templates`).
- Tipe PMN dikirim sebagai `PMN` dan `PBT` (masa percobaan); cukup salah satu cocok dengan Salary Template › Members.

## Matriks test

| Kasus | Hasil |
|---|---|
| 7 kandidat uji dengan penempatan lengkap (J05 dan B01) | Tidak ada temuan |
| Kandidat tanpa penempatan | Tidak dicek, tanpa pesan |
| Kirim ke VP HR, setting lengkap (transaksi di-rollback) | 200 |
| Kirim, lokasi payroll OF01-01 (transaksi di-rollback) | 422: department, KPP, BPJS TK |
| Kirim, HRIS tidak terjangkau (transaksi di-rollback) | 502 |
| `recruiter2.uji` membuka `cek-penempatan` | Ditolak (tidak punya hak C&B) |
| Layar: kotak peringatan + Cek lagi | Tampil (jawaban server disimulasikan di browser, karena tidak ada offering yang masih terbuka) |
| `PlacementCheckTest` (baru) | 4 OK |
| `RecruitmentBridgeTest` | 4 OK |
| Portal `tests/Unit`, termasuk `CnbPlacementCheckTest` (baru) | 132 OK |

Belum diuji lewat layar: memilih template milik perusahaan lain (di data lokal tidak ada lagi template seperti itu; aturannya diuji di unit test).

## Data uji lokal yang ditambah

KPP Members `565.9-7011` untuk B01/KB01, BU BPJS Kesehatan Members `B01-0001`, Department by Location `770301040000000|KB01`, TGUJI berlaku untuk semua perusahaan, UJI-PAYROLL ditambah B01.

# QA full-api: portal rekrutmen membaca karyawan dan master umum dari API HRIS (11-12-2026)

Branch `full-api`, worktree `full-api/hris-ess-recruitment/api-portal-recruitment` (belum di-commit).
Cakupan, sesuai keputusan pengguna ("Ya, kerjakan dulu"):

- (a) nama, email, dan atasan karyawan
- (b) master umum

Yang berhubungan dengan bagian rekan menunggu kabar rekan: SO, payroll C&B, master yang belum ada di API, dan `inisial` perusahaan.

## 1. Ringkasan

| Bagian | Hasil |
|---|---|
| Nama/email/atasan karyawan (`mst_biodata`) | Pindah ke `GET /hris-api/v1/employees` (kunci API `portal`). Sisa 1 tempat yang join ke SO (menunggu rekan). |
| Validasi NIK karyawan (`Rule::exists(mst_biodata)`) | 10 request → `App\Rules\HrisEmployeeExists`, pesan sama. |
| Master umum (20 master) | Pindah ke `GET /hris-api/v1/masters/{name}`; 40 validasi `Rule::exists` → `App\Rules\HrisMasterExists`; dropdown dan nama di layar/surat lewat `App\Support\HrisMasters`. |
| Banding `main` (:8100) vs full-api (:8212), 91 rute GET | 89 sama persis. 2 beda karena data (lihat 4). |
| PHPUnit portal | Unit 129 OK. 8 error `ExampleApiTest` sudah ada sebelumnya (butuh DB migrasi). |
| Skema DB | **Tidak berubah.** Tidak ada tabel/DB baru (cache = Laravel cache, 5 menit). |

## 2. Sebelum → Sesudah

| # | Sebelum | Sesudah |
|---|---|---|
| P1 | Nama orang di 25+ layar dibaca langsung dari `hr_master_2026.mst_biodata`. Ini mencakup pemohon/recruiter/assigned/digantikan/cancel/OD di PTK, approver PTK, riwayat PTK, reviewer screening, pembuat C&B, riwayat C&B Approval, pengirim offering, interviewer, penilai, penanda tangan surat, dan pengunggah internal equity. | `HrisPeople::names()/name()`: `GET employees?q=<nik>&status=all`, cocok persis `employee_no`, beberapa NIK dipanggil paralel, cache 5 menit (batas kontrak). |
| P2 | Pemilih karyawan `GET /karyawan/dropdown`: SQL karyawan yang belum resign, urut nama. | `HrisPeople::active()` (semua karyawan `status=active`, cache 5 menit), lalu filter/urut di portal. Keluaran sama `{nik, nama, email_kantor}`. |
| P3 | `GET /atasan/dropdown`: `mst_biodata.nik_superior_01/_02`. | `superior_1/superior_2` dari API HRIS. Atasan yang sudah resign tetap disaring. |
| P4 | Email recruiter dan interviewer, serta atasan recruiter (surat MCU) dari `mst_biodata`. | `office_email`, `superior_1` dari API. |
| P5 | `Rule::exists('hr_master_2026.mst_biodata','nik')` (recruiter wajib belum resign). | `new HrisEmployeeExists($employedOnly)`. Pesan kustom `<field>.exists` milik request tetap dipakai (trait `KeepsExistsMessage`). |
| P6 | 40 validasi `Rule::exists('hr_master_2026.mst_<master>','kode')` (+`where aktif/is_ptk`). | `new HrisMasterExists('mst_<master>', [kolom => nilai])`. |
| P7 | Daftar pilihan portal (`/portal/masters`, `/candidate-masters`, `/provinsi`, `/posisi`, `/posisi/dropdown`, `/lokasi/dropdown`, `/tipe-karyawan/dropdown`, pencarian kota/institusi). | `HrisMasters::list()`: aktif, urut nama tanpa beda huruf besar/kecil, cari "mengandung" (seperti LIKE). Tipe PTKP dan kecamatan tetap dari tabel lama (belum ada di API). |
| P8 | Nama master di surat offering/kontrak/MCU, C&B proposal/approval, CPDC, preview HRIS, alamat kandidat, screening, kota tanda tangan. | `HrisMasters::any()` (API bila master ada di API, selain itu tabel lama). |
| P9 | Rentang level jabatan (C&B), grup level, `check_so`, `bulan` tipe karyawan, durasi probation. | Dari API (`level_start/level_end`, `kode_jl_group`, `check_so`, `bulan`). |
| P10 | Recruitment SLA: join `mst_lokasi`. Lokasi baru ditambahkan dari tabel lama. | Nama dan lokasi baru dari API. Paginasi dan pencarian tetap di tabel SLA portal. |
| P11 | Relasi model `BiodataModel`, `ProvinsiModel`, `PosisiModel` (tidak dipakai). | Dihapus beserta modelnya. |

## 3. Matriks test

| # | Uji | Hasil |
|---|---|---|
| T1 | Banding isi master API vs tabel lama (20 master, kolom demi kolom). | Sama setelah nama di-trim dan flag Yes/No → 1/0. Kolom yang tidak ada di API lihat 4. |
| T2 | `HrisPeople` nama/email, NIK tak dikenal, pencarian. | OK |
| T3 | `HrisEmployeeExists` + pesan kustom (`nik_recruiter.exists`) dan wildcard `users.*`. | OK, pesan sama dengan sebelumnya. |
| T4 | Banding 91 rute GET portal `main` vs full-api (via kunci internal HRIS + `X-Hris-Keys`): daftar, detail kandidat, PTK, vacancy, shortlist, C&B, offering, onboarding (+ preview HRIS, surat), MCU, interview, template, dashboard, master portal, CPDC. | 89 sama, 2 beda data (O1). Sempat 2 bug (filter `list` dipanggil `when`, CPDC sumber kandidat), sudah diperbaiki dan dites ulang. |
| T5 | PHPUnit portal | Unit 129 OK. |

## 4. Observasi

- **O1** `karyawan/dropdown`: full-api tidak memuat ANDI KUSUMA DUMMY (di HRIS sudah resign 08-12) dan memuat 2 karyawan baru (2026120001, 2026120002). Ini benar menurut HRIS; `mst_biodata` lama tidak diperbarui karena LegacySync mati. Urutan dan field sama.
- **O2** Pemilih karyawan memuat semua karyawan aktif dari API, cache 5 menit. Pencarian API (`q`) diurutkan menurut NIK dan dibatasi `per_page`, padahal layar butuh urut nama. Kalau API nanti punya `sort=name`, pemilih bisa pakai `q` langsung.
- **O3** Kolom tabel lama yang tidak ada di API dan tidak dipakai portal: `mst_kota.is_province_level`, `mst_institusi_pendidikan.alamat`, `mst_tipe_karyawan.is_umr`, `mst_grup_bisnis.kode_unit_bisnis`.
- **O4 Masih di DB lama (menunggu rekan):**
  - SO: `TalentRequest::query()` (join slot/posisi/department/lokasi), `OrgSlots`, `OfferingRoles` (recruiter + nama, VP HR), `SlotLevelFit`, `ReportTo`, `EmployeePosition`, `PublicJobController`, `CnbProposalSheet` slot PTK, validasi `id_struktur_organisasi_detail`.
  - Payroll C&B: `PayrollRates`, `SalaryCriteria`, `CnbProposalSheet` (unit bisnis via join), template gaji.
  - Master belum ada di API: `mst_kecamatan`, `mst_tipe_ptkp`, `mst_kop_surat`, `mst_logo_perusahaan`, `mst_shift`, `mst_perusahaan.inisial` (`SuratPerusahaanController`, `ContractLetterNumber`, kop di surat kontrak), `mst_grup_tingkat_jabatan.urutan_ptk` (`TalentRequestApproverPicker`).
- **O5** Kalau HRIS mati, layar yang butuh nama karyawan atau master menjawab galat "HRIS is not available, please try again later". Tidak ada data basi di DB.

## 5. Perubahan field & kontrak data (untuk developer / AI)

- Portal `.env`: `HRIS_API_V1_URL` (mis. `https://<hris>/hris-api/v1`) dan `HRIS_API_V1_KEY` (buat dengan `php artisan hris:api-client portal` di hris-backend; scope `employees.search`, `masters.read`, `org.read`). `config/services.php` → `hris_api_v1`.
- Helper baru:
  - `App\Support\HrisApi` (get/all/pool)
  - `App\Support\HrisPeople`: baris dengan nama kolom lama `nik`, `nama`, `email_kantor`, `tanggal_resign`, `nik_superior_01/_02`, `aktif`, `api`.
  - `App\Support\HrisMasters`: `rows`, `find`, `value`, `pluck`, `list`, `exists`, `has`, `any`. Nama tabel lama → nama API di `NAMES`. Alias kolom: `kode_grup_tingkat_jabatan`←`kode_jl_group`, `kode_tingkat_jabatan_awal/akhir`←`level_start/end`, `is_ptk`←`allow_ptk`, `parent`←`parent_code`. Flag Yes/No → 1/0.
  - Rule `App\Rules\HrisEmployeeExists`, `App\Rules\HrisMasterExists`.
- Respons API portal **tidak berubah** (field dan urutan sama). Satu-satunya beda adalah isi data yang kini mengikuti HRIS (O1).
- `TalentRequest::select()` tetap punya kolom `*_nama` orang, tapi isinya `NULL`; nama diisi `HrisPeople` saat baris dibentuk (`TalentRequest::warmNames()` memanggil sekaligus untuk satu halaman).
- Dihapus: `App\Models\BiodataModel`, `ProvinsiModel`, `PosisiModel`, dan relasi `createdByBiodata`, `updatedByBiodata`, `rejectedByBiodata`, `reviewedByBiodata`, `blacklistedByBiodata`, `biodata`, `assessor`, `provinsi`, `posisi` di model kandidat/pelamar/pool/technical test/interviewer.

## 6. Skema DB

Tidak ada perubahan tabel atau database. Tidak perlu migrate atau SQL.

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

---

# Lanjutan 12-12-2026: portal lepas dari database lama (poin A)

## 7. Ringkasan

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Struktur organisasi (PTK, approver PTK, recruiter, VP HR, Report To, grup level slot) | `hr_master_2026.mst_struktur_organisasi[_detail]`, `hr_transaksi_2026.trn_struktur_organisasi` | API v1 `org/slots?history=1` (`App\Support\HrisOrg`) |
| Jabatan/department/lokasi slot PTK | join `trn_posisi`, `mst_department`, `mst_lokasi` DB lama | slot API + `HrisMasters`, dirangkai jadi tabel turunan (`SqlRows`) |
| Uraian jabatan lowongan/PTK | `mst_posisi_detail` DB lama | `job-titles` (`jd_purpose`, `jd_resp`, `js_skill`, `js_cert`), pemetaan sama dengan api-ess |
| Hari libur (hari kerja SLA) | `trn_hari_libur` DB lama | master `holidays` |
| Hari kerja shift (SLA) | `ess_master` shift | api-ess `GET portal/shift_days` |
| Default Medical + cuti di C&B Proposal | `ess_master`/`ess_transaction` langsung | api-ess `GET portal/medical_templates`, `GET portal/leave_quota` |
| Tipe PTKP | `mst_tipe_ptkp` DB lama | daftar tetap 8 kode (sama dengan HRIS) |
| Rekening perusahaan saat Pass Onboarding | dicari di DB lama dan dikirim `nomor_akun_bank` | dibuang (HRIS New Employee tidak memakainya) |
| Inisial perusahaan nomor surat kontrak | `mst_perusahaan.inisial` | kode perusahaan (aturan LegacySync lama) |
| Urutan grup approver PTK | `urutan_ptk` diketik | `ptk_order` HRIS (1 = grup terendah) dibaca sebagai huruf A, B, … |
| Dashboard "probation ended" | `trn_riwayat_tipe_karyawan` DB lama | karyawan v1 (`employee_type_code` PROBATION + `termination_date`) |
| api-recruitment-login | koneksi `hr_master_2026`/`hr_transaksi_2026` (tidak terpakai) | dihapus dari config + `.env` |
| api-ess | cadangan ke `DB_HR_MASTER_DATABASE` bila salinan kosong | hanya `HRIS_CACHE_DATABASE` (tanpa cadangan DB lama) |
| api-ess penerima email OM/Medical, "lihat semua" | `hris-ess/role-holders` | API v1 `org/role-holders` (jawaban sama) |

## 8. Sebelum → Sesudah (perbaikan yang ditemukan saat banding)

1. **Approver PTK kosong di full-api.** HRIS kini mengirim `ptk_order` berupa angka (1, 2, …), sedangkan pemilih approver menghitung dengan huruf (A, B, …).
   - Sebelum: semua grup "tidak dikenal", sehingga approver PTK kosong (8 test `TalentRequestApproverPickerTest` gagal).
   - Sesudah: angka dibaca sebagai huruf (`TalentRequestApproverPicker::orderLetter`); hasil sama dengan data lama (A…J = 1…10).
   - Hal yang sama diterapkan di salinan api-ess (`hris:cache-sync` mengisi `urutan_ptk` dari `ptk_order`).
2. **Nama jabatan berakhiran spasi** ("Manager Land Development "): di-trim seperti data lama.
3. **`companies` `kode_unit_bisnis`**: sempat `null`, kini `""` seperti data lama.

## 9. Matriks test

| Test | Hasil |
|---|---|
| Banding 106 GET portal main (:8100) vs full-api (:8212), NIK EKO | 95 sama; 11 beda, semuanya dijelaskan di bagian 10 |
| Banding fungsi SO (parent, holders, slotsOf, recruiters, VP HR, Report To) | sama |
| Banding `WorkingDays` (6 lokasi × 3 rentang), `CnbProposalSheet::ptkInfo/ptkLevelGroup/overview`, `TrnOfferingModel::suggestion` | sama, kecuali department slot dummy |
| Banding `CnbBenefitDefaults` (175 nilai) | identik |
| role-holders lama vs v1 (5 kunci) | identik |
| Portal `tests/Unit` | 129 OK |
| api-ess `PortalServiceTest` (baru) 3, `HrisOnBehalfTest` 4, `OmByRoleTest` 7 (1 baru), `HrisAccessTest` 6, `CheckAccessTest` 12 | OK |
| api-recruitment-login | 3 OK |
| hris-backend `ApiVersionOneTest` | 9 OK |

## 10. Observasi (beda yang tersisa, bukan bug)

- **Department PTK HOLDING → SHIPPING HR:** data dummy slot 704 hanya ada di DB lama (`tools/ptk-slot-dummy.php`); HRIS memberi department aslinya. Akibatnya `talent-requests?text=HOLD` kosong di full-api.
- **`requester_jabatan` kini terisi** (dulu `null` karena riwayat posisi DB lama lokal kosong untuk pemohon).
- **`cnb-proposals/options` `pph_template.kode` "2" → "UMUM"**: disengaja (template PPh dari master HRIS, bagian 7 QA modul HRIS).
- **`hris-preview` `id_pph_template` 2 → "UMUM"**: akibat yang sama.
- **`uraian_pekerjaan[].id`** kini `null` (API v1 tidak punya id baris uraian); tidak dibaca HRIS maupun web-career.
- **`karyawan/dropdown`** berbeda urutan/isi: sudah beda sejak 11-12 (daftar karyawan aktif dari v1).
- **Face Card mobile ESS belum dipindah ke api-ess.** Datanya memakai aturan khusus HRIS (data scope User Group menu Facecard, Report Settings jumlah tahun PA/PDR, riwayat jabatan impor, nilai PA) yang belum ada di API v1. `hris-ess/facecard` tetap berjalan sampai diputuskan.
- ~~Portal masih membaca DB `psikotes_api` langsung~~ **Selesai 12-12-2026:** lewat api-psikotes (bagian 18).
- Masih dari DB lama sampai poin B: kecamatan (alamat kandidat), kop surat + logo perusahaan (Offering Letter, Surat MCU).

## 11. Perubahan field & kontrak data (untuk developer / AI)

- **hris-backend API v1** `org/slots`: field baru `so_name` per slot (nama struktur, dari `mst_struktur_organisasi.nama`). `docs/KONTRAK-API-FULL-API.md` bagian 4.
- **api-ess endpoint baru (hanya untuk portal)**, header `X-Internal-Key` = `INTERNAL_API_KEY` (kunci yang sama dengan notifikasi MSS portal → api-ess), tanpa token karyawan, tanpa enkripsi body, selain itu 404:
  - `GET api/portal/medical_templates?year=` → `{templates:[{kode, tanggal_efektif, …, assignment:[…], detail:[…]}], medical_types:[…]}` (versi terbaru per kode dengan `tanggal_efektif <= tahun-01-01`)
  - `GET api/portal/leave_quota?company=` → baris header kuota cuti perusahaan (terbaru dulu) + detail
  - `GET api/portal/shift_days?lokasi=` → `{kode_shift, hari:[…]}` (hari yang punya `waktu_masuk`)
  - Middleware `portalService` (`App\Http\Middleware\PortalService`), controller `Portal\PortalDataController`.
- **Portal `.env`**: `ESS_API_URL` baru (mis. `https://<api-ess>/api`). Helper `App\Support\EssApi` (cache 60 detik).
- **Portal helper baru**: `App\Support\HrisOrg` (`slots`, `slot`, `open`, `holdings`, `titleName`), `App\Support\SqlRows` (`of`, `master`: tabel turunan `UNION ALL` dengan collation `utf8mb4_general_ci` untuk `joinSub`).
- **`HrisMasters`**: `trn_hari_libur` → `holidays`; `mst_perusahaan.inisial` = kode; `FIXED['mst_tipe_ptkp']` 8 kode (K/0–K/3, TK/0–TK/3) dibaca `rows/has/list`.
- **Validasi portal**: tipe PTKP (`CnbFormRequest`, `CnbPlacementRequest`, `CnbProposalRequest`) memakai `HrisMasterExists('mst_tipe_ptkp')`; slot PTK (`TalentRequestStoreRequest`) dicek lewat `HrisOrg::slot`.
- **Pass Onboarding → HRIS**: `nomor_akun_bank` tidak dikirim lagi (`HrisTransfer::companyAccount()` dihapus).
- **`ptk_order` → huruf**: portal `TalentRequestApproverPicker::orderLetter()`; api-ess `hris:cache-sync` mengisi `mst_grup_tingkat_jabatan.urutan_ptk` dengan huruf dari `ptk_order`.
- **api-ess `AccessKeyService::holders()`**: bila `HRIS_API_V1_URL` diisi, bertanya ke v1 `org/role-holders` (`data.employee_no`); kalau tidak, cara lama (`hris-ess/role-holders`, lalu api-users-new).
- **api-ess config**: `db_hr_master`, `db_hr_transaksi`, `db_payroll` dan koneksi `hr_master_2026`/`hr_transaksi_2026` hanya ke `HRIS_CACHE_DATABASE`; `DB_HR_MASTER_DATABASE`, `DB_HR_TRANSAKSI_DATABASE`, `DB_PAYROLL_DATABASE` tidak dipakai lagi.
- **api-recruitment-login**: koneksi `hr_master_2026`/`hr_transaksi_2026`, binding `db_hr_master`/`db_hr_transaksi`, `ParentModel::$hr_mst/$hr_trn`, `BaseController::$db_hr_*` dan env `DB_HR_*` dihapus.

## 12. Skema DB

Tidak ada tabel atau kolom baru. Tidak perlu migrate atau SQL. Production: isi `ESS_API_URL` di portal, dan pastikan `INTERNAL_API_KEY` portal = api-ess.

---

# Lanjutan 12-12-2026: kecamatan + kop surat/logo jadi master HRIS (poin B)

## 13. Ringkasan

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Kecamatan alamat kandidat (web-career, Portal 2, HRIS candidate profile) | `hr_master_2026.mst_kecamatan` | master HRIS `/kecamatan` → API v1 `masters/districts` |
| Kop surat + logo (Offering Letter, Surat MCU) | `hr_master_2026.mst_kop_surat` + `mst_logo_perusahaan` | master HRIS `/kop_surat` (logo ikut di baris kop) → API v1 `masters/letterheads` |
| Mengubah data | tidak ada layar (langsung di DB) | HRIS **Recruitment › Configuration › Letterhead & District** (tab Letterhead, District; hak = tombol User Group menu ini) |
| Portal | koneksi `hr_master_2026`/`hr_transaksi_2026` | dihapus; portal tidak membaca DB HR lama sama sekali |

## 14. Sebelum → Sesudah

1. **Kop surat dan kecamatan tidak bisa diubah dari aplikasi.** Sebelum: HR harus minta isi langsung di database. Sesudah: layar HRIS dengan Add/Edit/Status, pemilih gambar logo (diperkecil 256 px, tanpa handler inline karena CSP).
2. **Portal masih bergantung ke DB lama** (alamat kandidat, Offering Letter, Surat MCU). Sesudah: lewat API v1.

## 15. Matriks test

| Test | Hasil |
|---|---|
| Banding 20 endpoint (kecamatan per kota/kode/cari, kota per provinsi, surat onboarding, offering, detail kandidat, Candidate Database, surat perusahaan) main vs full-api | 20 sama |
| Banding isi Surat MCU (6) dan Offering Letter (4), alamat kandidat + validasi kota/kecamatan | sama; beda hanya `atasan.jabatan` kini terisi (data lama lokal kosong) |
| Banding ulang 108 GET portal | 105 sama; 12 beda = sama dengan poin A (dijelaskan di bagian 10) |
| HRIS: edit kop J05 (alamat 2 + logo) di layar → Surat MCU portal | alamat 2 dan logo tampil di surat |
| HRIS: tambah kecamatan Medan Baru (UJI-MDB) → dropdown kandidat | muncul di `kecamatan?kota=MEDAN`; kota Medan kini tampil di `kota?provinsi=SUMUT` (karena punya kecamatan) |
| Kop nonaktif / perusahaan tanpa kop | surat ditolak "has no letterhead" seperti sebelumnya |
| hris-backend `ApiVersionOneTest` (1 test baru) | 10 OK |
| Portal `tests/Unit` | 129 OK |

## 16. Perubahan field & kontrak data (untuk developer / AI)

- **hris-backend `schema.json`**: koleksi baru `/kecamatan` (key `kode`; `kode_kota` ref `/kota` = parent; `nama`) dan `/kop_surat` (key `kode_perusahaan` ref `/perusahaan`; `kota_alamat_1`*, `alamat_1`*, `kota_alamat_2`, `alamat_2`, `show_alamat_di_kop` bool, `logo` teks data URI). Menu keduanya `/recruitment_letter_settings`.
- **API v1** `ApiMasters::NAMES`: `districts` → `/kecamatan`, `letterheads` → `/kop_surat` (scope `masters.read`).
- **Isi awal production**: `database/full-api/recruitment-letterhead-district-from-hr-master.sql` (sekali, oleh DBA; `INSERT IGNORE`; logo base64 lama diubah ke data URI menurut tanda awal PNG/JPEG/GIF).
- **Frontend** `prototype/server/177-hris-rec-letterhead.js` (di build): menu Letterhead & District setelah C&B Proposal Settings.
- **Portal**: `App\Support\Letterhead` (ganti `MstKopSuratModel`/`MstLogoPerusahaanModel`, dihapus; logo data URI → base64 polos seperti dulu); `HrisMasters` `mst_kecamatan` → `districts`, `mst_kop_surat` → `letterheads`, flag `show_alamat_di_kop`; `HrisMasters::any()` tanpa cadangan DB; `PortalStatusController::search` semua daftar dari API; `CandidateDetailRequest` kecamatan = `HrisMasterExists('mst_kecamatan')`. Koneksi `hr_master_2026`/`hr_transaksi_2026`, binding `db_hr_*`, `ParentModel::$hr_mst/$hr_trn`, env `DB_HR_*` dihapus.
- Bentuk respons portal tidak berubah.

## 17. Skema DB

Tidak ada tabel atau kolom baru (hanya baris `master_records`). Production: jalankan skrip isi awal di atas, lalu beri User Group yang mengurus surat rekrutmen menu `/recruitment_letter_settings`.

## 18. Portal membaca psikotes lewat api-psikotes (12-12-2026)

Portal (api-portal-recruitment) sebelumnya membaca dan menulis database `psikotes_api` langsung (13 model + koneksi `psikotes`). Database itu milik api-psikotes, jadi sekarang portal memanggil api-psikotes.

| | Sebelum | Sesudah |
|---|---|---|
| Kode psikotes (akun, attempt, batch, skor CFIT/PAPI/KPL/IST, Excel, foto kamera) | di portal, query ke `psikotes_api` | dipindah ke api-psikotes `App\Http\Controllers\Portal\*` + `App\Models\Portal\*` (salinan kode portal yang sama), rute `api/internal/portal/*` |
| Portal | 13 model psikotes, koneksi `psikotes`, `db_psikotes` | dihapus; `PsikotesApi` + `PsikotesAccount` / `PsikotesAttempt` (nama properti/metode sama dengan model lama); controller psikotes meneruskan jawaban api-psikotes lewat `jsonTrue`/`jsonFalse` portal (trait `ForwardsPsikotes`) |
| Aturan kandidat (tahap terbuka, retest menunggu manager, `trn_candidate_psikotes`, email undangan) | portal | tetap di portal |
| Mulai attempt + simpan pilihan step | satu transaksi lintas DB | attempt dibuat di api-psikotes, lalu `trn_candidate_psikotes`; bila simpan portal gagal, attempt kosong itu dihapus lagi |
| Foto kamera | portal membaca `HRIS_STORAGE_PATH/psikotes_foto` + `PSIKOTES_IMAGE_PATH` | api-psikotes membaca folder yang ia simpan sendiri (`config('psikotes.photo_path')`, `storage/saveImage`) |
| Respons ke HRIS / web | | sama persis |

### Perubahan field & kontrak data (untuk developer / AI)

- **api-psikotes baru, rute internal `api/internal/portal/*`** (header `X-Internal-Key` = `INTERNAL_API_KEY`, sama dengan portal; tanpa/ salah kunci = 404; JSON polos, tidak dienkripsi):
  - batch/peserta (isi + pesan sama dengan rute portal lama): `POST peserta/register`, `POST peserta/{email}/reset-login`, `GET|POST batches` (POST body `{email[], attributes}` = `BatchPsikotesRequest::batchAttributes()`), `GET|PATCH batches/{id}`.
  - skor: `GET scores/{email}/{type}?attempt=&position=`, `GET images/{email}?attempt=`, `POST scores/search`, `POST scores/kpl/search`, `GET report/excel` / `report/check` `?email=&attempt=&position=&candidate=` (`position` = posisi PTK kandidat milik attempt; `candidate` hanya nama file sementara).
  - akun/attempt: `GET account?email=` → `{account{id,email,login_chances,login_at,created_at}|null, latest, attempts_count}`; `GET attempts?email=`; `GET attempts/{id}?id_peserta=`; `POST attempts {email, nama_lengkap, kode_candidate, kode_ptk, tests[], tanggal_awal, tanggal_akhir, created_by}`; `PATCH attempts/{id}`; `DELETE attempts/{id}` (409 bila sudah ada jawaban); `POST account/reset-login {email}`; `GET invitation?email=` → `{found, password|null, start, end}`.
  - Attempt = `{id, ke, id_peserta, email, kode_candidate, kode_ptk, id_batch_peserta, batch, created_by, created_at, tanggal_tes, tests, progress, complete, running, start, end, answered_at, tested_at, latest_id}`.
- api-psikotes: dependensi baru `phpoffice/phpspreadsheet ^5` (Excel hasil, sama dengan portal), config `config/internal.php`.
- Portal: `CandidatePsikotes::account()` → `PsikotesAccount`, `attempt()` → `PsikotesAttempt`, baru `latest()`; `TrnCandidatePsikotesModel::sesi()` dihapus (relasi lintas DB).
- Env portal: baru `PSIKOTES_API_URL`; `DB_PSIKOTES_DATABASE`, `PSIKOTES_IMAGE_PATH` tidak dipakai. Env api-psikotes: baru `INTERNAL_API_KEY`.

### Hasil uji

| Uji | Hasil |
|---|---|
| 57 respons baca lewat HRIS (`account`, `history`, `images`, Excel `psikotes`, `report`, skor `cfit/papi/kraeplin/ist_ra/ist_zr`, `?attempt=`) untuk 5 kandidat: kode lama (HEAD, server sementara) vs baru | **sama persis** (isi Excel dibandingkan per file sheet + gambar). Beda pertama (`posisi` skor CFIT null) sudah diperbaiki: portal mengirim posisi PTK |
| Tulis lewat HRIS pada CAND2026120001 (tahap Psychotest dibuka sementara, lalu dikembalikan): retest tanpa catatan 422, request retest, request kedua 409, reject, request + approve (attempt ke-3 dibuat), jadwal lewat 422, ubah jadwal, reset login, kirim undangan, "use" attempt lama 409, batal attempt → kembali ke attempt 5, "use" 5 | OK; data dikembalikan (57 respons sama lagi dengan baseline) |
| Email undangan | job mengambil akun dari api-psikotes; terkirim gagal karena `MAIL_FROM` lokal kosong (masalah lama, sama dengan sebelumnya) |
| Rute internal batch/peserta langsung: list, buat batch, email dobel 400, detail, patch + tambah peserta, register + email dobel, reset login, scores/search, kpl/search, kunci salah/kosong 404 | OK (data uji dihapus) |
| Test portal Unit 129, api-psikotes 5 (baru `PortalInternalKeyTest` 3) | OK |

Skema DB tidak berubah.

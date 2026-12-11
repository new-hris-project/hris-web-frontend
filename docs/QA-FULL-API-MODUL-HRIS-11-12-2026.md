# QA full-api: modul HRIS tim Evan tanpa database lama (11–12-12-2026)

Aturan pengguna (11-12-2026): kode tim Evan tidak boleh membaca database lama (`hr_master_2026`, `hr_transaksi_2026`, `payroll_2026`, dll.); hanya database `_api` dan API HRIS. Penjaga rekan, `NoLegacyDatabases`, menolak query seperti itu di `APP_ENV=hrisapi`.

Keputusan pengguna 11-12-2026 (pilihan 1): data HRIS yang dibutuhkan aplikasi publik dan belum ada di API v1 dibuat tim Evan sebagai endpoint v1 **umum** (bagian 5).

## 1. Ringkasan

| Bagian | Status |
|---|---|
| 16 rute master lama di proxy Business Trip, Medical, Time ESS, Development | SELESAI (11-12): dari `hris_api.master_records` |
| 30 rute lain (Dinas, ESS medical/shift/activity, IDP/PDR/TD, Mass Leave) | SELESAI (12-12): semua 200 di full-api :3389, tanpa query ke DB lama |
| Rujukan DB lama lain di kode tim Evan (rute simpan, `DinasOmAssignmentModel`, cek KTP tamu, gaji pokok Medical) | SELESAI (12-12): pencarian statis tidak menemukan prefix/koneksi DB lama lagi (kecuali definisi di `ParentModel`, tidak dipakai modul kita) |
| Endpoint v1 baru untuk aplikasi publik | SELESAI (12-12): `employees/by-id-card`, `payroll/periods`, master payroll (scope `masters.payroll`) |
| api-ess memakai endpoint baru | SELESAI (12-12): kunci koreksi absensi setelah payroll diposting, cek KTP tamu trip |
| Test | lolos (bagian 4) |
| Skema DB | **tidak berubah** (tidak ada tabel/kolom baru; tidak perlu migrate/SQL) |

## 2. Sebelum → Sesudah

| # | Sebelum | Sesudah |
|---|---|---|
| F1 | 16 rute master (`agama`, `department`, `grup_bisnis`, `kota`, `lokasi`, `lokasi_grup`, `pelanggaran`, `perusahaan`, `provinsi`, `terminasi`, `tingkat_jabatan`, `tingkat_peringatan`, `tipe_karyawan`, `tipe_organisasi`, `komponen_gaji`, `tipe_pinjaman`) dibaca dari `hr_master_2026`/`payroll_2026` → 502 di full-api. | `LegacyModuleController::run()` menjawabnya lewat `App\Services\Hris\LegacyMasterLists` dari `master_records`; filter, paging dan pengelompokan sama. |
| F2 | Model lama (`BiodataModel`, `KotaModel`, `TrnRiwayat*Model`, `TrnKeluargaModel`, dll.) menunjuk tabel `hr_master_2026`/`hr_transaksi_2026` → 502 di 30 rute. | **Lapisan Compat** `app/Models/Compat/*`: model hanya-baca di koneksi `hris` yang menampilkan `employees`, `employee_details` dan `master_records` dengan **nama tabel dan kolom lama** (subquery), termasuk relasinya. Model/controller tim Evan memakai `App\Models\Compat\*`. Simpan/hapus lewat model Compat ditolak (`LogicException`). |
| F3 | `whereHas` dari tabel ESS/talent_development ke model karyawan/master = join lintas database. | Macro `whereHrisHas` / `orWhereHrisHas` / `whereHrisDoesntHave` (`Compat\CompatRelations`): cari kunci di HRIS dulu, lalu `whereIn` di tabel sendiri. Dipakai di pencarian nama (Dinas OM, Purchase Report, Realisasi, Medical, IDP/TD, Shift lokasi, batas plafon cuti perusahaan). |
| F4 | Karyawan aktif = belum resign dan tidak punya `trn_terminasi` approved (tabel lama). | `Compat\TrnTerminasiModel`: satu baris per karyawan HRIS yang punya `resign_date` (HRIS hanya memposting terminasi yang disetujui). Relasi `BiodataModel::trn_terminasi()` tetap ada. |
| F5 | IDP/TD/target: `leader_job`, `staff_job`, `pic_job` = SQL mentah ke riwayat `hr_transaksi_2026` pada tanggal daftar. | Accessor membaca **jabatan sekarang** dari HRIS (`Compat\JobNow`, cache per request). HRIS belum menyimpan riwayat jabatan per tanggal; key JSON sama. |
| F6 | Mass Leave: pasangan perusahaan+lokasi dan karyawan per pasangan dari `trn_detail_perusahaan`/`trn_riwayat_detail_perusahaan`/`mst_biodata`. | Dari view Compat di koneksi `hris` (master `/detail_perusahaan`, `employees`). Karyawan aktif = tanpa `resign_date`, seperti sebelumnya. |
| F7 | Gaji pokok untuk plafon Medical berbasis gaji: `payroll_2026.trn_template_gaji` + `trn_komponen_gaji` (I01). | `TemplateMedicalModel::gaji_pokok()` memakai `App\Services\Hris\SalaryService` (gaji pokok awal + SK gaji yang sudah diposting sampai tanggal itu). |
| F8 | Cek "KTP tamu trip milik karyawan" (`DinasRuleService`, hris-backend): `trn_kartu_tanda_pengenal.nomor_kartu`. | `employee_details` (`section=id_card`, `number_hash`) + `employees.resign_date` null. Nomor tidak pernah dibaca polos. |
| F9 | `DinasOmAssignmentModel` (kursi OM aktif): `hr_transaksi_2026.trn_struktur_organisasi` + `trn_posisi` + `mst_posisi`. | Tabel SO di `hris_api` + master `/trn_posisi` (id record = `id_trn_posisi`) + view `PosisiModel`. Model ini tidak dipakai aplikasi lagi (OM = User Group); hanya skrip e2e lama. |
| F10 | Respons `medical_claim_list.biodata` berisi semua kolom `mst_biodata`. | Kolom lama sama; kolom tambahan HRIS disembunyikan (`$hidden`). `nomor_npwp`, `created_by`, `updated_by` = null (NPWP disegel di HRIS). |
| A1 | api-ess: koreksi/batal absensi dikunci bila `trn_gaji_final` bulan itu sudah diposting (tabel salinan kosong → tidak pernah terkunci). | `TrnGajiFinalModel::sudahDipostingBulanIni()` bertanya ke HRIS `GET /hris-api/v1/payroll/periods?employee_no=&from=&to=` (cache 5 menit). |
| A2 | api-ess: cek KTP tamu trip ke `trn_kartu_tanda_pengenal` (salinan berisi nomor tersamar → tidak pernah cocok). | `POST /hris-api/v1/employees/by-id-card` (nomor di body, dicocokkan dengan hash). HRIS tidak terjangkau: tidak ditolak (OM tetap memeriksa tamu). |

## 3. Hasil banding dengan `main` (:3200, DB lama) vs full-api (:3389)

Dibandingkan seluruh JSON (selain `created_at`/`updated_at`), 36 rute GET dengan parameter nyata.

| Rute | Hasil |
|---|---|
| Mass leave (employee, detail), shift, activity, batas plafon cuti, family_member, saldo_medical, template_assignment, searchEmployee, pdr, talent_development, idp_report, trn_dinas (list, cari), trn_dinas_detail, dinas_locations, dinas_hotels, change_log, booking_history, realisasi, dinas_employees, dinas_companies, ess_hotel, ess_transport_location, dinas_notification | **sama** |
| `ess_mass_leave_option` | `jumlah_karyawan` 1 lokasi 22 → 23: dihitung dari karyawan HRIS (sumber utama), bukan salinan lama |
| `ess_medical_template_match` | `atribut.lokasi` null → `SS09`, template cocok 0 → 1: lokasi karyawan dari HRIS (salinan lama kosong) |
| `medical-ess/employees`, `medical-ess/medical` | urutan/isi mengikuti karyawan HRIS (ada karyawan yang tidak ada di salinan lama); level dari HRIS. Untuk NIK yang sama (`?text=9959542361`) **sama** |
| `dashboard_medical`, `report_medical_rekap`, `report_dinas_ticket/hotel` | department null → terisi (dari HRIS) |
| `idp` | `creator_job_title` '' → terisi (dari HRIS) |
| `medical_claim_list` | relasi bersarang `biodata.riwayat_*`: id lama → kunci master HRIS (mis. `J05|SS09`), tanpa `created_by`. Layar Medical (102) tidak membaca field itu |
| `dashboard_dinas` | 2 perusahaan dengan nama sama bertukar urutan |

## 4. Test

| Test | Hasil |
|---|---|
| hris-backend `BusinessTripTest`, `DevelopmentTest`, `MedicalEssTest`, `OrganizationTest`, `ApiVersionOneTest`, `ApiWebhookTest`, `ApiPublicDataTest` (baru), `LeaveRequestTest`, `MassLeaveTest`, `TimeEssTest`, `EssFaceCardTest`, `RecruitmentPortalTest` | OK |
| `MedicalAndChangeTest` (milik tim HRIS, Data Change) | 1 gagal 422, sudah ada sebelumnya (CLAUDE.md full-api bagian 11) |
| api-ess `CancelAttendanceTest`, `AttendanceCancellationDecisionTest` | OK (HRIS ditiru dengan `Http::fake`) |

Penyesuaian test: `hris_test` dikosongkan tiap test, jadi `BusinessTripTest` dan `DevelopmentTest` mengisi karyawan/master HRIS yang dibutuhkan lewat trait baru `tests/Feature/Hris/Concerns/SeedsHrisData.php`. DB uji lokal `talent_development` masih punya FK ke `mst_biodata`/`mst_lokasi` (di `_api` sudah dibuang), jadi NIK/lokasi uji diambil dari sana lalu dibuat juga di `hris_test`.

## 5. Endpoint v1 baru (untuk aplikasi publik)

| Method | Endpoint | Scope | Isi |
|---|---|---|---|
| POST | `/hris-api/v1/employees/by-id-card` body `{type, number}` | `employees.id-card` | `data: [{employee_no, full_name, active, termination_date}]`. Dicocokkan dengan hash kartu aktif; nomor tidak dikirim balik. POST agar nomor tidak ada di URL/log. 400 bila `type`/`number` kosong. |
| GET | `/hris-api/v1/payroll/periods?employee_no=&company_code=&type=&from=YYYY-MM&to=YYYY-MM` | `payroll.periods` | Run payroll berstatus Posted/Transferred/Paid, tanpa nominal: `data: [{code, type, period, status, cutoff_date, transfer_date, payment_date}]`, maks 500, urut periode terbaru. `employee_no`/`company_code` = hanya run yang punya hasil Posted karyawan/perusahaan itu. 404 karyawan tidak dikenal, 400 bulan salah. |
| GET | `/hris-api/v1/masters/{name}` untuk master payroll | `masters.payroll` | `bpjs-employment` (/bpjs_tk), `bpjs-health` (/bpjs_kesehatan), `bpjs-employment-npp`, `bpjs-health-npp`, `salary-templates`, `salary-criteria`, `salary-item-groups`, `tax-templates`, `tax-ter-rates`, `ptkp`, `job-allowance-rates`, `minimum-wages`. Berbeda dari master lain: **nominal ikut dikirim** (tarif, batas gaji, UMR), tetapi nilai yang disegel kunci gaji (`s1:...`, mis. nominal kriteria gaji) **tidak**. `masters.read` saja tidak membuka master ini; `GET /masters` hanya mencantumkannya untuk key dengan `masters.payroll`. |

Preset key (`ApiClients::PRESETS`): api-ess + `employees.id-card`, `payroll.periods`; portal + `masters.payroll`, `payroll.periods`. Key lokal sudah diperbarui dengan `hris:api-client <nama> --scopes=` (key tidak diganti). **Production:** jalankan perintah yang sama untuk api-ess dan portal.

Belum dibuat (bukan data HRIS / belum ada datanya): kecamatan, kop surat, logo perusahaan (tabel lama kosong, belum ada koleksi di `hris_api`; tempatnya diminta ke tim HRIS), shift (milik ESS, bukan HRIS), `inisial` perusahaan dan `urutan_ptk` (belum ada di master HRIS), riwayat jabatan per tanggal. Portal C&B sudah dipindah (12-12, bagian 7).

## 6. Perubahan field & kontrak data (untuk developer / AI)

- **Baru (hris-backend):**
  - `app/Services/Hris/LegacyMasterLists.php` (`ROUTES` = rute lama yang dijawab dari `master_records`).
  - `app/Models/Compat/*`: `HrisView`, `MasterView`, `EmployeeView`, `CompatRelations`, `JobNow`, `BiodataModel`, `TrnTerminasiModel`, `TrnKeluargaModel`, `TrnRiwayat{Posisi,TingkatJabatan,TipeKaryawan,DetailPerusahaan}Model`, `Trn{Posisi,Department,DetailPerusahaan}Model`, master (`Agama`, `StatusPernikahan`, `Negara`, `UnitBisnis`, `TipeLokasi`, `TipeOrganisasi`, `LokasiGrup`, `GroupTingkatJabatan`, `TingkatJabatan`, `TipeKaryawan`, `Provinsi`, `Kota`, `GrupBisnis`, `Perusahaan`, `Lokasi`, `Department`, `Posisi`). `HrisView::sub()` = view sebagai query biasa (untuk `fromSub`/`joinSub`).
  - `app/Http/Controllers/Hris/Api/PublicDataController.php` (`byIdCard`, `payrollPeriods`); route di `routes/hris-api-v1.php`.
  - `ApiMasters::PAYROLL`, `ApiMasters::isPayroll()`, `present($row, $amounts)`; `ApiClients::allows()` memeriksa `masters.payroll`.
  - Test `tests/Feature/Hris/ApiPublicDataTest.php`, trait `tests/Feature/Hris/Concerns/SeedsHrisData.php`.
- **Diubah (hris-backend):** `LegacyModuleController::run()` (master + `CompatRelations::register()`); model/controller tim Evan memakai `App\Models\Compat\*`; `TrnIdpModel::job_at_registration_sql()` = `SELECT NULL` + accessor `leader_job`/`staff_job` (juga `TrnTalentDevelopmentModel`, `TrnIdpTargetModel::pic_job`); `MassLeaveController` (tanpa `hrTrn()`/`hrMst()`); `TemplateMedicalModel::gaji_pokok()`; `DinasRuleService::ktp_of_active_employee()`; `DinasSpecialAccessService::active_niks()`; `DinasOmAssignmentModel` (koneksi `hris`).
- **Diubah (api-ess):** `App\Support\HrisApi::post()`; `TrnGajiFinalModel::sudahDipostingBulanIni()` → API; `DinasRuleService::ktp_of_active_employee()` → API.
- **Respons:** sama dengan lama kecuali yang tertulis di bagian 3 (data dari HRIS lebih lengkap; id relasi bersarang = kunci master HRIS). `leader_job`/`staff_job`/`pic_job` = jabatan **sekarang**, bukan pada tanggal daftar.

## 7. C&B Proposal portal lepas dari `payroll_2026` (12-12-2026)

Permintaan user: portal C&B/Onboarding memakai API HRIS, konsep dan hasil C&B sama dengan yang lama. Pengaturan yang hanya dipakai C&B menjadi master HRIS dengan layar (admin tidak mengubah DB langsung), "cara 1": menu baru **Recruitment › Configuration › C&B Proposal Settings** dengan satu tab per pengaturan.

### 7.1 Ringkasan

| # | Bagian | Sebelum | Sesudah |
|---|---|---|---|
| C1 | Komponen + template + tarif BPJS/PTKP/PPh/biaya jabatan (`PayrollRates`) | query `payroll_2026` | API v1 `masters/*` (`HrisPayroll`, cache 5 menit), fungsi dan bentuk hasil sama |
| C2 | Pengaturan khusus C&B (jenis/tampil/kategori/rumus/tampil awal komponen, template per perusahaan, rumus BPJS, peta BPJS/NPP/KPP/PPh) | kolom/tabel `payroll_2026`, diubah lewat DB | 9 master `/cnb_setting/*` + layar C&B Proposal Settings (FE `170-hris-cnb-settings.js`) |
| C3 | Salary by Criteria (`SalaryCriteria::values`) | pencocokan sendiri di portal atas `mst_kriteria_gaji` | `POST payroll/criteria-amounts`: HRIS mencocokkan dengan aturan payroll/New Employee; label baris dari `matched` |
| C4 | Cut-off (tanggal mulai PPh/BPJS di kiriman ke New Employee) | `trn_cutoff_period` | `GET payroll/cutoff` (Payroll Policy) |
| C5 | Baris gaji kiriman ke HRIS (`HrisTransfer::salaryLines`) | template detail + `mst_komponen_gaji.type` | `PayrollRates::templateComponents` (jenis dari C&B Salary Items) |
| C6 | Nama template/BPJS/komponen (Sheet, Controller, Preview) | query `payroll_2026` | `PayrollRates::name()` |
| C7 | `db_payroll`, `DB_PAYROLL_DATABASE` portal | ada | dihapus |

### 7.2 Hasil banding (portal `main` + `payroll_2026` vs portal full-api + HRIS :3389)

| Cek | Hasil |
|---|---|
| 14 fungsi `PayrollRates` (template perusahaan J05, komponen TGUJI dengan jenis/tampil/kategori, BPJS TK/Kes + rumus, NPP TK/Kes, KPP, PPh template, PTKP K/1, kode potongan, 24 lokasi payroll, BPJS untuk penempatan, `forCalc`) | sama, kecuali 2 hal di bawah |
| `CnbProposalGenerator::generate` + `membership` CAND2026120001 dan CAND2026120004 | sama persis (beda hanya kode PPh template) |
| `CnbProposalSheet::compute` versi proposal terakhir kedua kandidat | sama kecuali PPh (lihat O1) |
| Cut-off Desember 2026 | sama: 15-12-2026 |
| Salary by Criteria | lama: tabel kriteria lokal kosong (tidak ada hasil). Baru: I26 = 450.000 untuk C3 + OF01-03, label "Tingkat jabatan C3, Lokasi fisik OF01-03"; I01/I25 = `no_criteria` |
| Layar C&B Proposal Settings (:3390) | menu tampil, 9 tab; Edit + Save rumus BPJS TK TGUJI → versi record 2 |

**Observasi**
- **O1 (disengaja):** PPh template "UMUM" di `payroll_2026` lokal adalah seed uji kita (`payroll-seed-j05.php`, memasukkan I15/I25/I27/I71); C&B sekarang memakai PPh 21 Template HRIS "UMUM" (master yang dipakai payroll HRIS), sehingga daftar `kena_pajak` dan nilai PPh di sheet berubah. Aturannya sama (semua komponen template kena pajak kecuali komponen PPh 10 = iuran pensiun; premi 05 menentukan JKK/JKM dan BPJS Kes perusahaan). Kalau komponen lain harus kena pajak, diubah di master PPh Template HRIS.
- **O2:** kode PPh template di sheet/`info.pph_template.id` = kode HRIS (`UMUM`), dulu id baris (`2`). Versi proposal lama tetap menyimpan nilai lamanya.
- **O3:** Salary by Criteria: aturan HRIS (baris dengan nilai sendiri terbanyak, "Paid from Salary Decision" = bukan untuk karyawan baru) menggantikan pencocokan lama portal (`is_new_employee` + kondisi). Angka C&B = angka yang dibayar HRIS saat New Employee.
- **O4:** cut-off HRIS satu hari untuk semua bulan (Payroll Policy), dulu per bulan.

### 7.3 Test

| Test | Hasil |
|---|---|
| hris-backend `ApiPublicDataTest` | 6 OK (baru: cut-off, criteria amounts + `matched`, master `cnb-tax-office-map`) |
| portal unit | 129 OK |
| portal `ExampleApiTest` | 8 error, sama di `main` (migration di SQLite, sudah dicatat di CLAUDE.md portal) |

### 7.4 Skema DB

Tidak ada tabel atau kolom baru. Yang bertambah: 9 koleksi di `schema.json` (isi di `master_records`) dan baris `master_records` dari `cnb-settings-from-payroll.sql`.

### 7.5 Production

1. Saat pindah data, sebelum `payroll_2026` diarsip: jalankan `database/full-api/cnb-settings-from-payroll.sql` (sekali; INSERT IGNORE). Lokal: item 98, company_template 1, bpjs_formula 2, bpjs_tk_map 96, bpjs_kes_map 56, npp_tk_map 1344, npp_kes_map 56, kpp_map 1344, pph_template_map 96.
2. `php artisan hris:api-client portal --scopes=employees.search,masters.read,masters.payroll,org.read,payroll.periods,payroll.criteria` (key tidak diganti).
3. User Group yang mengatur C&B diberi menu `/recruitment_cnb_settings` (lihat; Add/Edit/Delete untuk ubah).
4. `.env` portal: `DB_PAYROLL_DATABASE` boleh dihapus.

### 7.6 Perubahan field & kontrak data (untuk developer / AI)

- **hris-backend:**
  - `resources/hris/schema.json`: koleksi `/cnb_setting/item`, `/company_template`, `/bpjs_formula`, `/bpjs_tk_map`, `/bpjs_kes_map`, `/npp_tk_map`, `/npp_kes_map`, `/kpp_map`, `/pph_template_map` (field lengkap: kontrak bagian 7.3). Menu `/recruitment_cnb_settings`.
  - `ApiMasters::PAYROLL` + `tax-offices`, `tax-rates`, `cnb-salary-items`, `cnb-company-templates`, `cnb-bpjs-formulas`, `cnb-bpjs-employment-map`, `cnb-bpjs-health-map`, `cnb-npp-employment-map`, `cnb-npp-health-map`, `cnb-tax-office-map`, `cnb-tax-template-map`.
  - `routes/hris-api-v1.php`: `GET payroll/cutoff` (`payroll.periods`), `POST payroll/criteria-amounts` (`payroll.criteria`); `PublicDataController::payrollCutoff`, `criteriaAmounts`, `matchedValues`.
  - `ApiClients::PRESETS['portal']` + `payroll.periods`, `payroll.criteria`.
  - `database/full-api/cnb-settings-from-payroll.sql` (baru).
- **hris-web-frontend:** `prototype/server/170-hris-cnb-settings.js` (baru, di daftar `scripts/build-hris-server.mjs`): route `/recruitment_cnb_settings` + 9 sub-route `/recruitment_cnb_settings/<tab>` (hak = route induk).
- **portal:** `App\Support\HrisPayroll` (baru), `HrisApi::post()`, `HrisMasters::NAMES['trn_detail_perusahaan']` → `company-locations`; `PayrollRates` ditulis ulang (fungsi publik sama; `pphTemplate()->id` = kode, `pphComponents(string $kode)`, `name()` baru); `SalaryCriteria::values()` → API (fungsi pencocokan murni tetap untuk test-nya); `HrisTransfer::byCutoff/salaryLines`, `CnbProposalSheet::membership`, `CnbProposalController` (nama), `HrisPreview` (nama master payroll); `AppServiceProvider` tanpa `db_payroll`; `.env.example` tanpa `DB_PAYROLL_DATABASE`.


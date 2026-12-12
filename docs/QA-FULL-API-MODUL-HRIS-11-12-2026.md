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
| C2 | Pengaturan khusus C&B (jenis/tampil/kategori/rumus/tampil awal komponen, template per perusahaan, rumus BPJS, peta BPJS/NPP/KPP/PPh) | kolom/tabel `payroll_2026`, diubah lewat DB | 9 master `/cnb_setting/*` + layar C&B Proposal Settings (FE `176-hris-cnb-settings.js`) |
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
- **hris-web-frontend:** `prototype/server/176-hris-cnb-settings.js` (baru, di daftar `scripts/build-hris-server.mjs`): route `/recruitment_cnb_settings` + 9 sub-route `/recruitment_cnb_settings/<tab>` (hak = route induk).
- **portal:** `App\Support\HrisPayroll` (baru), `HrisApi::post()`, `HrisMasters::NAMES['trn_detail_perusahaan']` → `company-locations`; `PayrollRates` ditulis ulang (fungsi publik sama; `pphTemplate()->id` = kode, `pphComponents(string $kode)`, `name()` baru); `SalaryCriteria::values()` → API (fungsi pencocokan murni tetap untuk test-nya); `HrisTransfer::byCutoff/salaryLines`, `CnbProposalSheet::membership`, `CnbProposalController` (nama), `HrisPreview` (nama master payroll); `AppServiceProvider` tanpa `db_payroll`; `.env.example` tanpa `DB_PAYROLL_DATABASE`.


## 8. C&B Proposal memakai aturan Members HRIS (12-12-2026)

Keputusan user: KPP, NPP BPJS TK, NPP BPJS Kesehatan dan PPh 21 Template kandidat mengikuti aturan HRIS yang sudah ada (KPP Master / BU BPJS TK / BU BPJS Kesehatan › Members dan PPh 21 Template › Members, commit rekan `96002f3`). Pengaturan kita yang isinya sama dihapus, supaya tidak dobel.

### 8.1 Ringkasan

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Layar C&B Proposal Settings | 9 tab (termasuk NPP BPJS TK, NPP BPJS Kesehatan, KPP, PPh Template) | 5 tab: Salary Items, Company Templates, BPJS Formula, BPJS TK, BPJS Kesehatan |
| Sumber KPP / NPP / PPh di portal | master `/cnb_setting/{kpp_map,npp_tk_map,npp_kes_map,pph_template_map}` | `POST payroll/memberships` (API v1, aturan `Membership::resolve` / `pphTemplate` yang dipakai New Employee dan PCN) |
| Kriteria | KPP/NPP TK: perusahaan + lokasi payroll + tingkat jabatan; NPP Kes: perusahaan + tingkat jabatan; PPh: perusahaan + lokasi payroll + tipe karyawan | aturan HRIS: perusahaan, lokasi kerja, lokasi payroll, tingkat jabatan (baris dengan isian cocok terbanyak); PPh: perusahaan |

### 8.2 Hasil banding (portal `main` vs full-api, 7 kandidat)

| Cek | Hasil |
|---|---|
| `CnbProposalSheet::membership` | sama untuk KPP, NPP TK, NPP Kes, template BPJS; `pph_template.kode` "2" → "UMUM" (sudah disengaja sejak bagian 7); CAND2026120002 (tanpa lokasi payroll/tingkat jabatan) kini mendapat NPP Kes J05-0001 dan PPh UMUM, karena aturan HRIS tidak butuh kriteria yang kosong |
| `cnb-proposals/options` (2 kandidat), `cnb-proposals/latest` (2), `cnb-approvals/{1,8}`, `onboardings/2/hris-preview` | sama, kecuali kode PPh di atas |
| Layar HRIS | tab tinggal 5 (dicek di browser) |

Data lokal: setting Members diisi lewat API HRIS (`PUT settings/values/{kppMem,nppTkMem,nppKesMem}`, tercatat di audit) setara dengan peta lama J05, dan anggota PPh 21 Template diisi dengan perintah rekan `hris:pph-template-members` (UMUM, 69 perusahaan).

### 8.3 Test

- `ApiPublicDataTest` 7 OK (baru: `test_memberships_follow_the_hris_member_rules`; master `cnb-tax-office-map` kini 404).
- `ApiVersionOneTest` 10 OK. Portal unit 129 OK.

### 8.4 Skema DB

Tidak berubah. Baris lama koleksi `/cnb_setting/{kpp_map,npp_tk_map,npp_kes_map,pph_template_map}` di `master_records` lokal dibiarkan (tidak dibaca lagi, tidak dihapus); skrip isi awal production tidak lagi membuatnya.

### 8.5 Perubahan field & kontrak data (untuk developer / AI)

- **hris-backend:** endpoint baru `POST /hris-api/v1/payroll/memberships` (scope `payroll.criteria`, `PublicDataController::memberships`), body `{company_code*, location_code, payroll_location_code, job_level_code}` → `data.{tax_office, bpjs_employment, bpjs_health, tax_template}` (`{code,name}` atau null) + `data.errors.<kind>` (`not_set` atau pesan HRIS). Nama master v1 `cnb-npp-employment-map`, `cnb-npp-health-map`, `cnb-tax-office-map`, `cnb-tax-template-map` **dihapus** (404). `schema.json`: 4 koleksi `/cnb_setting/*` di atas dihapus. `cnb-settings-from-payroll.sql` tidak lagi menyalin `mst_npp_*_detail`, `mst_kpp_detail`, `mst_template_pph_detail_kriteria`. Kontrak bagian 7.3.
- **portal:** `PayrollRates::memberships()` baru (cache 60 detik); `nppTk($co,$ploc,$lvl,$work=null)`, `kpp($co,$ploc,$lvl,$work=null)`, `nppKes($co,$lvl,$work=null,$ploc=null)` (parameter lokasi kerja baru, opsional); `pphTemplate()` tanda tangan sama, kini dari Members PPh. `CnbProposalSheet::membership` mengirim lokasi kerja slot PTK; `HrisTransfer` mengirim `kode_lokasi` offering.
- **hris-web-frontend:** `176-hris-cnb-settings.js` 4 tab dihapus.

## 9. Time Management HRIS membaca shift ESS lewat API ESS (12-12-2026)

Sebelumnya, Time Management (Attendance Status, Work Schedule, Change Shift; kode rekan 11-12) membaca dan menulis database ESS langsung (`ess_master_api.mst_shift`, `mst_shift_detail`, `mst_shift_assignment`, `mst_activity`; `ess_transaction_api.trn_shift`, `trn_activity`). Ini melanggar aturan satu pemilik per database. Sekarang HRIS bertanya ke api-ess.

### 9.1 Sebelum → Sesudah

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Master shift/aktivitas/shift per lokasi | `ShiftModel`, `ShiftDetailModel`, `ShiftAssignmentModel`, `ActivityModel` (DB ESS) | api-ess `GET hris/time_masters` |
| Shift karyawan + aktivitas harian | `TrnShiftModel`, `TrnActivityModel` (DB ESS) | api-ess `POST hris/time_rows` |
| Change Shift (tulis `trn_shift`) | `new TrnShiftModel()->save()` dari HRIS | api-ess `POST hris/shift_change` (aturan HRIS tetap dicek di HRIS dulu: data scope, tanggal resign, kunci payroll) |
| ESS mati | `ess_error` + data HRIS tetap tampil | sama |

### 9.2 Hasil banding (respons HRIS sebelum vs sesudah, :3390)

| Respons | Hasil |
|---|---|
| `time/attendance` Desember 2026 hal. 1 dan 2 (194 karyawan, 6.014 hari) | identik byte per byte |
| `time/attendance?status=ACT004` | identik |
| `time/schedule` TEGUH, FITRI, EKO (Des 2026) | identik |
| Change Shift S01 TEGUH 05–10 Jan 2027 | tersimpan (`trn_shift` id 194, `created_by` uatadmin), langsung tampil di riwayat dan sumber shift hari itu "Employee" |
| Change Shift kode `ZZZ` | 422 `shift_code` "This shift is not found in Shift Setting." (sama dengan sebelumnya) |

Temuan saat uji: NIK angka berubah menjadi int karena `array_keys()`, lalu ditolak validasi api-ess. Diperbaiki di client (`strval`).

### 9.3 Test

- HRIS `TimeManagementEssTest` 3 OK (baru): master dari API, NIK terkirim sebagai teks dengan service key tanpa X-Nik, shift tidak dikenal ditolak, ESS mati → `essError`.
- api-ess `HrisOnBehalfTest` 4 OK (daftar rute `hris/*` ditambah 3).

### 9.4 Skema DB

Tidak berubah.

### 9.5 Catatan

- `App\Http\Controllers\EmployeeController` lama (draft New Employee api-hris) masih memakai `ShiftModel`/`TrnShiftModel`, tetapi rutenya tidak diteruskan proxy mana pun di full-api (tidak terpakai). Tidak diubah.
- Lokal: `.env.hrisapi` `HRIS_ESS_API_URL` diarahkan ke api-ess full (:8211); sebelumnya masih ke api-ess `main` (:8201).

### 9.6 Perubahan field & kontrak data (untuk developer / AI)

- **api-ess** (`Hris\HrisTimeController`, middleware `hrisOnBehalf:service`, header `X-Service-Key`, JSON polos):
  - `GET hris/time_masters` → `data.activities[{kode, nama, is_present(bool)}]`, `data.shifts[{kode, nama, days[{hari, waktu_masuk, waktu_keluar}]}]`, `data.shift_assignments[{kode_shift, kode_lokasi}]`.
  - `POST hris/time_rows {nik[] (teks, maks 20.000), from, to, history?}` → `data.shifts[{nik, kode_shift, tanggal_awal, tanggal_akhir}]` (+ `id`, `created_at`, `created_by` bila `history`), urut tanggal awal terbaru; `data.activities[{nik, kode_activity, date, time_in, time_out}]` dalam rentang, urut id.
  - `POST hris/shift_change {nik, kode_shift, from, to?, by}` → `data.id`; shift tidak dikenal → 400 `{success:false, code:'SHIFT_NOT_FOUND'}`.
- **hris-backend:** `Services/Hris/TimeManagement/EssTimeData` (baru); `AttendanceStatus` (konstruktor + `EssTimeData`), `TimeManagementController` (konstruktor + `EssTimeData`; `schedule().history` dan `changeShift` lewat API). Bentuk respons HRIS tidak berubah.

## 10. Kunci koreksi absensi setelah payroll diposting (12-12-2026)

Keputusan bagian 8 `CLAUDE.md` full-api: setelah payroll diproses, absensi bulan itu terkunci. api-ess sudah bertanya ke HRIS (`GET payroll/periods`, bagian 5) di semua jalur: approve koreksi (`GeneralController`), minta batal (`AttendanceController`), setujui batal (`AttendanceCancellationService`). Celah yang tersisa: jawaban di-cache 5 menit, jadi selama 5 menit setelah payroll diposting koreksi masih bisa disetujui.

### 10.1 Sebelum → Sesudah

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Cache "sudah diposting" | `hris-posted|nik|bulan`, 5 menit | `hris-posted|versi|nik|bulan`, 5 menit; versi per bulan |
| Webhook `payslip.published` | diabaikan api-ess | menaikkan versi bulan `data.period`, jadi kunci langsung berlaku |
| Langganan webhook api-ess (lokal) | tanpa `payslip.published` | + `payslip.published` (`hris:api-webhook api-ess --events=...`, secret tidak berubah) |

### 10.2 Hasil uji

| Cek | `main` (payroll_2026) | full-api (HRIS) |
|---|---|---|
| TEGUH Nov 2026 | false | **true** (HRIS punya payroll Nov Posted, `payroll_runs` id 2; `payroll_2026` lama tidak) |
| TEGUH Des 2026 | false | false |
| EKO Okt 2026 | true | true |

Beda November disengaja: sumber payroll sekarang HRIS.

Test api-ess `PayrollPostedLockTest` 1 OK (sebelum webhook masih cache, sesudah webhook langsung terkunci, bulan lain tidak terpengaruh).

### 10.3 Skema DB

Tidak berubah.

### 10.4 Perubahan field & kontrak data (untuk developer / AI)

- api-ess `TrnGajiFinalModel::postedVersionUp(string $bulan)` (baru), kunci cache `hris-posted-ver|Y-m`.
- api-ess `HrisWebhookController`: event `payslip.published` dengan `data.period` `YYYY-MM` → `postedVersionUp`.
- Production: langganan webhook api-ess harus memuat `payslip.published` (CATATAN-SETTING-PRODUCTION no. 14).
- Belum diubah (sama dengan `main`): bila HRIS tidak bisa dihubungi, `isPosted()` menjawab false (koreksi tidak terkunci).

## 11. Cek slip gaji mobile ESS dan riwayat per tanggal (12-12-2026)

### 11.1 Slip gaji (api-ess `payslip_gaji` → HRIS `hris-ess/payslip`, token karyawan)

Jalurnya berjalan di full-api (api-ess :8211 → HRIS :3389). Dibanding `main` (api-ess :8201 → HRIS :3200), slip November 2026:

| Karyawan | `main` | full-api | Beda |
|---|---|---|---|
| TEGUH 9959542361 | income 8.027.406, THP 7.288.522 | income 7.673.265, THP 6.934.381 | I60 Jaminan Pensiun Comp 124.260 + I62 JHT Company 229.881 tidak tampil |
| EKO 9969863458 | income 37.066.719, THP 30.710.677 | income 35.892.280, THP 29.536.238 | I60 221.726 + I62 952.713 tidak tampil |
| Potongan, baris lain, periode, tanggal posting | sama | sama | |

**Penyebab (kode Payroll rekan, tidak kami ubah):** `Bridge\LegacyPayslipSync::components()` membaca penanda take-home-pay dari `payroll_2026.mst_komponen_gaji`. Di full-api database lama diblokir (`NoLegacyDatabases`), jadi kembali ke aturan cadangan "semua jenis kecuali Employer". I60 dan I62 berjenis Employer, padahal di tabel lama `take_home_pay = 1` (tampil di slip app lama). Master HRIS `/komponen_gaji` tidak punya field take-home-pay.

**Usul untuk rekan:** field `take_home_pay` (Yes/No) di master Salary Item `/komponen_gaji`, isi awal dari `payroll_2026.mst_komponen_gaji` (skrip sekali), lalu `components()` membaca master HRIS. Dicatat di DISKUSI 30. Status: **beda, menunggu rekan.**

### 11.2 Riwayat per tanggal (api-ess)

Dua tempat membaca tipe karyawan pada tanggal tertentu dari salinan `trn_riwayat_tipe_karyawan`: `TemplateMedicalDetailModel::tipe_karyawan` (klaim keluarga per tipe, tanggal kwitansi) dan `MedicalSaldoService::is_probation`. Salinan hanya berisi satu baris "saat ini" per karyawan (mulai tanggal masuk), karena API v1 tidak punya riwayat dan HRIS tidak menyimpan riwayat tipe karyawan (hanya bisa diturunkan dari PCN yang di-Post, data Core HR).

`main` juga sama: LegacySync menulis satu baris saat ini per karyawan. Jadi **perilaku sama dengan `main`, tidak diubah.** Kalau nanti dibutuhkan riwayat yang benar, butuh endpoint v1 riwayat penugasan dari Core HR (rekan).

## 12. Id keluarga klaim Medical lama, rujukan yatim, `generate_nik2` (12-12-2026, usulan)

Tidak ada kode yang diubah di bagian ini. Ketiganya butuh keputusan user atau data production.

### 12.1 Id keluarga klaim Medical lama

- Salinan api-ess memberi id keluarga = NIK × 100 + urutan keluarga HRIS (`HrisCacheSync::rid`). Klaim lama menyimpan `trn_medical.id_keluarga` = id `trn_keluarga` lama, jadi klaim keluarga lama tidak akan menemukan pasiennya (nama pasien kosong di riwayat dan laporan).
- Data lokal: `ess_transaction_api.trn_medical` 6 klaim, 0 klaim keluarga; `ess_transaction` lama juga 0. Tidak ada yang bisa diuji di lokal.
- **Usul:** saat pindah data production, jalankan pemetaan sekali `id_keluarga` lama → id baru dengan mencocokkan NIK karyawan + nama + tanggal lahir (dari `hr_transaksi_2026.trn_keluarga` lama ke keluarga HRIS). Yang tidak cocok dilaporkan, tidak dihapus. Skrip dibuat setelah user setuju dan setelah ada data production untuk diuji.

### 12.2 23 rujukan yatim `created_by` / `updated_by`

- Temuan rekan di data :3300 (6 kolom di master rekrutmen dan `mst_activity`). Di data lokal kita: 0 (dicek semua kolom `created_by`/`updated_by` NIK 10 digit di `talent_recruitment_api` dan `ess_master_api` terhadap `hris_api.employees`).
- Kolom ini hanya catatan siapa yang membuat/mengubah; tidak ada FK lagi dan tidak dipakai untuk aturan.
- **Usul:** dibiarkan apa adanya (data tidak dihapus/diubah). Layar menampilkan NIK tanpa nama bila karyawannya tidak ada di HRIS.

### 12.3 `ess_master_api.generate_nik2`

- Tidak dipanggil dari kode mana pun: full-api (5 aplikasi + hris-backend), `main`, api-hris lama. Tidak ada trigger yang memakainya. Di MariaDB lokal fungsinya juga tidak ada.
- Fungsinya membaca `mst_biodata`, yang tidak ada di `ess_master`, jadi sudah tidak bisa jalan.
- **Usul:** tidak dibuat di database `_api` production (atau dibuat lalu dibiarkan tidak terpakai). Keputusan ke rekan (pemilik build struktur).

## 13. `payroll/cutoff` mengikuti cut-off per bulan Salary (12-12-2026)

Rekan menambahkan cut-off khusus per bulan Salary saat Generate (commit `771d601`, `payroll_runs.cutoff_date`). Endpoint kita `GET payroll/cutoff` sebelumnya hanya membaca Payroll Policy, jadi tanggal mulai PPh/BPJS di kiriman Onboarding portal bisa beda dengan payroll.

| | Sebelum | Sesudah |
|---|---|---|
| Bulan tanpa cut-off sendiri | hari Policy − 1 (lokal: 15) | sama (dicek: Nov/Des 2026 = 15) |
| Bulan Salary dengan `cutoff_date` | tetap Policy | `cutoff_date` bulan itu, `cutoff_day` = hari + 1 |

Test `ApiPublicDataTest::test_the_payroll_cutoff_of_a_month` ditambah (7 OK); `PayrollTest` rekan 23 OK. Bentuk respons tidak berubah. Skema DB tidak berubah.

## 14. Penarik ESS HRIS lewat API ESS (12-12-2026, F1)

`hris:ess-pull` (cuti, izin, koreksi absensi, klaim Medical yang final di ESS → HRIS) sebelumnya membaca tabel ESS langsung lewat koneksi `hris_ess.connection` / `master_connection`. Ini melanggar aturan full-api (satu pemilik per database). Sekarang HRIS bertanya ke api-ess.

| | Sebelum | Sesudah |
|---|---|---|
| Sumber data penarik | query `trn_cuti(_detail)`, `trn_izin(_detail)`, `mst_activity`, `trn_attendance`, `trn_medical` di DB ESS | api-ess `POST hris/pull_final` + `POST hris/pull_gone` (`X-Service-Key`, `HrisOnBehalf:service`, tanpa X-Nik) lewat `App\Services\Hris\Bridge\EssPullSource` |
| Aturan "final" / "batal" | di HRIS | sama persis, dipindah ke api-ess `Hris\HrisPullController` |
| Config HRIS | `hris_ess.connection`, `prefix`, `master_connection` (env `HRIS_ESS_CONNECTION`, `HRIS_ESS_PREFIX`, `HRIS_ESS_MASTER_CONNECTION`) | dihapus; memakai `HRIS_ESS_API_URL` + `HRIS_ESS_SERVICE_KEY` (sudah ada untuk Request Leave/Time) |
| Penulisan ke HRIS (transaksi, `ess_links`, `/medical_claim_payroll`, `attendance_days`) | | tidak berubah |

### Perubahan field & kontrak data (untuk developer / AI)

- **api-ess baru `POST /api/hris/pull_final`** body `{kind: leave|permit|attendance|medical, from: Y-m-d, done: [id sudah diambil, string], limit: 1..1000 (200)}` → `{data: {rows: [...], activities?}}`:
  - `leave`: `{id:int, nik, reason, days:[{date, tipe}]}`; final = approved, tidak rejected/canceled, dan `approved_final_at` terisi bila ada hari `potong_gaji`; ada hari ≥ `from`.
  - `permit`: `{id:int, nik, reason, days:[{date, kode_activity, start_time, end_time}]}` + `activities: {kode: {nama, is_cuti_tidak_dibayar:int, is_late:int}}`.
  - `attendance`: `{id:int, nik, date, time_in, time_out}`; final = `approved_hrd_at`, tidak ditolak atasan/HR, tidak canceled, `date ≥ from`.
  - `medical`: `{id:string, nik, kode_medical_type, tgl_dokumen, klaim_total, klaim_total_penyesuaian, approved_hrd_at}`; final = disetujui HR, tidak ditolak/canceled/cancel approved, `pembayaran_muka = Employee`, `approved_hrd_at ≥ from`.
- **api-ess baru `POST /api/hris/pull_gone`** body `{kind, ids: [string], limit}` → `{data: {rows: [{id, nik, date}]}}` (`date` hanya untuk attendance): yang dibatalkan/ditolak sejak diambil.
- HRIS: `EssLeavePull::runs(object $head)` (dulu `runs(int $id)`), `finalNotTaken()`/`canceledTaken()` mengembalikan array; `EssAttendancePull::reverse(object $r)` (dulu `int $id`); konstruktor keempat penarik menerima `EssPullSource`.
- Test HRIS memakai `tests/Feature/Hris/TableEssPullSource.php` (jawaban seperti api-ess dari tabel uji).

### Hasil uji

| Uji | Hasil |
|---|---|
| Test HRIS `EssLeavePullTest` 2, `EssPermitPullTest` 1, `EssAttendancePullTest` 1, `EssMedicalPullTest` 4 | OK |
| Test api-ess `HrisOnBehalfTest` 4 (daftar rute `hris/*` ditambah), `CheckAccessTest` 12 | OK |
| `pull_final`/`pull_gone` lokal vs query langsung ke `ess_transaction_api` (dari 2026-01-01): cuti 61, izin 3 (ACT005), koreksi absensi 0, medical 3 klaim; batal cuti 58,60,90,112, izin 32 | sama persis |
| `done` dihormati (cuti 61 / izin 3 yang sudah diambil tidak diambil lagi) | OK |
| `hris:ess-pull` nyata (`HRIS_ESS=on`, user `qatest`): medical 2 klaim baru → `/medical_claim_payroll` Open periode 2026-12; jalan kedua 0 diambil | OK |

Skema DB tidak berubah.

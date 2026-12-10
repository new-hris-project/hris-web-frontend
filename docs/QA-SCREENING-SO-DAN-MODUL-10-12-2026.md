# QA: modul tidak bergantung ke Struktur Organisasi + screening bug (10-12-2026)

Cakupan: Business Trip, Medical, Recruitment (HRIS + portal), web-career (Portal 2), mobile ESS (simulator iPhone 17).

## 1. Ringkasan

| # | Area | Jenis | Status |
|---|---|---|---|
| 1 | Recruitment: daftar recruiter Assign PTK | Keputusan pengguna (kembali ke SO) | Selesai, dites |
| 2 | Business Trip: siapa OM | Keputusan pengguna (role akses, bukan SO) | Selesai, dites |
| 3 | Business Trip: email OM | Keputusan pengguna (role akses) | Selesai, dites |
| 4 | Business Trip: Dinas Special Access (atasan otomatis) | Keputusan pengguna (data karyawan, bukan SO) | Selesai, dites |
| 5 | MSS/ESS/portal: nama jabatan | Keputusan pengguna (data karyawan, alias kotak SO dibuang) | Selesai, dites |
| 6 | Business Trip HRIS: daftar hotel di form hotel trip kandidat | Bug | Diperbaiki |
| 7 | Portal 2: kartu interview "Terjadwal" padahal tahap Interview sudah lolos | Bug | Diperbaiki |
| 8 | api-ess: email OM (approve trip dari mobile, Medical) tanpa penerima | Bug | Selesai, dites (lanjutan) |
| 8b | api-ess + api-users-new: semua email gagal dibuat (logo hilang dari repo) | Bug | Selesai, dites (lanjutan) |
| 9 | Saran interviewer (FE 89) dari rantai atasan pemohon PTK di SO | Pertanyaan | **Butuh keputusan** |
| 10 | Report-to di offering letter (pemegang kotak atasan PTK) | Pertanyaan (poin 4) | **Butuh keputusan** |
| 11 | Env lokal: email api-ess, `ACCESS_SERVICE_TOKEN`, `DB_INFORMANCE_DATABASE` | Env lokal | Dicatat |

SO (struktur kotak lama) sekarang hanya dibaca untuk: pembuatan PTK (kotak vacant, approver PTK berjenjang, saran interviewer, level C&B dari kotak PTK) dan daftar recruiter saat Assign Recruiter.

## 2. Sebelum → Sesudah

1. **Daftar recruiter Assign/Change Recruiter (FE 82)**
   - Sebelum: dari HRIS `recruitment-recruiters` (user yang User Group-nya membuka Recruitment Process); HRIS menolak `nik_recruiter` di luar daftar itu (`NOT_RECRUITER`).
   - Sesudah: dari portal `talent-requests/recruiters` (pemegang kotak di bawah `recruiter_root_so_detail_id`, seperti app lama). HRIS meneruskan pilihan, portal yang mengecek (`OfferingRoles::isRecruiter` membaca SO juga untuk panggilan HRIS).
2. **OM Business Trip (upload booking/tiket, book, issue, inbox OM)**
   - Sebelum: pemegang kotak SO yang nama jabatannya diawali "OM " (`DinasOmAssignmentModel::officeManagement`).
   - Sesudah: punya tombol kerja Accommodation & Transport (kunci `OM_KEYS`: book/issue/edit/cancel/create_room/cancel_trip/close_trip). Di HRIS = tombol Add/Edit/Post/Delete menu `/ess_transport_accommodation` di User Group. Sama dengan api-ess.
3. **Email untuk OM (hris-backend)**
   - Sebelum: semua pemegang kotak OM.
   - Sesudah: `RoleHolders::om()` = user aktif HRIS yang User Group-nya punya tombol kerja di Accommodation & Transport (atau cache `access_holders:...send_email` bila ada).
4. **Dinas Special Access, atasan otomatis (`DinasHierarchyService::superior_niks`)**
   - Sebelum: pemegang kotak di atas kotak pemohon (SO).
   - Sesudah: rantai atasan langsung di data karyawan HRIS (`employees.manager_employee_id`), grup level dari `/tingkat_jabatan.kode_jl_group`. Aturan tetap: pemohon grup C–H, atasan grup C–H yang lebih tinggi. Karyawan resign tidak ikut (rantai berhenti).
5. **Nama jabatan (MSS Team, profil sync, upload Informance, portal `EmployeePosition`)**
   - Sebelum: alias kotak SO yang dipegang hari ini, kalau tidak ada nama `mst_posisi`.
   - Sesudah: nama `mst_posisi` dari riwayat posisi karyawan.
6. **Form baris hotel trip kandidat (HRIS 101)**
   - Sebelum: daftar hotel kosong untuk trip kandidat (hanya "Other Hotel"), hotel yang sudah dipilih tidak tampil.
   - Sesudah: daftar hotel dimuat dengan `kode_candidate` (sama dengan wizard 105).
7. **Portal 2 beranda, kartu Interview (web-career)**
   - Sebelum: "TERJADWAL" + "Tambah ke kalender" tetap tampil walau tahap Interview sudah lolos (sesi interview tidak pernah ditutup HR; di app lama `closeSession` juga tidak dipakai layar mana pun).
   - Sesudah: bila tahap Interview lolos/gagal, label = hasil tahap ("Lolos"/"Tidak lolos") dan tautan kalender disembunyikan.

8. **Email OM dari mobile (api-ess) tanpa penerima** (lanjutan 10-12, keputusan pengguna)
   - Penyebab: api-ess bertanya `GET api-users-new /api/access/holders`; endpoint itu ada di repo lama (`api-users-new` commit `1f5153a`) tetapi tidak ikut tersalin ke `hris-ess-recruitment` → selalu 404 → penerima kosong, email dilewati diam-diam (hanya warning log). Kalaupun disalin, ia membaca role api-users-new, bukan User Group HRIS.
   - Sebelum: email "Business trip approved/changed/needs booking" dan email OM Medical dari api-ess tidak pernah terkirim (juga production).
   - Sesudah: api-ess bertanya ke HRIS `GET {HRIS_ESS_URL}/role-holders?key=…` dengan header `X-Service-Key`. HRIS menjawab dari User Group: Business Trip = tombol kerja (Add/Edit/Post/Delete) Accommodation & Transport; Medical = tombol **Approve** Medical Process. Tanpa `HRIS_ESS_URL` api-ess tetap bertanya ke api-users-new seperti dulu.
8b. **Semua email ESS gagal dibuat: logo hilang**
   - Penyebab: template `ess.blade.php`/`approval_request.blade.php` menyisipkan `storage/logo/logo.png`; file itu ter-commit di repo lama (`f9a8e11c`) tetapi tidak ikut snapshot "code only" (`0758a08`). Error: "Email not sent: Trying to access array offset on value of type null" (sebelumnya dikira masalah env lokal, bagian 5).
   - Sebelum: setiap email api-ess (approval, OM, notifikasi) gagal; api-users-new juga tanpa logo.
   - Sesudah: `storage/logo/logo.png` dipulihkan di api-employee-self-service, api-users-new, dan hris-backend (identik dengan repo lama api-ess/api-hris). Template `ess`/`approval_request` api-ess dan `ess` api-users-new kini memakai `@if (is_file(storage_path('logo/logo.png')))` seperti template HRIS, jadi tanpa logo email tetap terkirim (dites: tanpa logo → email terbentuk). Test `tests/Unit/EmailLogoTest.php` menjaga file tetap ada.

9. **Report To / Melapor kepada seragam** (keputusan pengguna: seperti app lama)
   - Sumber tetap app lama: `ReportTo::slotFor` = kotak grup E ke atas pertama di atas kotak PTK; offering letter mencetak nama jabatan kotak itu, NIK pemegangnya disimpan sebagai `nik_atasan`.
   - Sebelum: isian awal Report To di C&B Proposal = pemegang kotak **tepat** di atas kotak PTK (contoh PTK2026120001: RINA), sedangkan offering letter/kontrak = EKO; jabatan atasan di surat kontrak = kotak pertama yang dipegang atasan ("Recruiter (uji)"), berbeda dengan offering letter.
   - Sesudah: isian awal C&B Proposal (`TrnOfferingModel::suggestion`) = `ReportTo::slotFor(kotak PTK).nik` (EKO); surat kontrak "Melapor kepada" = nama + jabatan kotak Report To bila atasan = pemegangnya ("EKO PURNOMO DUMMY (Finance & Accounting Manager)"); bila HR memilih orang lain di Edit Terms, jabatan orang itu sendiri.
   - Tidak dikerjakan (modul Core HR, milik rekan): Report To belum dikirim ke HRIS New Employee; HRIS belum punya isian atasan (`employees.manager_employee_id` tidak diisi transaksi mana pun).

10. **Alias kotak tidak ditampilkan lagi sebagai nama jabatan** (keputusan pengguna 10-12: "buang, hanya di tampilan"; data alias di struktur tidak diubah)
   - Sebelum: alias kotak muncul sebagai nama jabatan di profil login (api-users-new), Position Title offering letter, Report To, jabatan atasan/penanda tangan surat kontrak, nama posisi PTK (HRIS, MSS, notifikasi, review Shortlist MSS), judul lowongan di web-career, C&B Proposal. Contoh: EKO tampil "Recruiter (uji)".
   - Sesudah: semua tampilan itu memakai `mst_posisi.nama` (EKO: "Recruiter"). Pemilih kotak saat membuat PTK (daftar kotak kosong HRIS/MSS, `OrgSlots`, `MSSController` vacant/intern/nodeHolders) TETAP menampilkan alias, karena di situ alias membedakan dua kotak berposisi sama. Pencarian PTK masih mencocokkan alias.

11. **Atasan karyawan baru dari Pass Onboarding** (keputusan pengguna 10-12: HRIS punya isian atasan, HRIS sumber utama + salin ke `mst_biodata.nik_superior_01`, isian awal = Report To)
   - Sebelum: Report To tidak dikirim ke HRIS; karyawan baru tanpa atasan (`employees.manager_employee_id` hanya dari impor awal, `nik_superior_01` tidak diisi siapa pun) → approval ESS, exit clearance, Dinas Special Access tanpa atasan.
   - Sesudah (bagian Recruitment): portal `HrisTransfer` mengirim `employee_profile.nik_atasan`; bridge HRIS `RecruitmentNewEmployee::map` meneruskannya sebagai `profile.manager_employee_no` begitu New Employee punya field itu. Isian di New Employee/PCN + penyalinan ke tabel lama = Core HR (rekan): prompt `docs/PROMPT-ATASAN-KARYAWAN-CORE-HR.md`.
   - Temuan untuk diskusi LegacySync: bila `HRIS_LEGACY=on`, LegacySync menghapus lalu mengisi ulang `mst_biodata` tanpa `nik_superior_01/_02` → atasan ESS semua karyawan hilang. Tidak diubah (menunggu diskusi).

## 3. Matriks test

| Test | Hasil |
|---|---|
| HRIS `RecruitmentPortalTest` | 11 OK |
| HRIS `RolesNotStructureTest` (baru: rantai atasan HRIS, OM dari User Group) | 2 OK |
| HRIS 27 file test Dinas/Business Trip (`seedOm` kini menanam role) | OK, kecuali `DinasDestinationAdjustmentTest` (gagal juga di HEAD: tabel `trn_dinas_hotel` tidak dibuat test) |
| HRIS `DinasHierarchyTest`, `DinasEmployeeOptionTest`, `MedicalEssTest`, `BusinessTripTest`, `OrganizationTest` | OK |
| api-ess suite penuh vs HEAD | tidak ada kegagalan baru (1 flaky, lolos saat diulang) |
| portal unit | 128 OK (feature `ExampleApiTest` gagal migrasi SQLite, sudah dari sebelumnya) |
| web-career `tsc --noEmit` | OK |
| Sweep 70 endpoint GET BT/Medical/Recruitment lewat proxy HRIS | semua OK (yang gagal = path tebakan saya) |
| Daftar recruiter lewat HRIS → portal | EKO PURNOMO DUMMY (pemegang kotak recruiter uji) |
| `superior_niks` data lokal: 9954656631 (C1) | → 9953836137 (D1), 9969863458 (E1) |
| Portal 2 CAND UAT: kartu Interview | "LOLOS", tanpa tautan kalender |
| Mobile ESS (TEGUH): daftar trip, detail DNS/2026/12/00004 | tampil benar |
| HRIS `role-holders`: tanpa kunci / kunci salah / kunci belum diset | 401 |
| HRIS `role-holders`: kunci benar, OM BT / Medical | `[pemegang Post A&T]` / `[pemegang Approve Medical Process]`; kunci lain 422; bridge off 404 (`RolesNotStructureTest` 3 OK) |
| api-ess `holders()`: dengan HRIS / tanpa kunci / tanpa HRIS | tanya HRIS + `X-Service-Key` / tidak memanggil apa pun / tanya api-users-new (`OmByRoleTest` 6 OK, `EmailLogoTest` 1 OK) |
| api-ess suite penuh sebelum vs sesudah | 53 gagal = 53 gagal (sama persis, tabel DB test lama) |
| Lokal nyata: api-ess → HRIS 3200 → role-holders | BT dan Medical = 9903103121 (FAJAR, `om.uji`) |
| Lokal nyata: kirim email OM ke log | sebelum logo dipulihkan: gagal; sesudah: terbentuk, To = email dummy FAJAR, Subject "Business trip approved" |
| Lokal nyata: kirim email OM sungguhan ke pengguna (SMTP dari `.env` api-ess lama, atas izin pengguna) | penerima dari HRIS benar (FAJAR → sementara diarahkan ke email pengguna); **SMTP menolak login (Gmail 535, username/password tidak diterima)**, email tidak terkirim. `.env` lokal dan email FAJAR dikembalikan. |
| Report To: isian awal C&B offering 1 & 2 / surat kontrak onboarding 2 & 3 | EKO / "EKO PURNOMO DUMMY (Finance & Accounting Manager)"; portal unit 128 OK |
| Alias: jabatan EKO / ReportTo kotak 396 / kontrak | "Recruiter" (sebelumnya "Recruiter (uji)") / Finance & Accounting Manager / tanpa alias; portal unit 128 OK, api-users-new 20 OK, api-ess 53 gagal = sebelum |
| Pass Onboarding: payload onboarding 3 / bridge tanpa & dengan field `manager_employee_no` | `nik_atasan` = 9969863458 / diabaikan & diteruskan (`RecruitmentSuperiorTest` 1 OK, `RecruitmentPortalTest` 11 OK, portal unit 128 OK) |
| Lokal nyata: kirim ulang dengan App Password Gmail baru (`hris-api-employee-self-service`, diisi pengguna) | penerima dari HRIS = FAJAR (sementara diarahkan ke email pengguna) → **terkirim** (SMTP OK, tanpa error). Email FAJAR dikembalikan. |

Tidak dites di browser HRIS: panel browser tidak bisa diberi sesi tanpa menampilkan token/password. Perlu login pengguna di panel bila ingin klik-uji 82/101.

## 4. Temuan yang butuh keputusan

- ~~(8) Email OM dari api-ess~~: SELESAI (lihat Sebelum → Sesudah 8 dan 8b).
- ~~(9) Saran interviewer~~: dicek ulang, interviewer **sudah dipilih bebas oleh recruiter** (Add User = karyawan mana pun), saran dari SO hanya tombol opsional, sama dengan app lama (`dialog_form_interview.dart`). Tidak diubah.
- ~~(10) Report-to di offering letter~~: DIPUTUSKAN pengguna 10-12 = (1) seperti app lama; dikerjakan (lihat Sebelum → Sesudah 9).
- Risiko terkait LegacySync: tabel portal punya FK `created_by` → `mst_biodata`. User HRIS yang NIK-nya belum ada di `mst_biodata` lama gagal menyimpan (log portal 09-12 11:17, `trn_onboarding`).

## 5. Observasi env lokal (bukan bug kode)

- api-ess `.env` lokal: pengirim email (`MAIL_FROM_*`) kosong dan `MAIL_MAILER=log` (email hanya ke log); error "Trying to access array offset on value of type null" ternyata logo hilang (8b), bukan env; `ACCESS_SERVICE_TOKEN` kosong; `DB_INFORMANCE_DATABASE` kosong (MSS `employee/{nik}` gagal "Incorrect database name ''"). Production wajib mengisi ketiganya.
- Tidak ada lowongan aktif di data lokal, jadi web-career menampilkan "0 posisi" (benar).

- Kredensial SMTP di `.env` api-ess lama ditolak Gmail (535). Production perlu kredensial SMTP yang valid (mis. App Password Gmail baru) agar email ESS terkirim.

## 6. Skema DB

**Tidak ada perubahan skema.** Tidak perlu migrate atau SQL.

## 7. Perubahan field & kontrak data (untuk developer / AI)

- HRIS `PUT /hris-api/recruitment-portal/talent-requests/{kode}/recruiter`: HRIS tidak lagi menolak dengan `NOT_RECRUITER`; validasi di portal (`nik_recruiter` harus pemegang kotak tim recruitment). `GET /hris-api/recruitment-recruiters` tetap ada tetapi tidak dipakai layar.
- FE 82: Assign/Change Recruiter memanggil `rpApi('GET','talent-requests/recruiters?limit=50&search=')`.
- Portal `OfferingRoles::isRecruiter($nik)`: selalu cek SO (juga untuk panggilan HRIS).
- hris-backend `DinasBookingService::OM_KEYS` (konstanta baru) dan `is_om()` = `AccessKeyService::holds_any($nik, OM_KEYS)`; untuk panggilan HRIS kunci = tombol User Group (`hris_internal_keys`).
- hris-backend `App\Services\Hris\RoleHolders` (baru): `niks($menu, $buttons)`, `om()`, `OM`, `OM_EMAIL_KEY`. `DinasNotificationService::om_niks()` memakainya.
- hris-backend `DinasHierarchyService::superior_niks($nik, $date)`: sumber = `hris.employees.manager_employee_id` + `master_records /tingkat_jabatan`; `select_superiors()` tidak berubah.
- api-ess `PositionName::forNiks`, `TeamController`, `SyncController`, `InformanceUploadController`, portal `EmployeePosition`: `nama_jabatan` = `mst_posisi.nama` (tanpa alias kotak).
- FE 101 `hotels(kota, nik, kodeCandidate)`: `GET dinas_hotels?kode_kota=&kode_candidate=` untuk trip kandidat.
- web-career `portal/(app)/page.tsx`: label kartu Interview mengikuti `findStep(process,'interview').progress` bila `passed`/`failed`.
- Test: `tests/Support/DinasDatabaseTestCase::seedOm(string ...$niks)` menanam OM lewat cache kunci akses, bukan tabel SO.
- **Baru (lanjutan 10-12): `GET /hris-ess/role-holders?key=<send email key>`** (hris-backend, `Hris/Bridge/EssRoleHoldersController`, middleware `Hris/ServiceKey`). Header `X-Service-Key` = `config('hris_bridge.service_key')` (env `HRIS_ESS_SERVICE_KEY`); hanya bila `HRIS_BRIDGE=on` (selain itu 404). Jawaban `{success, message, data:{key, niks:[...]}}`; 401 kunci salah/kosong; 422 key tidak terdaftar. Key terdaftar = `RoleHolders::EMAIL_ROLES`: `hris_web.om.ess_transport_accommodation.send_email` → `/ess_transport_accommodation` [Add, Edit, Post, Delete]; `hris_web.ess.ess_medical_claim.send_email` → `/ess_medical_claim` [Approve].
- hris-backend `RoleHolders::MEDICAL`, `EMAIL_ROLES`, `forEmailKey($key)` (baru).
- `scripts/serve-hris.mjs`: meneruskan header `x-service-key` hanya untuk `/hris-ess/role-holders`.
- api-ess `config('services.hris_ess.service_key')` (env `HRIS_ESS_SERVICE_KEY`, baru). `AccessKeyService::holders($key)`: bila `HRIS_ESS_URL` terisi → HRIS `role-holders` (+`X-Service-Key`); kosong → api-users-new `/api/access/holders` (+`X-Service-Token`) seperti dulu. Cache `access_holders:<key>` dan jeda gagal 15 dtk tidak berubah.
- api-ess dan api-users-new: `storage/logo/logo.png` kembali ter-commit (dipakai template email).
- Template email api-ess (`emails/ess`, `emails/approval_request`) dan api-users-new (`emails/ess`): logo hanya disisipkan bila file ada. hris-backend `storage/logo/logo.png` ditambahkan (template HRIS sudah punya pengaman).
- Portal `TrnOfferingModel::suggestion()['nik_atasan']` = `ReportTo::slotFor(id_struktur_organisasi_detail PTK)['nik']` (sebelumnya pemegang kotak induk langsung). Portal `OnboardingController::letterContent` `tugas.melapor_kepada.jabatan` = `ReportTo` `nama` bila `nik` sama, selain itu `OfferingRoles::positionNameOfNik`.
- Nama jabatan tampilan tanpa alias kotak: api-users-new login `nama_posisi` = `mst_posisi.nama` (`App\Support\PositionName` dihapus); portal `TalentRequest::select` & `PublicJobController` `posisi_nama`, `CnbProposalSheet` `posisi`, `OfferingRoles::positionNameOfSlot`, `ReportTo` `nama`, offering letter `Position Title` = `mst_posisi.nama` (`OfferingRoles::aliasOfSlot` dihapus); api-ess `talentRequestRow.posisi.nama`, aktivitas PTK, `ScreeningReviewReader.posisi_nama` = `mst_posisi.nama`. Kolom `mst_struktur_organisasi_detail.alias` tetap ada dan tetap dikirim di endpoint pemilih kotak.
- Portal → HRIS `POST hris-bridge/new_employee_form`: `employee_profile.nik_atasan` (baru, NIK atasan = Report To offer, boleh null). HRIS bridge: `profile.manager_employee_no` diisi dari `nik_atasan` hanya bila `config('hris_new_employee.profile.manager_employee_no')` ada (belum ada; Core HR).

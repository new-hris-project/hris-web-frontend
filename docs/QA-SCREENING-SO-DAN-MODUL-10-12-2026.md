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
| 8 | api-ess: email OM (approve trip dari mobile, Medical) tanpa penerima | Bug desain | **Butuh keputusan** |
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

Tidak dites di browser HRIS: panel browser tidak bisa diberi sesi tanpa menampilkan token/password. Perlu login pengguna di panel bila ingin klik-uji 82/101.

## 4. Temuan yang butuh keputusan

- **(8) Email OM dari api-ess tanpa penerima.** api-ess memanggil `GET api-users-new /api/access/holders?key=...send_email`, tetapi endpoint itu **tidak ada** di api-users-new. Akibatnya email OM yang dikirim api-ess (trip di-approve atasan dari mobile, klaim Medical di-approve) tidak pernah terkirim, juga di production. Pilihan: (a) tambah endpoint holders di api-users-new, atau (b) api-ess bertanya ke HRIS (bridge) siapa pemegang tombol User Group, sama seperti hris-backend `RoleHolders`. Saran: (b), karena role kini dari User Group HRIS.
- **(9) Saran interviewer** memakai rantai atasan pemohon PTK di SO. Polanya sama dengan approver PTK (konsep lama), jadi dibiarkan. Ubah ke data karyawan?
- **(10) Report-to di offering letter** (poin 4).
- Risiko terkait LegacySync: tabel portal punya FK `created_by` → `mst_biodata`. User HRIS yang NIK-nya belum ada di `mst_biodata` lama gagal menyimpan (log portal 09-12 11:17, `trn_onboarding`).

## 5. Observasi env lokal (bukan bug kode)

- api-ess `.env` lokal: pengirim email belum lengkap → "Email not sent: Trying to access array offset on value of type null"; `ACCESS_SERVICE_TOKEN` kosong; `DB_INFORMANCE_DATABASE` kosong (MSS `employee/{nik}` gagal "Incorrect database name ''"). Production wajib mengisi ketiganya.
- Tidak ada lowongan aktif di data lokal, jadi web-career menampilkan "0 posisi" (benar).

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

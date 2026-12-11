# QA IDP & Talent Development: database `talent_development`, tanpa informance (10-12-2026)

Permintaan pengguna:
- Database `informance` tidak ikut ke HRIS baru, jadi tidak boleh dipakai lagi.
- IDP dan Talent Development harus memakai database `talent_development`, baik di HRIS maupun di mobile ESS.
- Database `talent_acquisition` tidak dipakai lagi dan dibiarkan apa adanya.
- Form Add/Edit IDP tampil sebagai halaman (bukan pop-up), dan tampilan IDP + Talent Development dirapikan.

## Ringkasan

| # | Perbaikan | Repo |
|---|---|---|
| D1 | Menu IDP HRIS memakai tabel `talent_development` (sebelumnya `module_records` `/idp`, tidak tersambung ke mobile) | backend + frontend |
| D2 | ~~Menu Talent Development HRIS = ringkasan IDP~~ → diganti TD1–TD6 (bagian "IDP dan Talent Development dipisah") | backend + frontend |
| D3 | Hak "lihat semua" IDP/Talent/karyawan di mobile ESS dari User Group HRIS, bukan tabel `informance.roles_00_*` | backend + api-ess |
| D4 | api-ess tidak lagi memakai database informance sama sekali | api-ess |
| D5 | Jabatan kosong di IDP (riwayat posisi tabel lama tidak diisi HRIS baru) diisi dari data karyawan HRIS | backend |
| D6 | Form Add/Edit IDP berupa halaman penuh dengan desain baru; layar Talent Development dengan KPI + bar performance | frontend |

## Sebelum → Sesudah

**D1 IDP**
- Sebelum: menu IDP HRIS baru adalah form generik (`module_records`, Open → Approved → Closed). IDP yang dibuat HR tidak muncul di My Task mobile, dan progres dari mobile tidak terlihat di HRIS.
- Sesudah: halaman baru `110-hris-idp.js` memanggil `IdpController` lama lewat `/hris-api/development/{path}`, dengan data di `talent_development.trn_idp*`. Fiturnya sama dengan HRIS lama:
  - daftar dengan cari dan filter Tipe IDP
  - Add/Edit (target; target yang sudah punya actual hanya bisa ganti PIC dan tidak bisa dihapus)
  - Detail (progres, actual dari mobile, jumlah file, review)
  - Upload File (pdf/gambar/xls, maks 2 MB)
  - Cancel IDP (alasan wajib)

**D2 Talent Development**
- Sebelum: form generik `module_records` `/talent_development`.
- Sesudah: ringkasan IDP dari `GET talent_development`. Talent pool = tipe IDP, performance = rata-rata capaian target, program = jenis development. Layar ini read only, seperti HRIS lama.

**D3 Hak "lihat semua"**
- Sebelum: api-ess membaca `informance.roles_00_idp_all`, `roles_00_td_all`, `roles_00_employees_all` (hanya dicek ada atau tidaknya NIK).
- Sesudah: api-ess bertanya ke HRIS `GET hris-ess/role-holders?key=…`, dengan pemetaan berikut:
  - `ess.idp.view_all` = user yang User Group-nya membuka menu IDP (`/idp`)
  - `ess.talent_development.view_all` = menu Talent Development (`/talent_development`)
  - `ess.employees.view_all` = menu Facecard (`/rpt_facecard`)

  Grup admin juga termasuk. Kalau HRIS tidak menjawab, tidak ada yang melihat semua; setiap orang tetap melihat dirinya sendiri dan timnya.

**D4 informance di api-ess**
- Sebelum: binding `db_informance`, properti `ParentModel::$informance`, dan 11 model di informance: `Roles00*` (3), `TrnInspection01/02`, `TrnKnowledge01/02/03`, `TrnNotes01/02`, `TrnTalentPool`.
- Sesudah: semuanya dihapus.
  - `sync/notes`, `sync/knowledge`, `sync/inspection`, dan `sync/inspectionPhoto` (fitur app lama, tidak ada di mobile baru) menjawab sukses dengan daftar kosong.
  - `getSyncDataSize_new` mengisi `knowledge` = 0.
  - `DB_INFORMANCE_DATABASE` tidak perlu diisi lagi.

**D5 Jabatan**
- Sebelum: `searchEmployee`, `jabatan_staff/leader/pic`, dan `posisi` kosong, karena API lama membaca `trn_riwayat_posisi`.
- Sesudah: `DevelopmentController::finish` mengisi field yang kosong dari `employees.job_title_code` → master `/posisi`.

**D6 Tampilan**
- Sebelum: Add/Edit IDP berupa pop-up, dan tabel Talent Development polos.
- Sesudah:
  - Add/Edit IDP adalah halaman. Bagian 1 "IDP Information" berisi kartu orang Mentee/Mentor, tipe, tanggal, durasi otomatis, dan keterangan. Bagian 2 "Development Targets" berisi kartu target bernomor (chip kompetensi/development/periode, toggle "Actual input by", tanda kuning untuk target yang terkunci). Tombol Save/Cancel menempel di bawah.
  - Talent Development menampilkan KPI (jumlah, aktif, expired, rata-rata performance), kolom karyawan dengan avatar dan jabatan, chip talent pool/program, serta bar performance berwarna.

## Perubahan field & kontrak data (untuk developer / AI)

- **Endpoint HRIS baru:** `GET|POST|PUT /hris-api/development/{path}` (`App\Http\Controllers\Hris\DevelopmentController`, turunan `LegacyModuleController`). Path yang boleh dipanggil adalah rute lama `routes/api.php` blok IDP:
  - `kompetensi_mentoring`, `developmentType`, `searchEmployee?text`
  - `idp?page&limit&text&type&mentor&mentee&start_date&end_date`, `idp/{id}`
  - `POST idp`, `PUT idp/{id}`, `PUT cancel_idp/{id} {cancel_reason}`, `PUT upload_file_idp/{id} {file_idp_base64}`
  - `idp_report`, `idp_report_expired`, `idp_all`, `talent_development?page&limit&text`

  Body dan respons sama dengan API lama (lihat model Flutter `lib/modules/development/idp/model/model_idp.dart`).
- **Hak** (`App\Services\Hris\DevelopmentAccess`), kunci `access_routes` → menu/tombol User Group:
  - `hris_web.development.idp.view` → `/idp`
  - `.create` → Add, `.edit` → Edit, `.cancel` → Delete, `.upload_file` → Upload
  - `hris_web.development.talent_development.view` → `/talent_development`
- **`LegacyModuleController::finish(string $name, array $data): array`** (baru, bawaan = tidak mengubah): hook untuk mengubah jawaban sukses sebelum dikirim ke layar. `DevelopmentController` memakainya untuk mengisi `jabatan_leader`, `jabatan_staff`, `jabatan_pic`, `nama_jabatan`, dan `posisi` yang kosong dari NIK di sebelahnya.
- **`RoleHolders::VIEW_ROLES`** (baru) dan `forEmailKey()` menerima kunci `ess.idp.view_all`, `ess.talent_development.view_all`, `ess.employees.view_all`. `niks($menu, [])` = pemegang menu tanpa syarat tombol, termasuk grup admin. Respons `hris-ess/role-holders` tidak berubah: `{data:{key,niks}}`.
- **api-ess:**
  - `App\Services\ViewAllRoles` baru (`idp()`, `talentDevelopment()`, `employees()`), yang memakai `AccessKeyService::holders()` (HRIS role-holders, cache `access.cache_seconds`).
  - Dipakai di `BaseController::can_see_employee`, `IDPActualController`, `TalentDevelopmentActualController`, dan `SyncController`. `isset($roles)` diganti `$roles ?` karena nilainya kini bool.
- **Frontend:**
  - `prototype/server/110-hris-idp.js` (baru, sudah masuk daftar build). Route `/idp` dan `/talent_development` tidak lagi memakai `module_records`.
  - Data lama `module_records` `/idp` dan `/talent_development` tidak dipakai (lokal: 0 baris).

## Matriks test

| # | Uji | Hasil |
|---|---|---|
| T1 | Proxy: kompetensi, development type, searchEmployee (jabatan terisi), list IDP/Talent/idp_all | OK |
| T2 | Buat IDP lewat HRIS (TEGUH mentee, EKO mentor) → `talent_development.trn_idp` IDP202612001 | OK |
| T3 | api-ess `GET idp`: TEGUH dan EKO melihat IDP, FITRI tidak | OK |
| T4 | TEGUH mengisi actual + foto (api-ess `POST idp_actual`), EKO memberi review "Memuaskan" | OK |
| T5 | Detail HRIS menampilkan progres 1/4, actual, file, review | OK |
| T6 | Edit: validasi (end < start, due date di luar periode, target kosong, qty 0) sama dengan app lama | OK |
| T7 | Edit dari halaman (tambah target kedua, ubah keterangan) tersimpan | OK |
| T8 | Target yang punya actual terkunci (hanya PIC), tombol Remove nonaktif | OK |
| T9 | Upload File (png) dan Cancel IDP (tanpa alasan ditolak; dengan alasan → hilang dari daftar) | OK |
| T10 | Talent Development: performance 12,5%, program Mentoring/Coaching | OK |
| T11 | User tanpa menu IDP (`medreq.uji`): list, talent, lookup, cancel → NO_ACCESS | OK |
| T12 | HRIS role-holders `ess.*.view_all` → pemegang menu; kunci asing → 422 | OK |
| T13 | api-ess `sync/idp_new`, `sync/knowledge` (kosong, sukses) | OK |
| T14 | `DevelopmentTest` 2 OK (30 assertion); `MedicalEssTest` 2, `BusinessTripTest` 5, `EssFaceCardTest` 1, `OrganizationTest` 3 OK | OK |
| T15 | api-ess suite: 52 gagal sebelum = 52 gagal sesudah (daftar identik, masalah data dev lama) | tanpa regresi |

## Observasi (belum diperbaiki, butuh keputusan)

- **O1 Penilaian bintang Talent Development** (`talent_development_nilai`) hanya ada di DB `talent_acquisition`, yang tidak dipakai lagi.
  - Model `TrnPenilaianModel` api-ess masih menunjuk ke sana. Sejak sebelumnya, simpan penilaian juga sudah gagal karena FK ke tabel lama (komentar di `TalentDevelopmentActualController`).
  - Akibatnya, `sync/getSyncDataSize_new` lengkap gagal di lokal (tabel tidak ditemukan), dan mobile menampilkan ukuran 0 (dibungkus try/catch).
  - Pilihan: buat tabel `talent_development_nilai` di DB `talent_development` (perubahan skema), atau buang fitur penilaian.
- **O2 Program Talent Development di My Task mobile** (`trn_talent_development`, target, actual) dulu dibuat di aplikasi Talent Acquisition. Aplikasi itu tidak dipakai lagi, dan HRIS lama tidak punya layar untuk membuatnya, sehingga data baru tidak akan ada. Menu Talent Development HRIS (seperti HRIS lama) hanya ringkasan IDP.
- O3: file Upload IDP tersimpan di `hris-backend/storage/idp/...`. File uji lokal dipindah ke `file-uji-lokal/hris-backend-storage/idp` (symlink, di-exclude git lokal).

## Lanjutan 10-12-2026 (malam): mobile ESS online, mentor melihat mentee

Permintaan pengguna:
- Penilaian ditiadakan dulu.
- Mentor bisa melihat (1) inputan mentee, (2) task mentee, dan (3) daftar mentee.
- IDP & Talent Development di mobile bisa mode online, tanpa Download.

Temuan: mobile sudah punya Online mode (Profile → Online mode), lengkap dengan API online (`idp_target_by_nik`, `idp`, `idp_actual_new`; Talent setara). Namun bawaannya **mati**, dan logout mengembalikannya ke mati. Akibatnya setiap user baru melihat "No IDP data on this phone · Download data".

| # | Sebelum | Sesudah | File (mobile-employee-self-service-ai) |
|---|---|---|---|
| M1 | Online mode bawaan mati; setelah logout/login harus Download dulu | Bawaan **menyala**: My Task IDP/Talent langsung dari server. Mati hanya bila user sendiri mematikannya di Profile (`kv online_mode != false`) | `informance/shared/controller/informance_store.dart` |
| M2 | Detail mentee (My Mentee → kartu): badge "Your task" menutupi status pekerjaan mentee | Setiap target menampilkan status entri terakhir mentee (Not started / Belum direview / kualitas), "n entries · last dd MMM", dan "you can log too" bila mentor/PIC juga boleh mencatat. Ketuk target → riwayat semua inputan (teks, foto, review, komentar) | `development/screen/screen_development_mentee.dart` |
| M3 | Tombol detail target bertuliskan "Log progress}" (kurung kurawal nyasar) | "Log progress" / "Log today's progress" (id: "Catat progres" / "Catat progres hari ini") | `screen_development_entries.dart`, `translations/id.dart` |
| M4 | UI penilaian bintang Talent (kartu Penilaian, tombol "Lihat nilai", hitungan rating) tampil | Disembunyikan lewat `const ratingsEnabled = false` (`model_development.dart`); kode tetap ada untuk diaktifkan nanti | `screen_development_mentee.dart`, `screen_development.dart`, `model_development.dart` |

Tidak ada perubahan backend atau API untuk bagian ini.

### Perubahan field & kontrak data (tambahan)
- Mobile: kunci penyimpanan lokal `online_mode` sekarang dibaca sebagai menyala bila tidak ada (sebelumnya mati). Endpoint tidak berubah.
- Mobile: konstanta baru `ratingsEnabled` (`model_development.dart`). Jika `true`, semua UI penilaian Talent muncul lagi. Endpoint `penilaian/{id}` tetap ada.
- Terjemahan baru (`id.dart`): `Log today's progress`, `@n entries · last @date`, `you can log too`.

### Matriks test (simulator iPhone 17, Online mode, tanpa Download)
| # | Langkah | Hasil |
|---|---|---|
| T16 | TEGUH (mentee): My Task IDP tampil 3 target, 33%, review "Memuaskan" dari EKO | OK |
| T17 | Logout TEGUH → login EKO (mentor): My Task langsung online, tanpa Download | OK (setelah M1) |
| T18 | EKO My Mentee: daftar mentee TEGUH (High Potential 33%, "1 to review"), filter All / As Mentor / As PIC | OK |
| T19 | EKO buka TEGUH: 3 target dengan status mentee per target (Not started / Memuaskan / Belum direview) + jumlah entri | OK (setelah M2) |
| T20 | EKO buka target "Membuat laporan analisa muatan": riwayat inputan TEGUH, review + komentar EKO | OK |
| T21 | EKO tab Mentoring: entri yang perlu direview (entri FITRI/PIC pada IDP TEGUH); filter Needs review / All / Reviewed | OK |
| T22 | TEGUH mencatat progres baru lewat API ESS (`POST idp_actual`), lalu EKO tarik layar ke bawah: entri baru muncul, badge Mentoring 1 → 2 | OK |
| T23 | `flutter analyze` bersih; `flutter test` 215 OK (5 skip) | OK |

Observasi:
- O4: foto entri pada mode online tidak tampil, karena server mengirim path file, bukan isi base64. Ini sudah tercatat di komentar kode sebelumnya. Mode offline (Download) menampilkan foto.
- O5: Talent Development di mobile tetap kosong sampai ada program `trn_talent_development` (lihat O2).

## Lanjutan 10-12-2026 (malam): IDP dan Talent Development dipisah

Koreksi pengguna: IDP dan Talent Development adalah **2 fitur yang berbeda**. IDP memakai tabel IDP (`trn_idp*`), sedangkan Talent Development memakai tabel development (`trn_talent_development*`). Keduanya perlu diperbaiki di HRIS dan mobile ESS.

Bagian ini **menggantikan D2** dan menjawab **O2** dan **O5**: program Talent Development sekarang dibuat di HRIS.

| # | Sebelum | Sesudah | Repo |
|---|---|---|---|
| TD1 | Menu Talent Development HRIS = ringkasan IDP (`IdpController::get_talent_development`, read only) | Layar sendiri atas `talent_development.trn_talent_development*`: daftar (cari, filter Active/Canceled/All), Detail (target + progres dari mobile + review), Add/Edit (halaman), Cancel (alasan wajib), Paste from Excel untuk target | backend + frontend |
| TD2 | Tidak ada cara membuat program Talent Development (dulu aplikasi Talent Acquisition), jadi My Task mobile tab Talent Development kosong | HR membuat program di HRIS (leader, staff, deskripsi, target harian/mingguan/bulanan/tahunan + due date + deskripsi). Program langsung muncul di My Task staff dan My Mentee leader | backend + frontend |
| TD3 | – | Target yang sudah punya progres dari mobile **terkunci** (tidak bisa diubah/dihapus); staff tidak bisa diganti bila sudah ada progres. Dicek di layar dan di API | backend + frontend |
| TD4 | Mobile: detail target Talent menampilkan Competency/Target (qty) milik IDP yang kosong; Program = judul generik | Competency/Target qty hanya untuk IDP; target Talent menampilkan **Description**; Program = deskripsi program | api-ess + mobile |
| TD5 | Mobile: subtitle kartu Talent "Leader EKO ·" (titik di akhir karena TD tidak punya tanggal periode) | "Leader EKO PURNOMO DUMMY", lalu deskripsi program (maks. 2 baris) | mobile |
| TD6 | Mobile: caption entri mentee "@n of @qty" untuk target tanpa qty | "Logged by @value" (id: "Dicatat oleh @value") | mobile |

### Perubahan field & kontrak data (Talent Development)

**hris-backend**
- Model baru (`app/Models`):
  - `TrnTalentDevelopmentModel` (`trn_talent_development`, key string, relasi leader/staff/biodata_create/biodata_cancel/tdTargets, scope `withJobAtRegistration`)
  - `TrnTalentDevelopmentTargetModel`, `TrnTalentDevelopmentActualModel`, `TrnTalentDevelopmentActualReviewModel`, `TrnTalentDevelopmentActualFileModel`
- Controller baru `App\Http\Controllers\TalentDevelopmentController` (rute lama `routes/api.php`, blok TALENT DEVELOPMENT; dipanggil HRIS lewat `/hris-api/development/{path}`):
  - `GET talent_development?page&limit&text&status=active|canceled|all` → `{total_data, total_pages, page, data[]}`. **Kunci berubah** dari versi ringkasan IDP (`total_page`, `current_page`).
  - `GET talent_development/{id}` → satu program + target + actual (`talent_development_actuals`: id, actual_date, deskripsi, created_by_name, created_at, files_count, reviews[review, people_comment, creator_name, created_at]).
  - `POST talent_development` dan `PUT talent_development/{id}`, body:
    ```
    {nik_leader, nik_staff, deskripsi (wajib, maks 5000),
     talent_development_targets: [{id?, target (wajib, maks 100), periode: daily|weekly|monthly|yearly, due_date: Y-m-d, deskripsi? (maks 5000)}]}
    ```
    - Target: 1–50.
    - Leader dan staff wajib berbeda dan masih aktif (`mst_biodata.tanggal_resign` kosong).
  - `PUT cancel_talent_development/{id} {cancel_reason}` (wajib, maks 1000). Program yang sudah batal ditolak.
  - Aturan edit:
    - target ber-actual tidak bisa diubah/dihapus;
    - `nik_staff` tidak bisa diganti bila ada actual;
    - id target dari program lain ditolak;
    - target baru mendapat nomor urut berikutnya;
    - target tanpa actual yang tidak dikirim lagi dihapus.
  - Baris daftar (`map_td`): id, nik/nama/jabatan leader & staff, deskripsi, created_at, created_by_name, cancel, canceled_reason/at/by_name, targets_count, actuals_count, last_actual_date, periods, `talent_development_targets[]` (id, target, deskripsi, periode, due_date, actuals_count, last_actual_date).
  - Nomor: program `TD` + `Ym` + 4 digit (mis. TD2026120001; `lockForUpdate`); target `{id}-nn`.
  - `created_by`/`updated_by`/`canceled_by` = NIK user bila ada di `mst_biodata` (FK), selain itu null.
  - Pesan dalam bahasa Inggris.
- `IdpController::get_talent_development` (ringkasan IDP) **dihapus**; rute `GET talent_development` kini ke `TalentDevelopmentController`. `target_nilai` tetap (dipakai IDP).
- `config/access_routes.php`:
  - `GET talent_development`, `GET talent_development/{id}` → `hris_web.development.talent_development.view`
  - `POST talent_development` → `.create`, `PUT talent_development/{id}` → `.edit`, `PUT cancel_talent_development/{id}` → `.cancel`
  - `GET searchEmployee` → salah satu dari `idp.view` / `talent_development.view`
- `DevelopmentAccess::ACTIONS`: `talent_development.create` → tombol **Add**, `.edit` → **Edit**, `.cancel` → **Delete** di menu `/talent_development`.

**api-ess**
- `TalentDevelopmentActualController::td_target_item`: setiap target kini juga mengirim `deskripsi` (null bila kosong). Program yang sudah dibatalkan sudah tersaring sejak sebelumnya.

**mobile-employee-self-service-ai**
- `InfTarget.description` baru (`model_development.dart`; JSON `description`): IDP = `keterangan_target`, Talent = `deskripsi`. Diisi oleh mapper online dan offline di `service_informance_api.dart`.
- `screen_development_entries.dart`: Competency + Target (qty) hanya untuk `ProgramKind.idp`; Description tampil bila ada; Program (Talent) = `p.description ?? p.title`.
- `screen_development.dart`: subtitle kartu tanpa " · " kosong; deskripsi program Talent di bawahnya.
- `screen_development_mentee.dart` + `id.dart`: kunci terjemahan baru `Logged by @value`.

**hris-web-frontend**
- `110-hris-idp.js`, bagian Talent Development ditulis ulang:
  - daftar: kolom No (tautan Detail), Staff · Leader, Description, Targets · progress, Status (+ Edit/Cancel di bawahnya); filter `CHG.tdst`
  - modal `tdd` (Detail), `tdc` (Cancel), `tdp` (Paste from Excel: kolom Target | Periode | Due Date | Description, tab-separated, baris judul dilewati, tanggal yyyy-mm-dd atau dd/mm/yyyy)
  - halaman form `tdFormView` dengan pemilih karyawan dan validasi `tdCheck`

### Matriks test (Talent Development)
| # | Langkah | Hasil |
|---|---|---|
| T24 | API: buat TD2026120001 (staff TEGUH, leader EKO, 2 target). Ditolak: leader = staff, tanpa target, periode salah | OK |
| T25 | HRIS: Add TD2026120002 (staff ARIEF, leader FITRI) dengan Paste from Excel 2 target | OK |
| T26 | Mobile TEGUH: My Task › Talent Development (badge 2) menampilkan target; detail target menampilkan Description + Program | OK (setelah TD4) |
| T27 | Mobile TEGUH: Log progress "Laporan navigasi harian" (foto + teks) → Saved to the server, status Waiting for review | OK |
| T28 | HRIS Detail TD2026120001: Progress (1) dengan entri dari mobile (tanggal, oleh TEGUH, teks, 1 foto) | OK |
| T29 | HRIS Edit: target -01 terkunci ("1 entry in mobile ESS · locked", input dan Remove nonaktif), pemilih Staff nonaktif | OK |
| T30 | API (di luar layar): hapus target terkunci, ubah target terkunci, ganti staff, id target program lain → semua ditolak. Ubah target -02 + tambah target -03 (yearly) → tersimpan | OK |
| T31 | HRIS Cancel TD2026120002 (alasan wajib) → status Canceled; api-ess `GET talent_development` ARIEF (staff) dan FITRI (leader) → kosong | OK |
| T32 | Mobile kartu Talent: "Leader EKO PURNOMO DUMMY" + deskripsi program, target yearly tampil di Periodic | OK (setelah TD5) |
| T33 | `DevelopmentTest` 3 OK (54 assertion; tes baru CRUD + kunci + cancel, di dalam transaksi yang di-rollback), `BusinessTripTest` 5 OK. `CheckAccessTest` 1 gagal = kunci medical lama, bukan regresi | OK |
| T34 | Mobile `flutter analyze` bersih, `flutter test` 229 OK (5 skip) | OK |

Observasi:
- O6: progres kartu Talent tetap 0% sampai entri direview leader (logika lama mobile, sama dengan IDP).
- Penilaian bintang tetap disembunyikan (keputusan pengguna "tidak perlu penilaian dulu"); O1 tetap terbuka.

## Skema DB

Tidak ada perubahan tabel atau skema. Data uji di `talent_development`:
- IDP202612001 (aktif) dan IDP202612002 (canceled)
- TD2026120001 (aktif, 3 target, 1 entri dari mobile) dan TD2026120002 (canceled)

## Lanjutan 11-12-2026: final test mobile (FITRI sebagai mentor)

| # | Sebelum | Sesudah |
|---|---|---|
| E33 | Review entri mentee di mobile: isian "Comment" wajib (pesan "Write a comment first") tetapi labelnya tanpa tanda `*` | Label "Comment *" (`screen_development_entries.dart`, `EssTextField(required: true)`); masuk build terbaru, belum dilihat di layar karena review uji sudah terkirim |

Diuji: tanpa kualitas → "Pick a quality…", tanpa komentar → "Write a comment first", kirim review → "Saved to the server", badge hilang; Talent Development untuk program yang sudah dibatalkan → kosong. Kontrak API tidak berubah; skema DB tidak berubah.

## Lanjutan 11-12-2026: Training History memilih Training Plan (A6, persetujuan pengguna)

Sumber: `TEMUAN-FINAL-TEST-10-12-2026.md` A6. Skema DB **tidak berubah**.

**Sebelum → Sesudah**
- Sebelum: "Plan no" teks bebas, tidak dicek. HR harus tahu ID plan, dan nilai apa pun diterima.
- Sesudah:
  - Field berlabel "Training Plan" berisi daftar plan berstatus **Approved / Closed** ("48 - Pelatihan K3 Alat Berat · 2026-12-20 (closed)"). Plan Rejected/Canceled/Open tidak muncul.
  - Server menolak plan lain dengan "Pick an approved or closed training plan."
  - Kosong tetap boleh (training tanpa plan).

**Perubahan field & kontrak data (untuk developer / AI)**
- `module_records /training_record` `data.plan_no` = **id** record `/training_plan` (angka, string), atau kosong. Data lama (`"48"`) sudah berbentuk ini.
- `DevelopmentRecords::check()` + parameter opsional `$planStatus` (callable id → status). `ModuleController::planStatus()` dipakai di store/update.
- `resources/hris/schema.json` `/training_plan.menus.open` + `/training_record`: user Training History boleh **membaca** daftar plan; ubah plan tetap lewat menu Training Plan.
- FE `56-hris-new.js`: `ACT.xmadd` / `ACT.xmedit` untuk `/training_record` memuat plan (`srvAll`) ke `DB['/__training_plan_pick']` dan mengubah field menjadi `type:'ref'`.

**Test:** `DevelopmentRecordsTest` 1 OK, dengan kasus baru:
- plan Open ditolak
- teks "K3-2026" ditolak
- id tidak ada ditolak
- plan Approved diterima

Juga OK: `ModuleTest` 4, `DevelopmentTest` 4, `HrRemindersTest` 5. Browser: daftar pilihan hanya #48.

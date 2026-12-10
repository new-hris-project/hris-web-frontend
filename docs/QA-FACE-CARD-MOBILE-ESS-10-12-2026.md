# QA Face Card Mobile ESS dari HRIS (10-12-2026)

Permintaan pengguna (10-12-2026): "basic info sebenarnya itu informasi Face Card. Mobile ESS ikuti saja seperti informasi Face Card pada HRIS ini" dan "jadi di mobile ESS tidak ambil ke database informance lagi".

Keputusan pengguna:

- **(a) Isi:** mobile hanya menampilkan isi Facecard HRIS (`/rpt_facecard`), yaitu data pribadi, pendidikan terakhir, PA, PDR, riwayat jabatan, dan pengalaman kerja. Tab Assessment, KPI, serta IDP PDR/Talent Development di Face Card dihapus.
- **(a) Hak lihat:** karyawan yang User Group HRIS-nya membuka menu Facecard boleh melihat semua karyawan aktif dalam cakupan datanya. Selain itu, karyawan hanya melihat dirinya sendiri dan bawahan (berjenjang). Bawahan ditentukan dari atasan HRIS (`employees.manager_employee_id`) atau atasan ESS (`nik_superior_01/_02`), sama dengan aturan api-ess sebelumnya.

## Ringkasan

| # | Bagian | Perubahan | Status |
|---|---|---|---|
| F1 | HRIS | Jembatan baru `GET hris-ess/facecard`, isinya sama dengan Facecard HRIS, hak lihat diperiksa di HRIS | Selesai, test 31 pengecekan OK |
| F2 | api-ess | Rute baru `GET face_card?part=` dan `GET face_card/{nik}` yang meneruskan permintaan ke HRIS (pola sama dengan slip gaji) | Selesai, dites di server lokal |
| F3 | Mobile | Face Card online, unduhan offline, dan My Info memakai `face_card` | Selesai, `flutter analyze` bersih, test OK |
| F4 | Mobile | Tab Face Card menjadi Basic Info · PDR · PA. Basic Info diawali "Data pribadi karyawan" (urutan seperti Facecard HRIS) | Selesai, dites di simulator |
| F5 | Mobile | Paket offline "Assessment" dihapus. Ukuran paket Face Card diambil dari HRIS (`part=sizes`) | Selesai |
| F6 | Mobile | Tombol "Lihat KPI" di My Task (IDP/Talent) diganti "Face Card", karena tab KPI sudah tidak ada | Selesai |
| F7 | Mobile | Bug tampilan Download data: pesan error panjang menekan nama paket menjadi huruf vertikal | Diperbaiki |

## Sebelum → Sesudah

**F1–F3 Sumber data Face Card**
- Sebelum: mobile → api-ess `sync/employee_new`, `sync/jobHistory_new`, `sync/pdr_new`, `sync/assessment_new`, `sync/jobExperience_new`, `sync/education_new`, `sync/pa_point` (offline), serta `employee/{nik}`, `basic_info`, `pdr/{nik}`, `pa_point_by_nik/{nik}`, `assessment/{nik}` (online). Data berasal dari tabel lama dan database **informance** (`roles_00_employees_all`, `trn_riwayat_*`, dan lain-lain). Di lokal, `basic_info` dan `getSyncDataSize_new` error karena database informance tidak ada.
- Sesudah: mobile → api-ess `GET face_card?part=…` / `GET face_card/{nik}` → HRIS `GET hris-ess/facecard` (token ESS yang sama, diperiksa `BridgeToken:ess`). Data diambil dari tabel HRIS:
  - `employees` + master `/posisi`, `/lokasi`, `/tingkat_jabatan`, `/tipe_karyawan`
  - PTKP dari `employee_assignments` type PTKP
  - pendidikan dan pengalaman kerja dari `employee_details` (`education`, `job_experience`)
  - riwayat jabatan dari ModuleStore `profile:jobh`
  - PA dari `/performance_appraisal`, PDR dari `/pdr_result`; jumlah tahun mengikuti Report Settings `fc_pa`/`fc_pdr` (bawaan 3)

**F1 Hak lihat**
- Sebelum: api-ess `can_see_employee`, yaitu diri sendiri, super admin informance (`roles_00_employees_all`), atau bawahan ESS.
- Sesudah: HRIS memeriksa:
  - Menu Facecard di User Group: semua karyawan aktif dalam data scope user.
  - Selain itu: diri sendiri dan bawahan berjenjang.
  - Karyawan yang sudah keluar tidak tampil, dan tidak bisa login.
  - Membuka Face Card orang di luar tim → 403 "This employee is not in your team."
  - PTKP hanya tampil di kartu sendiri dan untuk pemegang menu Facecard.
  - Jenis kelamin dan email pribadi (untuk My Info) hanya tampil di kartu sendiri.

**F4 Layar Face Card**
- Sebelum: 6 tab, yaitu Basic Info (riwayat jabatan, pengalaman, pendidikan), PDR, PA, KPI ("in development"), Assessment, dan IDP (IDP PDR/IDP Talent).
- Sesudah: 3 tab.
  - Basic Info berisi Data pribadi karyawan (Employee ID, tanggal bergabung, jabatan, level "A1 - NON STAFF", tipe karyawan, lokasi, tempat & tanggal lahir, PTKP), lalu Pendidikan, Riwayat jabatan (jabatan + "Gol A1 · CON"), dan Pengalaman kerja.
  - PDR dan PA tidak berubah.

**F7 Download data**
- Sebelum: baris paket yang gagal menulis "Failed · <pesan server>" di samping nama paket. Pesan yang panjang membuat nama paket terlipat per huruf (overflow kuning-hitam).
- Sesudah: status tetap di kanan, dan pesan error tampil di bawah nama paket (maksimal 3 baris).

## Perubahan field & kontrak data (untuk developer / AI)

**HRIS (hris-backend), baru**
- Rute `GET hris-ess/facecard` (`routes/ess.php`, middleware `BridgeToken:ess`), controller `Hris/Bridge/EssFaceCardController`, service `Services/Hris/Bridge/EssFaceCard`. Jawaban selalu berbentuk `{success, message, data}` dengan `Cache-Control: no-store`.
  - `?part=employees|job_history|education|experience|pa|pdr`: baris semua orang yang boleh dilihat.
  - `?part=sizes`: `{employees, job_history, education, experience, pa, pdr}` = ukuran byte JSON tiap part.
  - `?nik=X`: `{employee, job_history, education, experience, pa, pdr}` untuk satu orang. 403 jika di luar tim; `?nik=X&part=…` = satu part.
  - 422 jika `part`/`nik` kosong atau `part` tidak dikenal.
- Bentuk baris (memakai nama kunci lama api-ess supaya mapper mobile tetap bisa membacanya):
  - `employees`: `nik, nama, nama_jabatan, kode_jabatan, nama_lokasi, tgl_lahir, tempat_lahir, tgl_bergabung, kode_tingkat_jabatan, nama_tingkat_jabatan, kode_tipe_karyawan, nama_tipe_karyawan, ptkp, jenis_kelamin (L/P), email_pribadi, allow_access`
  - `job_history`: `id, nik, tgl_awal, tgl_akhir (null = sekarang; = efektif berikutnya − 1 hari), nama_jabatan, kode_tingkat_jabatan, kode_tipe_karyawan`
  - `education`: hanya pendidikan formal tertinggi (`terakhir = Yes`, jika tidak ada maka tahun lulus terbaru). Kolom: `id, nik, nama_pendidikan, nama_jurusan, nama_institusi, tahun_awal, tahun_akhir`
  - `experience`: `id, nik, nama_jabatan, nama_perusahaan, tanggal_awal, tanggal_akhir, tahun_awal, tahun_akhir`
  - `pa`: `id, nik, year, performance`; `pdr`: `id, nik_staff, year, predikat`

**api-ess (api-employee-self-service), baru**
- `GET api/face_card?part=…` → `FaceCardController@index`, `GET api/face_card/{nik}` → `FaceCardController@show`. Isi diteruskan apa adanya dari HRIS lewat `Services/FaceCardService` (`HRIS_ESS_URL`).
- `config/access_routes.php`: kedua rute bernilai `null`, karena HRIS yang memeriksa hak.
- Pesan baru `domain.face_card_not_available` (id/en) dipakai bila HRIS tidak bisa dihubungi (503).
- Rute lama `basic_info`, `pdr/{nik}`, `pa_point_by_nik`, `assessment/{nik}`, `sync/*_new` **tidak diubah**, karena masih dipakai aplikasi versi lama yang terpasang di HP karyawan.

**Mobile ESS (mobile-employee-self-service-ai)**
- `InfEmployee`: field baru `joinDate, birthPlace, birthDate, level, employmentType, ptkp` (JSON `join_date, birth_place, birth_date, level, employment_type, ptkp`). Field `assessments` dan class `InfAssessment` dihapus.
- `SyncPart.assessment` dihapus. `ApiInformanceApi.faceCardParts` memetakan paket ke `part`. Paket Face Card selalu diunduh penuh (tidak lagi bertahap dengan daftar ID).
- `InformanceMapper.sizes(card, old)`: ukuran Face Card dari `face_card?part=sizes`, sedangkan IDP/Talent/foto dari `getSyncDataSize_new`. Jika server lama gagal, ukurannya 0 dan error tampil saat paket diunduh.
- `InformanceMapper.employees(...)`: parameter `assessments` dihapus. Riwayat jabatan membaca `nama_jabatan`; status = "Gol <kode level> · <tipe>".
- `InformanceOnlineApi.employees()` → `GET /face_card?part=employees`; `employee(nik)` → `GET /face_card/{nik}`; `cardOf(nik, data)` baru.
- `MyInfoApi.extra` → `GET /face_card/{nik}` (sebelumnya `employee/{nik}` + `basic_info`).
- `ControllerFaceCard.tabs = ['Basic Info', 'PDR', 'PA']`; `kpiTab`, `idpTab`, `idpKind`, `loadIdpOnline` dihapus. `openPersonKpi` → `openPersonFaceCard`.
- Terjemahan id baru: Employee personal data, Join date, Job title, Employment type, Birth place & date, PTKP status, Gol @value.

## Matriks test

| ID | Skenario | Hasil |
|---|---|---|
| T1 | PHPUnit `EssFaceCardTest`: hak lihat (tim lewat manager HRIS, menu lain bukan hak, menu Facecard melihat semua, yang keluar tidak tampil/ditolak), isi satu orang, PTKP/gender/email, pendidikan tertinggi, PA 3 tahun terbaru, riwayat jabatan, sizes, 403/422/401 | OK (1 test, 31 pengecekan) |
| T2 | `LegacyPayslipSyncTest` (jembatan ESS lain) | OK (3 test) |
| T3 | api-ess lokal sebagai TEGUH: `face_card?part=employees` | 20 orang (diri + 19 bawahan, sama dengan `subordinate_niks` lama) |
| T4 | Sebagai EKO (atasan TEGUH) | 32 orang (sama dengan aturan lama) |
| T5 | TEGUH membuka `face_card/9969863458` (EKO, atasannya) | 403 "This employee is not in your team." |
| T6 | TEGUH `face_card/9959542361` | Juru Mudi, Kapal Bintang Sejahtera 03, A1 NON STAFF, CONTRACT, TK/0, S1 Teknik Mesin |
| T7 | `flutter analyze lib test` | Bersih |
| T8 | `flutter test` (termasuk `face_card_hris_test.dart` baru) | Semua lolos |
| T9 | Simulator iPhone 17 (TEGUH): MSS → Face Card → Download data | Ukuran dari HRIS (Employees 8 KB), paket Assessment hilang, 6 paket Face Card Completed |
| T10 | Simulator: daftar Face Card + kartu ARIEF SIMULASI UAT | Daftar 19 orang (jabatan · lokasi). Kartu: tab Basic Info · PDR · PA; data pribadi (9937789991, 12-04-2009, Juru Mudi, A1 - NON STAFF, CONTRACT, Kapal BMS 006, Bandung 06-07-1989), tanpa PTKP (bukan kartu sendiri), pendidikan SMA · Manajemen, pengalaman PT Contoh Usaha UAT |
| T11 | Simulator: Download data setelah perbaikan F7 | Pesan error IDP/Talent tampil di bawah nama paket, tanpa overflow |

## Observasi

- O1: Di lokal, paket offline IDP dan Talent gagal karena `sync/idp_new`/`sync/talent_development_new` dan `getSyncDataSize_new` masih membaca database informance (tidak ada di lokal). Ini **di luar Face Card**. Keputusan pengguna (10-12-2026): My Task IDP/Talent **tidak dipindah** dan tetap memakai informance seperti app lama.
- O2: Data lokal untuk riwayat jabatan (`profile:jobh`), PA, dan PDR masih kosong. Isinya hanya dari impor, dan PCN tidak menambah riwayat jabatan. Bagian itu tampil "No data yet", sama seperti Facecard HRIS yang menampilkan "-".
- O3: Foto profil Face Card masih memakai `sync/employeePhoto` dari api-ess (tidak memakai informance).

## Skema DB

Tidak ada perubahan tabel atau skema DB di ketiga repo. Tidak perlu migrate atau SQL.

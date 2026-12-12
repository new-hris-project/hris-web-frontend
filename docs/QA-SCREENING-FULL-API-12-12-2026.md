# QA: screening full-api (database lama, rujukan ke `main`, LegacySync), 12-12-2026

Permintaan pengguna: periksa semua kerjaan kita di full-api.
1. Tidak boleh ada koneksi ke database lama; semua ke database `_api`.
2. Tidak boleh ada yang memakai atau tersambung ke `main` (akan diarsip; `full-api` yang naik production).
3. LegacySync seharusnya sudah tidak dipakai.
4. Temuan poin 1 dan 2 langsung diperbaiki dan dites.

Cakupan: worktree `full-api/hris-backend`, `full-api/hris-web-frontend`, `full-api/hris-ess-recruitment` (api-users-new, api-employee-self-service, api-portal-recruitment, api-recruitment-login-ai, api-psikotes-ai, web-career-ai, mobile).

## Ringkasan

| No | Cek | Hasil | Tindakan |
|---|---|---|---|
| S1 | Database yang dibuka setiap koneksi di 6 API (config yang benar-benar dipakai) | api-psikotes: koneksi `corpu`, `mysql`, `mariadb` dan awalan `db_default` / `db_talent_acquisition` masih ke database lama `psikotes` (tidak dipakai query, tetapi terdaftar) | Diperbaiki: semuanya ke `psikotes_api` |
| S2 | Awalan tabel `db_*` per API | api-ess: model KPI (4) dan PA point membaca database lama `bsc` (endpoint `dashboard_personal`, `pa_point_by_nik`, `sync/pa_point`; di `main` juga error karena `bsc` tidak ada). portal + login kandidat: binding `db_informance` / `db_bsc` kosong, tidak dipakai | Diperbaiki: PA point dari API HRIS v1 `employees/appraisals` (sama dengan Face Card); KPI dijawab "tidak ditemukan" (HRIS tidak punya data KPI); 5 model + binding dihapus |
| S3 | Slip gaji mobile ESS (hris-backend `EssPayslip`) | `LegacyPayslipSync::components()` membaca `payroll_2026.mst_komponen_gaji` (database lama). Di full-api ditolak penjaga, sehingga I60/I62 hilang dari slip (DISKUSI 30) | Diperbaiki: komponen dari master HRIS `/komponen_gaji`. Slip sekarang **sama dengan `main`** |
| S4 | Query nyata ke MariaDB (general log) saat 1.257 endpoint full-api dijalankan (api-ess TEGUH+EKO, portal, proxy HRIS BT/Medical/Time/Development/Organization, login kandidat, psikotes) | **0 query ke database lama**; semua koneksi ke `hris_api`, `hr_access_api`, `ess_*_api`, `psikotes_api` | - |
| S5 | `.env` full-api: nama database | Semua database yang dibuka = `_api`. Variabel yang namanya mirip database lama (`DB_CONNECTION=talent_recruitment`, `DB_HR_MASTER_DATABASE=hr_master_2026` di api-ess, `DB_DATABASE=psikotes` di psikotes) adalah **nama koneksi**, bukan nama database | - |
| S6 | `hris-backend/.env.hristest` (lokal, tidak di-commit) | `APP_URL`/`HRIS_ORIGIN` ke port `main` 3200; database ESS/talent ke nama lama | Diperbaiki: ke 3390 dan `*_api` |
| S7 | Port/alamat `main` (3200–3208, 8100, 8124, 8130, 8131, 8200, 8201) di `.env`, kode, dan environment proses server full-api yang berjalan | Bersih. Hanya contoh di komentar dan test (`Http::fake`) | - |
| S8 | Path ke checkout `main` (`hris remake/hris-backend` dll.) | Bersih. `FIREBASE_CREDENTIALS` ke folder rahasia lokal `recruitment-parity/.local` (bukan repo), `HRIS_BACKUP_DIR` di luar `hris remake` | - |
| S9 | Branch: upstream ketiga repo | `origin/full-api`. `web-career-ai/scripts/package.mjs` menyebut "branch main" untuk repo **hasil build** web-career (repo deploy terpisah), bukan branch `main` HRIS | - |
| S10 | LegacySync | Lihat bagian LegacySync di bawah | Penyalin tidak berjalan; pemakai satu-satunya (slip) sudah dipindah (S3) |
| S11 | Migration lama portal/login kandidat (34 file) membuat FK dan menyalin data ke `hr_master_2026` | Semua sudah tercatat "Ran" di database `_api` (0 pending di 5 API), jadi tidak pernah dijalankan lagi; struktur full-api dibangun dari skrip SQL rekan. Di full-api migration itu gagal (koneksi lama tidak ada), tidak tersambung | Tidak diubah (sejarah) |

## Sebelum → Sesudah

| No | Sebelum | Sesudah |
|---|---|---|
| S1 | api-psikotes `config/database.php`: `corpu` = `DB_PREFIX`+`DB_DATABASE` (= `psikotes`, database lama); Laravel `mysql`/`mariadb` juga ke `psikotes`; `db_default`, `db_talent_acquisition` = `DB_DATABASE` | `corpu`, `mysql`, `mariadb` = `DB_CONNECTION` (`psikotes_api`); `db_default` dan `db_talent_acquisition` = `DB_CONNECTION` |
| S2a | api-ess `pa_point_by_nik/{nik}`, `sync/pa_point`, ukuran sync `pa_point`: `PaPointModel` di `bsc.pa_point` | `FaceCardService::pa_points()` → API HRIS v1 `employees/appraisals` (bentuk baris sama: `id, nik, year, performance`); `sync/pa_point` untuk karyawan di daftar yang dikirim (dulu: semua karyawan untuk view-all) |
| S2b | api-ess `dashboard_personal`: `KpiResultModel` di `bsc.kpi_result*` | 404 `domain.kpi_result_not_found` tanpa query (mobile baru tidak memanggil endpoint ini) |
| S2c | Model `KpiResult*Model` (4), `PaPointModel`, binding `db_bsc` (api-ess, portal, login kandidat), `db_informance` (portal, login kandidat) | Dihapus |
| S3 | `LegacyPayslipSync::components()` → `payroll_2026.mst_komponen_gaji` (fallback kosong: baris Employer I60/I62 tidak dihitung) | Master HRIS `/komponen_gaji` (`iod`, `type`, nama); `take_home_pay` = 1 (di tabel lama semua 98 komponen = 1; HRIS tidak punya setting itu) |
| S6 | `.env.hristest` ke 3200 dan `ess_master`, `ess_transaction`, `talent_*` | ke 3390 dan `*_api` (cadangan lama di scratchpad, 0600) |

## LegacySync (poin 3)

| Bagian | Status |
|---|---|
| `Bridge/LegacySync`, `LegacyDetailsSync`, `LegacyPayslipSync` (penyalin ke `hr_master_2026`, `hr_transaksi_2026`, `payroll_2026`) | File masih ada (kode rekan; `CLAUDE.md` rekan menyebut "dihapus"). **Mati**: `HRIS_LEGACY` off (`hris_legacy.enabled=false`), jadwal 5 menit di `HrisServiceProvider` hanya jalan bila on, dan di `APP_ENV=hrisapi` penjaga `NoLegacyDatabases` menolak query ke database lama |
| Pemakai di luar penyalin | Hanya `EssPayslip` (slip ESS) lewat `components()`, sudah dipindah ke master HRIS (S3). `posted()`, `cutoff()`, `lines()` hanya membaca `hris_api` |
| Perintah `hris:legacy-sync`, `-details`, `-payslip`, `-city-flags`, `-archive` | Masih terdaftar. `-archive` = alat impor arsip slip rekan (membaca database lama, hanya-baca, langkah 3 rekan); sisanya penyalin/alat sekali pakai |
| `EmployeeController` / `PayrollController` lama (query `hr_master_2026.` dll., kode rekan) | Tidak terjangkau dari proxy modul kita: dari 75 rute GET keduanya, hanya `komponen_gaji` dan `tipe_pinjaman` lolos lewat `medical-ess`, dan keduanya dijawab `LegacyMasterLists` dari master HRIS |
| Usul ke rekan | Hapus file LegacySync + perintahnya + kunci `.env` `HRIS_LEGACY*`/`DB_HR_*`/`DB_PAYROLL_DATABASE`, dan pastikan production memakai `APP_ENV=hrisapi` (penjaga `NoLegacyDatabases` hanya aktif di env itu) |

## Matriks test

| Test | Hasil |
|---|---|
| api-employee-self-service suite | 730 lolos, 3 dilewati, 0 gagal |
| api-psikotes-ai suite | 5 lolos |
| api-recruitment-login-ai suite | 3 lolos |
| api-users-new suite | 23 lolos |
| api-portal-recruitment suite | 130 lolos, 8 gagal: `ExampleApiTest`, sama persis sebelum perubahan (migration lintas database di SQLite, lihat S11; `CLAUDE.md` portal) |
| hris-backend `LegacyPayslipSyncTest` | 3 OK (harapan slip disesuaikan: komponen dari master HRIS, I60 dihitung seperti tabel lama asli) |
| hris-backend `BusinessTripTest`, `MedicalEssTest` | 6 OK, 2 OK |
| Slip ESS November 2026 `main` vs full-api | TEGUH sama persis; EKO income 37.066.719 / THP 30.710.677 = `main` (I60/I62 tampil lagi) |
| Banding 98 komponen gaji master HRIS vs tabel lama | kode, iod, tipe pembayaran, nama: 98/98 sama |
| `pa_point_by_nik/9959542361`, `sync/pa_point` (EKO) | 200, 3 PA (2025 B, 2024 C, 2023 C), sama dengan Face Card; `main` 500 |
| `dashboard_personal` | 404 "Hasil KPI tidak ditemukan" |
| General log MariaDB, 1.257 endpoint + slip + PA | 0 query ke database lama |

## Perubahan field & kontrak data (untuk developer / AI)

- api-ess `GET pa_point_by_nik/{nik}`, `POST sync/pa_point`: sumber API HRIS v1 `POST employees/appraisals` (scope `employees.appraisals`, sudah dimiliki key api-ess). Field sama (`id`, `nik`, `year`, `performance` string). `id` = id appraisal HRIS (dulu id `bsc.pa_point`).
- api-ess `GET dashboard_personal`: selalu 404 `domain.kpi_result_not_found_e7ef8a`.
- api-ess dihapus: `KpiResultModel`, `KpiResultGroupModel`, `KpiResultSubGroupModel`, `KpiResultAchievementModel`, `PaPointModel`, `ParentModel::$bsc`, binding `db_bsc`. Baru: `FaceCardService::pa_points(array $niks)`.
- portal + login kandidat dihapus: binding `db_bsc`, `db_informance`, `ParentModel::$bsc`, `$informance` (tidak dipakai).
- api-psikotes: `config/database.php` `corpu`/`mysql`/`mariadb` ke `DB_CONNECTION`; `db_default`, `db_talent_acquisition` ke `DB_CONNECTION`.
- hris-backend `LegacyPayslipSync::components()`: dari master `/komponen_gaji` (bukan `payroll_2026`). Respons `hris-ess/payslip` sama dengan `main`.

## Skema DB

Tidak berubah.

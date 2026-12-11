# QA full-api: login (api-users-new) pindah ke hr_access_api + API HRIS v1

Tanggal: 11-12-2026. Branch: `full-api` (hris-ess-recruitment, worktree `full-api/hris-ess-recruitment`). Belum di-commit.

## Ringkasan

| # | Perubahan | Hasil |
|---|---|---|
| 1 | `users`, `personal_access_token*` dibaca dari `hr_access_api` (koneksi default `access`), bukan `hr_master_2026` | OK |
| 2 | Cek resign saat login: `GET employees/{nik}/status` (`can_login`), bukan `trn_terminasi` | OK, menutup celah (lihat Observasi 2) |
| 3 | Profil di respons login dari `GET employees/{nik}` + master `locations`, `departments`, `organization-types` | OK, bentuk sama |
| 4 | Reset password: nama + email dari API | OK (test) |
| 5 | Daftar User Access (admin): nama dari `POST employees/batch`, cari nama lewat `GET employees?q=` | OK (test) |
| 6 | 15 model tabel lama + `UserResource` + `BaseController::getUserData` (kode mati) dihapus | OK |

## Sebelum → Sesudah

1. **Sumber data user/token.** Sebelum: `User` = `hr_master_2026.users`, `PersonalAccessTokenModel` = tabel di DB default (`hr_master_2026`). Sesudah: koneksi default `DB_DEFAULT_CONNECTION=access` → `ACCESS_DB_DATABASE=hr_access_api`; koneksi `hr_master_2026` dan `hr_transaksi_2026` dihapus dari `config/database.php`.
2. **Cek resign.** Sebelum: ada `trn_terminasi` approved, tidak batal/ditolak, `tanggal_efektif` < sekarang → "Employee terminated". Sesudah: `can_login=false` dari HRIS → "Employee terminated". NIK tidak dikenal HRIS → "Employee data not found, please contact HRIS for more information". HRIS tidak menjawab → "HRIS is not available, please try again later" (tidak ada token dibuat).
3. **Profil login.** Sebelum: `mst_biodata` + `trn_riwayat_detail_perusahaan/posisi/tingkat_jabatan` + `trn_posisi` + `trn_department`. Sesudah: `App\Support\LoginProfile::build` dari API (lihat tabel kontrak).
4. **Reset password.** Sebelum: `User::with('biodata')` → `email_kantor`/`email_pribadi`, `nama_lengkap`. Sesudah: `HrisApi::employee` → `office_email`/`personal_email`, `full_name`.
5. **User Access list.** Sebelum: join SQL ke `hr_master_2026.mst_biodata` (cari NIK/nama). Sesudah: cari NIK di `hr_access_api`, cari nama lewat API (NIK hasil API lalu `whereIn`), nama halaman diambil batch. HRIS mati saat mencari → 503 "HRIS is not available…"; tanpa teks cari, nama kosong bila HRIS mati.

## Perubahan field & kontrak data (untuk developer / AI)

Respons `POST /api/login` **tidak berubah bentuk** (key dan urutan sama, dicek terhadap `main`). Pemetaan `data`:

| Key login | Sumber baru (API HRIS v1) |
|---|---|
| `nik`, `nama` | `employee_no`, `full_name` |
| `email` | `office_email`, kalau kosong `personal_email` |
| `no_telp` | `phone_1`, kalau kosong `phone_2` |
| `photo` | `""` (sama dengan sebelumnya) |
| `tgl_bergabung` | `join_date` |
| `notification_id` | input request (tetap) |
| `kode_group_perusahaan` | `business_group_code` |
| `kode_wilayah_perusahaan` | `masters/locations/{location_code}` → `attributes.kode_lokasi_grup` |
| `kode_perusahaan`, `nama_perusahaan` | `company_code`, `company_name` |
| `group_department` | `masters/departments/{department_code}` → `attributes.kode_tipe_organisasi` → `masters/organization-types/{kode}` → `name` |
| `kode_department`, `nama_department` | `department_code`, `department_name` |
| `kode_tingkat_jabatan`, `nama_tingkat_jabatan` | `job_level_code`, `job_level_name` |
| `kode_posisi`, `nama_posisi` | `job_title_code`, `job_title_name` |
| `kode_lokasi`, `nama_lokasi` | `location_code`, `location_name` (lokasi karyawan; dulu lokasi department slot) |

Master di-cache 5 menit (`Cache::remember`, sesuai `max-age=300` API).

Env baru api-users-new: `DB_DEFAULT_CONNECTION=access`, `ACCESS_DB_DATABASE=hr_access_api`, `HRIS_API_V1_URL` (mis. `https://…/hris-api/v1`), `HRIS_API_V1_KEY` (dibuat tim HRIS: `php artisan hris:api-client api-users-new`). `DB_HR_MASTER_DATABASE`, `DB_HR_TRANSAKSI_DATABASE` tidak dipakai lagi.

Izin key api-users-new yang dipakai: `employees.status`, `employees.read`, `employees.batch`, `employees.search`, `fields.personal` (email pribadi, telepon), `masters.read`; 6000/menit. **Preset tim HRIS belum punya `employees.search`, `fields.personal`, `masters.read`** → di lokal key dibuat dengan `--scopes`; minta preset disesuaikan (inventaris bagian 2).

File baru: `app/Support/HrisApi.php` (client API v1, `X-Service-Key`, log tanpa NIK), `app/Support/LoginProfile.php`.

## Matriks test

| Uji | main (tabel lama) | full-api | Hasil |
|---|---|---|---|
| Profil login 16 karyawan (tinker, sama logika) | 8 field lokasi/department/posisi kosong | terisi | 160 field sama, 8 lebih lengkap |
| Login ESS TEGUH 9959542361 (HTTP) | 200 Login success | 200 Login success | key + urutan + `access` sama |
| Login ESS FITRI 9950639714 (HTTP) | 200 | 200 | sama, 8 field lebih lengkap |
| Login karyawan Inactive 9941718114, 9988001423 | 500 (lolos cek resign, gagal di password) | 400 Employee terminated | diperbaiki |
| Token dari full-api → `GET /api/access/me` | – | 200, 29 hak | OK |
| PHPUnit api-users-new | – | 23 OK (3 baru: profil dari API, resign ditolak, HRIS mati) | OK |

## Observasi

1. Di data lokal `trn_riwayat_posisi` kosong (LegacySync mati), jadi login versi lama mengirim department/posisi/lokasi kosong. Full-api mengisinya dari HRIS.
2. Di `main`, karyawan yang di-resign lewat HRIS baru **tidak** punya baris `trn_terminasi` (kalau LegacySync mati) → masih bisa login bila password benar. Full-api menutup ini.
3. Test lama memakai SQLite memori, tapi setelah default menjadi `access` koneksi MariaDB sudah terbuka saat boot. `DB::purge()` hanya menutup default baru → test sempat tersambung ke `hr_access_api` (gagal di CREATE TABLE, **tidak ada data tertulis**, dicek: users 192, token tetap). Test kini menutup semua koneksi (`testing`, `access`, `corpu`).
4. **Ketergantungan:** api-ess, portal (dan HRIS untuk rute lama) masih membaca `personal_access_token` dari `hr_master_2026`. Token yang dibuat api-users-new full-api tersimpan di `hr_access_api`, jadi **api-ess/portal harus pindah membaca token dari `hr_access_api` sebelum/bersamaan rilis login**. Ini langkah berikutnya tim Evan (api-ess `PersonalAccessTokenModel`, `PersonalAccessTokenDetailModel`; portal `PersonalAccessTokenModel`).
5. Dua akun Inactive lokal punya password terenkripsi kunci lain (data impor); tidak berpengaruh ke cek resign.

## Skema DB

Tidak ada perubahan skema. `hr_access_api` dibangun tim HRIS (users + token sudah ada di sana).

## Lingkungan lokal

- HRIS full-api: `cd full-api/hris-backend && APP_ENV=hrisapi php artisan serve --port=3389` (API v1 di `/hris-api/v1`).
- api-users-new full-api: port 8210, `.env` (0600) = salinan lokal + env di atas; key API hanya di `.env`.

---

## Lanjutan 11-12-2026 (malam): token dibaca dari hr_access_api di semua aplikasi tim Evan

### Ringkasan

| # | Aplikasi | Perubahan |
|---|---|---|
| L1 | api-employee-self-service | `User`, `PersonalAccessTokenModel`, `PersonalAccessTokenDetailModel` (FCM), validasi `exists` di 4 Request Trainee*, `config/audit.php` → database akses |
| L2 | api-portal-recruitment | `User`, `PersonalAccessTokenModel`, `config/audit.php` → database akses |
| L3 | api-recruitment-login-ai | `User`, `PersonalAccessTokenModel` → database akses |
| L4 | api-psikotes-ai | `User` → database akses |
| L5 | HRIS full-api (env saja, kode rekan tidak diubah) | `HRIS_USERS_DB_DATABASE=hr_access_api`: bridge HRIS (`/hris-ess/*`, portal bridge) mengecek token karyawan di `hr_access_api` |

### Sebelum → Sesudah

- Sebelum: tabel `users`, `personal_access_token`, `personal_access_token_details` dibaca dengan awalan `$this->hr_mst` (= `DB_HR_MASTER_DATABASE`, `hr_master_2026`).
- Sesudah: binding baru `db_access` = `ACCESS_DB_DATABASE` (default `hr_access`, sama dengan api-users-new), properti `ParentModel::$hr_access`. Di full-api: `ACCESS_DB_DATABASE=hr_access_api`. Tabel lain belum dipindah (langkah berikutnya).

### Perubahan field & kontrak data (untuk developer / AI)

- Env baru di api-ess, portal, recruitment-login, psikotes: `ACCESS_DB_DATABASE` (nama database akun/token). Ditambah di `.env.example`.
- Tidak ada perubahan bentuk request/response. Format token tetap `{id}|{Crypt(token)}`.
- HRIS: tidak ada kode diubah; production full-api wajib mengisi `HRIS_USERS_DB_DATABASE=hr_access_api` (default rekan masih `hr_master_2026`). Usul untuk rekan: ubah default di `config/database.php` koneksi `hris_users`.

### Matriks test (token dari login full-api, EKO 9969863458, `ess_mobile`)

| Uji | main | full-api |
|---|---|---|
| api-ess `GET face_card?part=sizes` | 401 Token tidak valid | 200 |
| portal `GET mss/screening-reviews` (ValidateEssBearerToken) | 401 Token Invalid | 200 |
| api-ess cek akses HRIS (`/hris-ess/access`) | – | sebelum L5: "Anda sudah keluar dari perusahaan" (HRIS mencari token di `hr_master_2026`); sesudah L5: OK |

### Observasi

1. **Risiko konfigurasi:** api-ess `HrisAccess` menganggap 401 dari HRIS = "sudah keluar dari perusahaan" (`expired_token=true`, mobile logout). Kalau HRIS production lupa `HRIS_USERS_DB_DATABASE=hr_access_api`, **semua** karyawan langsung ter-logout dengan pesan itu. Wajib masuk checklist rilis.
2. api-ess, portal, HRIS harus dirilis **bersamaan** dengan api-users-new full-api (token lama di `hr_master_2026` ikut dipindah oleh `move-data`, jadi sesi yang sudah login tetap jalan bila dipindah di jam maintenance).
3. Test otomatis (full-api vs main, daftar test gagal dibandingkan per nama):

| Aplikasi | main | full-api |
|---|---|---|
| api-employee-self-service | 725 test, 52 gagal (sudah ada sebelumnya) | **sama persis** (setelah folder `storage/framework/*` dibuat di worktree; sebelumnya 17 test email/PDF gagal karena folder view cache tidak ada, bukan kode) |
| api-portal-recruitment | 138 test, 8 error (sudah ada sebelumnya) | sama |
| api-recruitment-login-ai | 3 OK | 3 OK |
| api-psikotes-ai | 2 OK | 2 OK |

### Skema DB

Tidak ada perubahan skema.

### Lingkungan lokal full-api (tambahan)

api-ess full-api :8211 (`HRIS_ESS_URL` → HRIS full-api :3389, `USERS_API_URL` → :8210), portal full-api :8212. `.env` semua 0600, salinan lokal + `ACCESS_DB_DATABASE=hr_access_api`. HRIS `.env.hrisapi` + `HRIS_USERS_DB_DATABASE=hr_access_api`.

---

## Lanjutan 11-12-2026 (malam): psikotes (api-psikotes-ai) + audit trail

### Ringkasan

| # | Perubahan | Hasil |
|---|---|---|
| P1 | Rute aktif psikotes (`register`, `login`, `getInfo`, `update_peserta`, `soal`, `trn_soal`) **tidak memakai tabel HR lama** sama sekali: peserta login dengan token sendiri (`mst_peserta`), soal + jawaban di database psikotes. Psikotes **tidak butuh API HRIS** dan tidak butuh key | OK |
| P2 | Kode mati dihapus (tidak ada di rute, merujuk tabel yang **sudah tidak ada** di database: `mst_pengguna`, `roles_app_care`, `permissions_app_care`, `mst_jabatan`, `mst_organisasi`, `mst_detail_perusahaan`, `trn_riwayat_pekerjaan`, `trn_original_work_place`): `LoginController`, `UserController`, `UserResource`, `LoginResource`, `LoginRequest`, `HasRolesCare`, `CheckPermissionCare`, 11 model, `BaseController::getUserData/jobLevelCheck`, relasi `User` ke tabel lama, binding `db_hr_master`/`db_hr_transaksi` | OK, 18 rute sama |
| P3 | Audit trail semua aplikasi (api-ess, portal, recruitment-login, psikotes): database default = `ACCESS_DB_DATABASE` (full-api: `hr_access_api`), sebelumnya selalu `hr_access` | OK |
| P4 | Psikotes `config/audit.php`: tabel token peserta memakai `DB_CONNECTION` (nama database psikotes), sebelumnya `DB_DATABASE` (yang di psikotes adalah **nama koneksi**) | OK |

### Sebelum → Sesudah

- Audit: `env('AUDIT_DB_DATABASE', $prefix . 'hr_access')` → `env('AUDIT_DB_DATABASE', $prefix . env('ACCESS_DB_DATABASE', 'hr_access'))`. Di `main` (`ACCESS_DB_DATABASE` kosong) tetap `hr_access`.
- Psikotes token audit: `env('DB_DATABASE','psikotes').'.mst_peserta'` → `env('DB_CONNECTION','psikotes').'.mst_peserta'`.

### Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada perubahan request/response psikotes.
- Env psikotes (aneh tapi sudah begitu sejak lama): `DB_DATABASE` = **nama koneksi** (`psikotes`), `DB_CONNECTION` = **nama database** (full-api: `psikotes_api`). `DB_HR_MASTER_DATABASE`, `DB_HR_TRANSAKSI_DATABASE` tidak dipakai lagi.
- **Koreksi inventaris** (`INVENTARIS-FIELD-FULL-API-EVAN-11-12-2026.md` bagian 6): kebutuhan `mst_biodata`/`mst_lokasi`/`mst_tingkat_jabatan` berasal dari kode mati. Preset `psikotes` di HRIS tidak diperlukan.

### Matriks test

| Uji | main :8130 | full-api :8213 |
|---|---|---|
| `POST login` email tidak dikenal | "User tidak ditemukan" | sama |
| `POST login` peserta siti.magang.uji (password benar) | "Tidak bisa login, ujian telah selesai" | sama; `login_chances` tidak berubah di kedua DB |
| `POST login` tanpa field `email` | 500 `Undefined array key "email"` | sama (bug lama, tidak diubah) |
| Audit baris baru | `hr_access` | `hr_access_api` |
| PHPUnit | 2 OK | 2 OK |
| `route:list` | 18 rute | 18 rute |

### Observasi

1. Bug lama: `POST login` tanpa `email` → 500 (seharusnya 422). Tidak diubah (bukan bagian pindah data); bisa diperbaiki terpisah.
2. Lingkungan lokal full-api: semua `.env` aplikasi tim Evan + HRIS `.env.hrisapi` kini memakai database `_api` milik sendiri (`ess_*_api`, `talent_*_api`, `psikotes_api`, `hr_access_api`). `hr_master_2026`/`hr_transaksi_2026`/`payroll_2026` masih dibaca api-ess dan portal sampai keduanya dipindah ke API.

### Skema DB

Tidak berubah.

## Lanjutan 11-12-2026 (malam): webhook HRIS di api-users-new

Keputusan pengguna: akun login karyawan baru dibuat otomatis dengan password acak, lalu password dikirim ke email.

| Sebelum | Sesudah |
|---|---|
| Akun login dibuat admin secara manual (`insert_user` api-hris lama, admin mengisi password). Token `ess_mobile` karyawan yang resign tetap berlaku sampai login berikutnya ditolak. | `POST /api/hris/webhook` (`HrisWebhookController`), body ditandatangani HMAC `X-HRIS-Signature`, env `HRIS_WEBHOOK_SECRET`. `employee.created` membuat login (`is_ess_mobile=1`, `is_hris_web=0`, `is_password_changed=0`, `created_by=HRIS`), password acak dikirim ke email kantor (atau pribadi). Kalau email gagal terkirim, login dihapus dan HRIS mengirim ulang (503). Tanpa email: login tetap dibuat, HR memakai reset password. `employee.deactivated` mencabut semua token NIK itu. `employee.reactivated` tidak melakukan apa-apa (login sudah menanyakan status ke HRIS). |

| # | Uji | Hasil |
|---|---|---|
| W1 | HRIS `hris:webhooks --scan/--send` untuk karyawan baru 2026120001 | Terkirim 200. Login dibuat dengan flag di atas. Email "Employee Self Service Account" ke email kantor tercatat di log (mailer lokal `log`). |
| W2 | Login `ess_mobile` dengan password dari email | Token OK |
| W3 | Tanda tangan salah | 404 |
| W4 | `employee.deactivated` | 1 token dicabut, sisa 0 |
| W5 | Delivery yang sama dikirim lagi | Diabaikan (`duplicate`) |
| W6 | `employee.created` untuk NIK yang sudah punya login | Tidak diubah (`exists`) |
| W7 | Email gagal terkirim | Belum diuji langsung (lokal tidak punya SMTP). Logikanya: login dihapus, jawaban 503. |

Kontrak:
- Route baru `POST api/hris/webhook` (di luar middleware Decrypt/CorsAuth, karena body JSON polos).
- Env baru `HRIS_WEBHOOK_SECRET` (`.env.example`).
- `config/services.php` `hris_api_v1.webhook_secret`.
- Skema DB tidak berubah.
- Setting email production: `TODO/SETTING-EMAIL.md` bagian 6.

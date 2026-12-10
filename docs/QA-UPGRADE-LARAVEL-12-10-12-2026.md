# QA: upgrade Laravel 11 → 12 (hris-ess-recruitment + hris-backend), 10-12-2026

Lingkup: lima aplikasi Laravel di repo `hris-ess-recruitment` (bagian 1–5) dan `hris-backend` (bagian 6–7; upgrade oleh rekan, modul kita dicek dan diperbaiki).

## 1. Ringkasan

| Aplikasi | Laravel sebelum → sesudah | Test sebelum | Test sesudah | Regresi |
|---|---|---|---|---|
| api-users-new (login mobile) | 11.6.0 → 12.76.0 | 20 OK | 20 OK | Tidak |
| api-employee-self-service (ESS mobile) | 11.57.2 → 12.76.0 | 721 test, 52 gagal | 721 test, 52 gagal (sama) | Tidak |
| api-portal-recruitment | 11.57.2 → 12.76.0 | 137 test, 8 error | 137 test, 8 error (sama) | Tidak |
| api-recruitment-login-ai (login kandidat) | 11.57.2 → 12.76.0 | 3 OK | 3 OK | Tidak |
| api-psikotes-ai | 11.6.0 → 12.76.0 | 2 OK | 2 OK | Tidak |

- Kegagalan test yang sudah ada sebelum upgrade (tidak berubah): ESS = tabel/data uji yang tidak ada di DB lokal (contoh: `MedicalGoldenTicketTest` butuh NIK 9900000006 di `mst_biodata`, FK `fk_golden_ticket_nik`); portal = `ExampleApiTest` (8 error).
- `composer audit`: kelima aplikasi **0 celah keamanan** (sebelumnya semua versi PhpSpreadsheet 4.x dan Laravel 11 yang terkunci punya advisory).
- Skema DB: **tidak berubah**. Tidak perlu migrate/SQL.

## 2. Versi paket (Sebelum → Sesudah)

| Paket | Sebelum | Sesudah | Aplikasi |
|---|---|---|---|
| laravel/framework | ^11.0 | ^12.0 (12.76.0) | semua |
| nesbot/carbon | ^2.72 (ESS, portal, login kandidat) / 3.3 | ^3.8 (3.15.2) | semua (Laravel 12 hanya mendukung Carbon 3) |
| laravel/tinker | ^2.9 | ^2.10.1 | semua |
| kreait/laravel-firebase | ^5.10 | ^6.0 (6.2.0) | ESS, portal, login kandidat |
| laravel-notification-channels/fcm | ^4.5 | ^5.1 (5.1.0) | ESS, portal, login kandidat (4.5 tidak mendukung Laravel 12; 6.x butuh PHP 8.3) |
| phpoffice/phpspreadsheet | ^4.1 | ^5.0 (5.12.0) | ESS, portal, login kandidat (semua 4.x terkena advisory keamanan) |
| phpunit/phpunit (dev) | ^10.5 / ^11.0.1 | ^11.5.3 | semua |
| nunomaduro/collision, spatie/laravel-ignition, ide-helper, sail, migrations-generator (dev) | | versi yang mendukung Laravel 12 | sesuai aplikasi |

PHP tetap **8.2** (lokal); tidak ada paket yang butuh 8.3.

## 3. Perbaikan kode (Sebelum → Sesudah)

Laravel 12 memaksa Carbon 3. Di Carbon 3 `diffInDays/Minutes/Seconds/Years` mengembalikan **float bertanda** (negatif bila tanggal pembanding lebih awal); Carbon 2 mengembalikan **int absolut**. `createFromTimestamp()` tanpa zona waktu memakai **UTC** (Carbon 2: zona default aplikasi). Semua pemakaian dibuat sama dengan perilaku lama:

| File | Sebelum | Sesudah |
|---|---|---|
| ESS `Models/TrnDinasNewModel.php` (`late_return_days`) | `max(0, diffInDays(..., false))` → float `2.0` di JSON | `(int)` → tetap `2` |
| ESS `Models/TemplateMedicalDetailModel.php` (batas umur anak, batas hari klaim) | `diffInYears/Days(...)` | `(int) abs(...)` |
| ESS `MedicalController.php` (dokumen ≥ 30 hari) | `diffInDays(today)` | `(int) abs(...)` |
| ESS `ActivityController.php` (izin jam ≥ 240 menit / waktu masuk) | `diffInMinutes(...)` | `(int) abs(...)` |
| ESS `RequestApprovalDescriber.php`, `TransactionNotificationService.php` (tanggal berurutan) | `(int) diffInDays` | `(int) abs(...)` |
| ESS `DoorAttendanceService.php` (umur push pintu) | `diffInMinutes($now, false)` float | `(int)` |
| ESS `DinasTripFormatter.php` (upload baru > 10 detik) | `diffInSeconds(..., true)` float | `(int)` |
| ESS `Console/Commands/SyncDoorAttendance.php` | `createFromTimestamp($mark)` (UTC di Carbon 3) | `createFromTimestamp($mark, date_default_timezone_get())` |
| Portal `Support/McuLetter.php` (umur di surat MCU) | `diffInYears` → bisa tampil desimal | `(int) abs(...)` |
| Portal `Support/RecruitmentInsights.php` (idle_days) | `(int) diffInDays` | `(int) abs(...)` |
| `BaseController.php` kelima aplikasi (`$yearDiff`) | `diffInDays` | `(int) abs(...)` |

Tidak diubah, dicatat:
- Aturan validasi `image` di Laravel 12 tidak lagi menerima SVG (ESS upload foto cuti/izin/medical, portal tanda tangan). Foto dari mobile berformat JPG/PNG, jadi dibiarkan (lebih aman).
- Kode FCM (`GeneralPushNotification`, `PushNotificationService`) cocok dengan API fcm 5.1 tanpa perubahan.

## 4. Matriks test (server lokal dijalankan ulang dengan Laravel 12)

| # | Skenario | Hasil |
|---|---|---|
| L1 | ESS dengan token akun uji (TEGUH, EKO): dashboard, daily/monthly activity, medical balance & claim, family, leave, attendance, holiday, notifikasi, dinas_request, offboarding tasks, approval, team activity/summary/attendance, approver | OK |
| L2 | ESS `payslip_gaji?month=11&year=2026` (ambil dari HRIS) | OK |
| L3 | ESS detail trip DNS/2026/12/00004: `late_return_days` = `0` (int) | OK |
| L4 | ESS `basic_info`, `dashboard_personal` | Error SQL `Incorrect database name ''`: database `informance` tidak ada di lokal dan `DB_INFORMANCE_DATABASE` kosong. **Bukan karena upgrade** (sama di Laravel 11). |
| L5 | api-users-new: validasi token dari ESS (semua panggilan L1) | OK |
| L6 | api-users-new login | Dicakup `EssSessionTest` (OK). Login langsung tidak dicoba: password uji di `.local/ess-test-password.txt` sudah tidak cocok dengan akun (diubah 09-12 23:56); password akun mobile uji tidak diubah. |
| L7 | HRIS → portal (`RecruitmentPortal::call`): kandidat, PTK, 20 panggilan beruntun + 12 proses terpisah | OK. Dua kali "Malformed HTTP request" sesaat setelah server portal dinyalakan ulang; tidak bisa diulang. |
| L8 | Portal: unduh Excel psikotes CAND2026120001 (PhpSpreadsheet 5) | OK, sheet "Hasil Ujian CFIT" + "Hasil Ujian PAPI" berisi skor |
| L9 | Portal: PDF surat kontrak PKWT onboarding 2 (dompdf) | OK, PDF 7 halaman |
| L10 | Login kandidat (8124): password salah | OK, "Email or password is wrong…" |
| L11 | API psikotes (8130): `/`, `/expired` | OK |
| L12 | api-ess → HRIS `role-holders` (email OM BT + Medical) | OK, 9903103121 |

Belum dites: push notification sungguhan (Firebase; lokal dimatikan), kirim email sungguhan setelah upgrade.

## 5. Perubahan field & kontrak data (untuk developer / AI)

- **Tidak ada** perubahan field, endpoint, request/response, atau mapping. Satu-satunya perubahan bentuk data: `late_return_days` (ESS detail trip) tetap bilangan bulat; tanpa perbaikan, Carbon 3 akan mengirim float (`2.0`).
- Deploy: setelah pull, jalankan `composer install` di kelima aplikasi (vendor tidak di-commit). PHP minimal 8.2.

## 6. hris-backend (upgrade oleh rekan, dicek 10-12-2026 sore)

Push rekan `1652b7f` ("Laravel 12 and security updates"): Laravel 12.76, `kreait/laravel-firebase` ^7.3, `laravel-notification-channels/fcm` ^6.2. Di-pull ke `main` lokal (stash → pull → pop, tanpa konflik), lalu `composer install`.

### 6.1 Temuan penting: PHP minimal 8.3

| | Sebelum | Sesudah |
|---|---|---|
| PHP yang dibutuhkan hris-backend | 8.2 | **8.3 atau lebih baru** (Firebase 7.3, FCM 6.2, `beste/clock` butuh 8.3; `lcobucci/jwt` maksimal 8.5) |
| Hasil di PHP 8.2 | jalan | **berhenti total**: `Composer detected issues in your platform: ... require a PHP version ">= 8.3.0"` |

- `composer.json` rekan masih menulis `"php": "^8.2"`; sebaiknya `^8.3` agar tidak menyesatkan (milik rekan, tidak diubah).
- **Server production hris-backend wajib PHP 8.3+ sebelum deploy.** Dicatat di `CATATAN-SETTING-PRODUCTION.txt`.
- Lokal: PHP 8.3 tidak bisa diunduh (koneksi ke Homebrew terputus 2x), jadi uji memakai PHP 8.5.10 yang sudah terpasang (`/opt/homebrew/opt/php/bin/php`). `php` default Mac tetap 8.2 (dipakai 5 aplikasi hris-ess-recruitment).
- Kelima aplikasi hris-ess-recruitment tetap Firebase 6 / FCM 5.1 (jalan di PHP 8.2). Bila semua server production sudah PHP 8.3, bisa disamakan ke Firebase 7.3 / FCM 6.2 (keputusan pengguna/rekan).

### 6.2 Perbaikan (Sebelum → Sesudah)

| File | Sebelum | Sesudah |
|---|---|---|
| `config/database.php` (6 koneksi MySQL) | `PDO::MYSQL_ATTR_SSL_CA` → di PHP 8.5 mencetak "Deprecated" ke output, merusak JSON API dan 7 test permintaan-bersamaan | `(PHP_VERSION_ID >= 80500 ? \Pdo\Mysql::ATTR_SSL_CA : PDO::MYSQL_ATTR_SSL_CA)`, sama dengan template resmi Laravel 12 |
| `app/Models/TrnDinasNewModel.php` (`late_return_days`) | `max(0, diffInDays(..., false))` → float di Carbon 3 | `(int)` |
| `app/Models/TemplateMedicalDetailModel.php` (umur anak, batas hari klaim) | `diffInYears/Days` (bertanda di Carbon 3) | `(int) abs(...)` |
| `app/Http/Controllers/DinasPurchaseReportController.php`, `DinasRealizationController.php` (jumlah malam hotel) | `max(diffInDays(...), 0)` float | `max((int) ..., 0)` |
| `tests/Feature/Hris/BusinessTripTest.php` | menghitung semua kota besar untuk daftar National (gagal sejak dummy kota besar luar negeri SIN/KLUMPUR 10-12) | National = kota besar Indonesia, International dicek terpisah; pesan penolakan mengikuti data kota |

Tidak perlu diubah: kode push (`PushNotificationService`, `GeneralPushNotification`) cocok dengan FCM 6.2 / Firebase 8.8 (`FcmChannel::send`, `FcmMessage`, `MulticastSendReport::successes/failures/unknownTokens/invalidTokens`, `SendReport::target/error`). Dashboard BT/Medical sudah memakai `(int) abs(...)`. Tidak ada aturan validasi `image` yang terdampak.

### 6.3 Hasil test hris-backend (131 file, dijalankan per file)

| | Laravel 11 (PHP 8.2, sebelum pull Laravel 12) | Laravel 12 (PHP 8.5) |
|---|---|---|
| Total test | 815 | 815 |
| Lolos | 710 | **712** |
| Gagal/error | 82 | 80 |
| Dilewati | 23 | 23 |
| **Lolos di L11 lalu gagal di L12** | | **0** |

- Yang berubah gagal → lolos: `BusinessTripTest` (test dibetulkan) dan `ModuleTest::test_leave_uses_the_balance_and_gives_it_back`.
- Sempat 7 "regresi" (ModuleTest, PayrollSetupTest ×3, PayrollTest ×2, UatTest): semuanya peringatan PHP 8.5 di proses PHP terpisah (lihat 6.2 `config/database.php`), bukan Laravel 12. Setelah perbaikan, lolos.
- Kegagalan lama (sama di L11 dan L12): concurrency MariaDB, data uji BPJS/Dinas/Report/Salary/NewEmployee yang tidak ada di DB lokal, dll.
- Test modul kita di L12 (PHP 8.5 polos): BusinessTripTest 5 OK, MedicalEssTest 2 OK, OrganizationTest 3 OK, RecruitmentPortalTest 11 OK, RolesNotStructureTest 3 OK, RecruitmentSuperiorTest 1 OK, LegacySyncTest 2 OK.

### 6.4 Uji jalan (server HRIS Laravel 12)

| # | Skenario | Hasil |
|---|---|---|
| H1 | Login form (`uatadmin`) + login skrip `om.uji`, `medadm.uji`, `hrrec.uji`; `auth/me` | OK |
| H2 | Layar: Home, Business Trip Dashboard, Business Trip Request (daftar + detail DNS/2026/12/00004), Accommodation & Transport, Purchase Report (Tiket + Hotel) | OK, semua request API 200 |
| H3 | Layar: Medical Dashboard, Medical Process (To process, History, detail klaim), Medical Recap, Medical Template | OK |
| H4 | Layar: Organization Structure, SO Setup + SO Final | OK |
| H5 | Layar: Recruitment Process, Recruitment Dashboard, Contract Letters, Onboarding CAND2026120001 (status draft HRIS #938 "Waiting approval in HRIS") | OK |
| H6 | API: 10 detail trip, dashboard/report/realisasi BT, lookup kota National (2) / International (4), master BT; Medical template/assignment/log/saldo/expense/type, claim list, recap; struktur + department + posisi + karyawan; 9 endpoint Recruitment via portal; penanda tangan MCU/kontrak | OK |
| H7 | Tidak ada angka desimal tak terduga (Carbon 3) di detail trip, realisasi, report hotel; `approval_to_issue_days` memang rata-rata 1 desimal | OK |
| H8 | ESS → HRIS: slip gaji (ARIEF, DINDA, EKO), dashboard, dinas_request; api-ess → HRIS `role-holders` (OM BT + Medical → 9903103121) | OK |
| H9 | Portal → HRIS bridge: `onboardings/2/hris`, `hris-preview` | OK |

Observasi (bukan Laravel 12):
- Onboarding sempat menampilkan "status unavailable: The recruitment portal could not do this" saat server lokal HRIS hanya 4 proses PHP: halaman mengirim ~15 panggilan ke portal (satu proses), semua proses HRIS menunggu portal, sehingga panggilan balik portal → HRIS antre sampai batas 20 detik. Dengan 8 proses: tampil normal (±6 detik). Production (server web multi-proses) tidak terdampak. Perintah lokal di `CLAUDE.md` diubah ke 8 proses.
- Daftar trip memuat trip uji `ATEST…` dari PHPUnit: test Dinas menulis ke DB `ess_transaction` yang sama dengan data kerja lokal (sudah begitu sebelumnya).

## 7. Perubahan field & kontrak data (hris-backend)

- **Tidak ada** perubahan field, endpoint, request/response, atau mapping. Bentuk angka tetap: `late_return_days` dan jumlah malam hotel (realisasi, purchase report) tetap bilangan bulat di Carbon 3.
- Deploy hris-backend: PHP **8.3+**, lalu `composer install`. Skema DB **tidak berubah**.

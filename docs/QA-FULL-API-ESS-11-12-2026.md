# QA full-api: api-employee-self-service tanpa database lama (11-12-2026)

> **Diganti 12-12-2026 (opsi 2):** salinan `ess_hris_cache_api` + `hris:cache-sync` di dokumen ini sudah tidak dipakai; api-ess bertanya ke API HRIS v1 tiap permintaan. Lihat `QA-OPSI-2-TANPA-SALINAN-12-12-2026.md`.

Branch `full-api` (worktree `full-api/hris-ess-recruitment` dan `full-api/hris-backend`). Belum di-commit.

Keputusan pengguna (11-12-2026): **pilihan A**. api-ess menyimpan salinan data HRIS sendiri (cache) yang diisi **hanya** dari HRIS API v1, lewat `updated_since` dan webhook. api-ess **tidak boleh punya koneksi apa pun** ke database lama (`hr_master_2026`, `hr_transaksi_2026`, `payroll_2026`). Pekerjaan ini milik tim Evan.

## 1. Ringkasan

| Bagian | Hasil |
|---|---|
| Database salinan `ess_hris_cache_api` (milik api-ess) | 35 tabel bernama sama dengan tabel lama + `trn_gaji_final` (kosong) + `cache_sync_state` |
| `php artisan hris:cache-sync` | Isi pertama 194 karyawan dalam 18 detik. Setelah itu hanya karyawan yang berubah; `--full` tiap malam |
| Webhook HRIS → api-ess `POST /api/hris/webhook` | Diuji ujung ke ujung: ubah data di HRIS, lalu `hris:webhooks`, salinan langsung berubah |
| Koneksi ke DB lama | **Tidak ada.** api-ess berjalan dengan user DB `ess_full_api` yang hanya punya hak ke DB `_api` + salinan. Tidak ada akses yang ditolak di log |
| Banding respons `main` (8201) vs full-api (8211) | 26 GET × 2 user: sama, atau full-api lebih lengkap (jabatan/department tim). Rincian di bagian 4 |
| Test api-ess | 700 lolos, 24 gagal. Ke-24 sama persis dengan saat dijalankan di DB lama (dibanding lewat JUnit), jadi 0 regresi |
| Test hris-backend `ApiVersionOneTest` | 9 OK (ditambah uji `budget` + `history=1`). `ApiWebhookTest` 4 OK |
| Alur tulis | TEGUH mengajukan cuti, muncul di approval EKO, lalu dibatalkan. Notifikasi tertulis di `ess_transaction_api.notification` |

## 2. Sebelum → Sesudah

| # | Sebelum | Sesudah |
|---|---|---|
| 1 | api-ess membaca `hr_master_2026` / `hr_transaksi_2026` / `payroll_2026` langsung (±90 file: biodata, riwayat, SO, master, keluarga, libur, payroll) | Binding `db_hr_master`, `db_hr_transaksi`, `db_payroll` dan koneksi `hr_master_2026` / `hr_transaksi_2026` menunjuk ke `HRIS_CACHE_DATABASE` bila diisi. Query dan model tidak berubah, karena nama tabel dan kolomnya sama |
| 2 | Tidak ada cara mengisi data HRIS selain LegacySync | `hris:cache-sync` (`app/Console/Commands/HrisCacheSync.php`) + `App\Support\HrisApi` (kunci `X-Service-Key` api-ess). Terjadwal tiap 10 menit (berubah saja) dan 02:30 (`--full`) |
| 3 | Notifikasi + token email approval di `hr_master_2026.notification*` / `approval_email_token` | Di `ess_transaction_api` (`$this->ess_trn`), sesuai keputusan opsi 4. Koneksinya tetap koneksi default, jadi transaksi trip tidak berubah |
| 4 | HRIS tidak memberi tahu api-ess bila karyawan berubah | `POST /api/hris/webhook` (HMAC `X-HRIS-Signature`, kiriman ganda diabaikan lewat `id`). `employee.changed` / `.deactivated` / `.reactivated` langsung mengisi salinan karyawan itu |
| 5 | API `org/slots` tanpa `budget`, hanya slot/pemegang yang berlaku hari ini | Tambahan (tidak mengubah isi lama): `budget`, dan `?history=1` (slot yang sudah berakhir + pemegang lama dengan `end_date`). Dipakai PTK MSS untuk kursi kosong, menggantikan siapa, dan kosong sejak |
| 6 | `talent_recruitment_api` tanpa `mst_talent_request_rule`, sehingga PTK di ESS error 500 | Lokal: tabel disalin dari `talent_recruitment` (struktur + 0 baris). **Rekan perlu menambahkannya ke struktur full-api** |
| 7 | Induk department diambil apa adanya | Salinan memakai `attributes.parent_code` (sama dengan `mst_department.parent` lama). `parent_code` di level atas API HRIS ternyata berbeda: 20 department; dilaporkan ke rekan |

## 3. Matriks test

| # | Uji | Hasil |
|---|---|---|
| C1 | Isi salinan pertama `--full` | OK, 194 karyawan, 18 dtk |
| C2 | Jumlah baris salinan vs tabel lama | Sama (master, kota 2138, posisi 1364, keluarga 353, dll.). Selisih kecil = data HRIS lebih baru (2 karyawan baru, 3 slot uji lama yang hanya ada di DB lama) |
| C3 | Isi kolom biodata vs lama | 0 beda kecuali: `tanggal_resign` ANDI (resign di HRIS 08-12, benar), atasan FITRI (dummy lama di `mst_biodata`), NPWP (API mengirim versi tersamar; tidak dipakai api-ess) |
| C4 | Riwayat jabatan/tingkat/perusahaan/tipe | Satu baris berjalan per karyawan dari data HRIS. `main` lokal malah punya `trn_riwayat_posisi` kosong |
| C5 | Sinkron berkala (tanpa `--full`) | 0 karyawan bila tidak ada yang berubah |
| C6 | `--nik=` | OK (2 karyawan) |
| C7 | Webhook: tanda tangan benar / dikirim ulang / salah | 200 / 200 duplicate / 404 |
| C8 | Webhook ujung ke ujung (email kantor TEGUH diubah di HRIS) | Terkirim 1, salinan ikut berubah; dikembalikan |
| C9 | User DB tanpa hak ke DB lama | Semua GET + cuti + test berjalan, tidak ada error akses |
| C10 | Banding 26 GET (TEGUH, EKO) | Lihat bagian 4 |
| C11 | Ajukan cuti + approval masuk ke atasan + batal | OK |
| C12 | Test suite api-ess (salinan vs DB lama) | 24 gagal = 24 gagal yang sama |
| C13 | `ApiVersionOneTest` (budget, history, 400 untuk `history=2`) | OK |

## 4. Observasi banding `main` vs full-api

- **Sama:** `basic_info`, `face_card`, `dashboard`, `dashboard_personal`, `employee_option`, `get_city`, `get_province`, `leave_type`, `get_medical_balance`, `team_member_summary`, `talent_request/access`, `prefill`, `form_options`, `dinas_target_access`, `dinas_request/companies|locations`, `payslip_gaji`, `get_trn_leave`.
- **Full-api lebih lengkap:** `approver`, `team_activity`, `talent_development`, `talent_request` (jabatan, department, dan kota tim kini terisi). Di `main` lokal kosong karena `trn_riwayat_posisi` lama kosong.
- **Beda id:**
  - `get_holiday`: id salinan sendiri (angka besar), bukan id lama.
  - `get_family_member`: id keluarga = NIK×100+urutan. Id ini dipakai klaim Medical baru (`trn_medical.id_keluarga`, bigint, muat). Lihat poin terbuka 4.
- **Beda karena data HRIS:**
  - `vacant_positions`, `intern_positions`, `intern_units`: department posisi diambil dari master `/trn_posisi` HRIS. Contoh slot 396/397: HOLDING di DB lama, SHIPPING HR di HRIS.
- **`offboarding/tasks` EKO (bukan dari salinan, dijawab HRIS):**
  - Di `main`, HRIS `DirectSuperior` juga membaca atasan ESS lama (`mst_biodata.nik_superior_01`) lewat koneksi bridge.
  - Di full-api tabel itu tidak ada, jadi atasan langsung = manager HRIS (RINA), dan EKO bukan PIC.
  - Ini sesuai konsep full-api (HRIS satu-satunya sumber atasan). Dilaporkan ke rekan.
- `idp`: hanya beda port di URL foto.

## 5. Poin terbuka (keputusan pengguna / rekan)

1. **Payroll sudah diposting (`AttendanceCorrectionService`, `TrnGajiFinalModel::sudahDipostingBulanIni`).**
   - Masalah: API v1 belum punya sumbernya. `trn_gaji_final` di salinan masih kosong, sehingga koreksi absensi **tidak terkunci** setelah payroll diposting.
   - Usul: endpoint HRIS `GET payroll/posted?employee_no=&period=` (atau daftar periode yang sudah diposting per karyawan), lalu salinan mengisinya. Bisa juga memanfaatkan webhook `payslip.published`.
2. **Cari tamu trip berdasarkan nomor KTP (`DinasRuleService`).**
   - Masalah: API mengirim nomor kartu tersamar, jadi pencarian dengan nomor penuh tidak menemukan apa pun.
   - Usul: endpoint HRIS `GET employees/by-id-card?type=KTP&number=` yang mencocokkan `number_hash`. Nomor tidak dikirim balik.
3. **Riwayat per tanggal** (`orWhereDate('tanggal_akhir', '>=', $date)`, 2 tempat).
   - Masalah: salinan hanya berisi posisi yang berlaku sekarang, karena API v1 tidak punya riwayat. Pertanyaan tentang tanggal lampau dijawab dengan data sekarang.
4. **Id keluarga untuk klaim Medical lama (production).**
   - Masalah: `trn_medical.id_keluarga` lama merujuk `trn_keluarga.id` lama, sedangkan keluarga di HRIS (`employee_details`) tidak menyimpan id lama. Di lokal belum ada klaim keluarga.
   - Usul: rekan mengisi `legacy_id` saat pindah data, lalu API mengirimnya. Alternatifnya, api-ess memetakan sekali berdasarkan nama + tanggal lahir.
5. **Struktur `_api` (rekan):**
   - tambah `talent_recruitment.mst_talent_request_rule`
   - samakan `parent_code` department dengan `attributes.parent_code`
   - `urutan_ptk` grup level belum ada di master API (kosong juga di data lokal)
6. `mst_posisi_detail` diisi dari master jabatan HRIS (`jd_purpose` → `main_desc`, `jd_resp` → `job_desc`, `js_skill` → `job_req_general`, `js_cert` → `job_req_sertifikasi`). Data lama semuanya kosong, jadi pemetaan ini perlu dikonfirmasi bila HRIS mulai mengisi job description.

## 6. Skema database

- **Database baru milik api-ess: `ess_hris_cache_api`** (nama dari env `HRIS_CACHE_DATABASE`).
  - Struktur: `api-employee-self-service/database/sql/2026_12_11_full_api_hris_cache.sql`, yaitu salinan struktur tabel lama tanpa FK.
  - Tambahannya: unique key untuk upsert, `cache_sync_state`, dan `trn_gaji_final` minimal.
  - Catatan: `.gitignore` hris-ess-recruitment mengabaikan `*.sql`, jadi saat commit file ini harus ditambahkan dengan `git add -f`.
  - Hanya `hris:cache-sync` yang menulis ke sana.
- Tabel lain **tidak diubah**. Di lokal, `talent_recruitment_api.mst_talent_request_rule` dibuat ulang karena tidak ada di struktur rekan (poin 5).
- hris-backend: tidak ada perubahan skema, hanya isi respons API (bagian 7).

## 7. Perubahan field & kontrak data (untuk developer / AI)

- **HRIS API v1 `GET /org/slots`** (`ApiOrg::slots(bool $history)`, `OrgController::slots`). Dicatat di `hris-backend/docs/KONTRAK-API-FULL-API.md` bagian 4.
  - Field baru `budget` (int|null).
  - Query baru `history=1`: ikut slot yang `end_date`-nya lewat dan pemegang lama; tiap `holders[]` dapat `end_date`.
  - `holder_employee_no` / `vacant` tetap hanya dari pemegang yang berlaku hari ini.
  - Nilai `history` selain `0`/`1` → 400.
- **api-ess env baru:**
  - `HRIS_CACHE_DATABASE`, `HRIS_API_V1_URL` (…/hris-api/v1), `HRIS_API_V1_KEY` (kunci `hris:api-client api-ess`), `HRIS_WEBHOOK_SECRET` (dari `hris:api-webhook api-ess`)
  - `config/services.php` `hris_api_v1.{url,key,webhook_secret}`
  - Tidak dipakai lagi bila `HRIS_CACHE_DATABASE` diisi: `DB_HR_TRANSAKSI_DATABASE`, `DB_PAYROLL_DATABASE`. `DB_HR_MASTER_DATABASE` tetap dibutuhkan sebagai **nama koneksi** default (`hr_master_2026`), tetapi database-nya diganti salinan.
- **api-ess rute baru:** `POST /api/hris/webhook` (tanpa token karyawan, tidak ada di `access_routes`; 404 bila tanda tangan salah atau secret kosong, 503 bila HRIS tidak bisa dihubungi sehingga HRIS mengulang).
- **api-ess perintah:** `hris:cache-sync [--full] [--nik=...]`, terjadwal di `app/Console/Kernel.php` (hanya bila `HRIS_CACHE_DATABASE` diisi).
- **Model api-ess:** `NotificationModel`, `NotificationRecipientModel`, `NotificationTargetModel`, `TrnApprovalEmailTokenModel` → tabel `ess_transaction*.…`.
- **Pemetaan API → salinan** (`HrisCacheSync`):

  **Karyawan → `mst_biodata`:**

  | API | Kolom salinan |
  |---|---|
  | `employee_no` | `nik` |
  | `full_name` | `nama` |
  | `gender` M/F | `jenis_kelamin` L/P |
  | `marital_status_code` | `kode_status_pernikahan` |
  | `religion_code` | `kode_agama` |
  | `nationality_code` | `kewarganegaraan` |
  | `office_email` | `email_kantor` |
  | `superior_1` / `superior_2` | `nik_superior_01` / `_02` |
  | `join_date` | `tanggal_bergabung` |
  | `termination_date` | `tanggal_resign` |

  **Riwayat:** satu baris berjalan per karyawan, `id` = NIK, `tanggal_awal` = `join_date`, `tanggal_akhir` = null.

  | Tabel riwayat | Sumber |
  |---|---|
  | `trn_riwayat_posisi.id_posisi` | `trn_posisi` salinan (department + lokasi + `job_title_code`) |
  | `trn_riwayat_tingkat_jabatan` | `job_level_code` |
  | `trn_riwayat_detail_perusahaan` | `company_code` + `location_code` |
  | `trn_riwayat_tipe_karyawan` | `employee_type_code` |

  **Struktur organisasi:**
  - `mst_struktur_organisasi_detail` ← `org/slots?history=1`. `id` = `so_detail_id`. `id_trn_posisi` = id `trn_posisi` salinan (bukan `position_id` HRIS).
  - `trn_struktur_organisasi` ← `holders[]`.

  **Detail karyawan:** `id` = NIK×100 + `sequence`.

  | Tabel salinan | Sumber API | Pemetaan |
  |---|---|---|
  | `trn_keluarga` | `employees/{no}/family` | `rel` / `nama` / `tgl` / `hidup` / `jk` / `kerja` / `siswa` |
  | `trn_pendidikan` | `education` | kode sekolah / jurusan dicari dari nama master; jenjang S1 → BACHELOR, dst. |
  | `trn_pengalaman_kerja` | `work-experience` | |
  | `trn_kartu_tanda_pengenal` | `id-cards` | nomor tersamar |

  **Master:** dari `masters/*` dengan nama tabel lama. Id `trn_department` / `trn_detail_perusahaan` / `trn_posisi` milik salinan sendiri (dipegang lewat kodenya).

## 8. Setting saat rilis full-api (api-ess)

1. Buat DB `ess_hris_cache_api` (nama bebas) dan jalankan `database/sql/2026_12_11_full_api_hris_cache.sql`.
2. User DB api-ess **hanya** diberi hak ke DB milik tim (`ess_*`, `hr_access`, `talent_*`, `psikotes`, salinan), tanpa hak ke `hr_master_*`, `hr_transaksi_*`, `payroll_*`. Ini sekaligus bukti tidak ada koneksi ke DB lama.
3. HRIS:
   - `php artisan hris:api-client api-ess` → `HRIS_API_V1_KEY`
   - `php artisan hris:api-webhook api-ess --url=https://<api-ess>/api/hris/webhook --events=employee.changed,employee.deactivated,employee.reactivated,master.changed` → `HRIS_WEBHOOK_SECRET`
   - `HRIS_WEBHOOKS=on` dan `HRIS_WEBHOOK_HOSTS` berisi host api-ess
4. api-ess: isi env di bagian 7, jalankan `php artisan hris:cache-sync --full` sekali, dan pastikan scheduler (`schedule:run`) berjalan.
5. Lokal sudah diset: `.env.hrisapi` `HRIS_WEBHOOKS=on`, `HRIS_WEBHOOK_HOSTS=127.0.0.1`; user DB lokal `ess_full_api`.

## 9. Face Card disusun api-ess (12-12-2026)

Keputusan pengguna 12-12-2026: Face Card pindah ke api-ess. Sebelumnya api-ess meneruskan `face_card` ke HRIS `hris-ess/facecard`, dan HRIS yang menyusun kartu. Sekarang api-ess menyusunnya sendiri dari API v1. Aturan siapa boleh melihat siapa tetap milik HRIS dan diambil lewat API.

| | Sebelum | Sesudah |
|---|---|---|
| `GET face_card?part=` / `face_card/{nik}` | api-ess → HRIS `hris-ess/facecard` (token karyawan), HRIS menyusun baris | api-ess `FaceCardService` menyusun baris dari v1 (key api-ess); bentuk dan isi jawaban sama |
| Siapa terlihat | `EssFaceCard::people()` di HRIS | v1 `employees/{nik}/visible?menu=/rpt_facecard` (aturan yang sama di HRIS) |
| Data karyawan, PTKP, riwayat jabatan, PA, pendidikan, pengalaman | dibaca HRIS langsung | v1 `employees/batch`, `employees/ptkp`, `employees/job-history`, `employees/appraisals`, `employees/details` (per 500 NIK) |
| Jumlah tahun PA/PDR | Report Settings dibaca HRIS | v1 `report-settings` |
| PDR | HRIS membaca `trn_pdr` | api-ess membaca `trn_pdr` sendiri (database `talent_development_api` milik ESS) |
| HRIS tidak bisa dihubungi | 503 `face_card_not_available` | sama |

### Perubahan field & kontrak data (untuk developer / AI)

- hris-backend v1 baru (kontrak `docs/KONTRAK-API-FULL-API.md` bagian 2.4, `PublicDataController`): `GET employees/{no}/visible?menu=/rpt_facecard` (`employees.visible`), `POST employees/job-history` (`employees.history`), `POST employees/appraisals` (`employees.appraisals`), `POST employees/details` body `type` (`employees.details`), `POST employees/ptkp` (`employees.ptkp`), `GET report-settings` (`settings.report`). Preset key api-ess ditambah 5 scope itu.
- api-ess: `FaceCardService` ditulis ulang (konstruktor menerima NIK, bukan token); `FaceCardController` memvalidasi `part` sendiri (pesan sama: "Give part or nik.", "The selected part is invalid.", "This employee is not in your team."). Respons ke mobile tidak berubah.
- `hris-ess/facecard` tidak dipakai api-ess lagi; dibiarkan (kelas `EssFaceCard` dipakai `visible`), boleh dihapus nanti.

### Hasil uji

| Uji | Hasil |
|---|---|
| `face_card?part=` 6 bagian + `face_card/{nik}` 5 NIK lewat api-ess :8211, 6 akun uji (ARIEF, DINDA, EKO, FITRI, RINA, TEGUH): kode lama vs baru | **sama persis** (66 respons; 8×200, 22×403 sama) |
| HRIS `EssFaceCard` lama vs `FaceCardService` baru, 4 penonton termasuk uatadmin (data scope penuh, 192 orang, PTKP orang lain tampil), dengan riwayat jabatan dummy (5 baris, dihapus lagi) | semua bagian **sama persis** |
| Lebih dari 500 orang | tidak bisa diuji dengan data lokal (194 karyawan); dipecah per 500 dengan `array_chunk` |
| hris-backend `ApiPublicDataTest` 8 (baru: data Face Card + scope), `ApiVersionOneTest` 10, `EssFaceCardTest` 1; api-ess `CheckAccess`/`HrisOnBehalf` 16 | OK |

Skema DB tidak berubah. Production: key api-ess diberi scope baru (`php artisan hris:api-client api-ess --scopes=...`, lihat CATATAN-SETTING-PRODUCTION no. 18).

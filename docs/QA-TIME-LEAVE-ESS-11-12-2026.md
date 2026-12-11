# QA Time & Leave di atas data ESS — 11-12-2026

Lanjutan final test sebelum production (`TEMUAN-FINAL-TEST-10-12-2026.md` di root, bagian C, E dan G). Keputusan pengguna 11-12-2026:

- **G1 / C5 / E8:** saldo cuti HRIS tidak boleh beda dengan mobile ESS. Saldo diambil dari ESS (`ess_transaction.trn_plafon_cuti`).
- **G2 / C6:** menu Shift, Activity dan Attendance Correction Setting dibuka di HRIS.
- **G4 / E35:** awalnya status "Belum masuk" sebelum shift selesai; **dibatalkan pengguna 11-12-2026**: "belum masuk buat saja jadi mangkir, info belum masuk tidak perlu ditampilkan". Perilaku kembali seperti semula.
- **G5 / E18 + B50:** Home To-do menghitung antrean Medical, A&T dan C&B Approval.
- **G6:** catatan production.
- **Adjust Leave Entitlement:** menambah atau mengurangi jatah cuti karyawan, **tanpa validasi saldo** (koreksi pengguna: "bukan hanya saldo cuti 0, jadi jangan ada validasi saldo cuti"). Disimpan di **kolom baru ESS** (pilihan pengguna "(a) Kolom baru").

## Ringkasan

| # | Area | Perubahan | Hasil |
|---|------|-----------|-------|
| T1 | Saldo cuti (C5/E8) | `leave/balances` HRIS membaca saldo dari ESS (sama dengan app mobile). | OK |
| T2 | Annual Leave Posting (C5) | `leave/generate` = Generate Leave Balance app lama: menulis periode cuti ESS dari Leave Regulation, untuk semua karyawan aktif atau satu karyawan. | OK |
| T3 | Leave Regulation (baru) | Menu `/leave_regulation`: jatah per perusahaan, grup level dan masa kerja (`trn_batas_plafon_cuti`). | OK |
| T4 | Shift / Activity / Attendance Correction (C6) | Menu ESS lama dibuka lewat proxy `hris-api/time-ess/{path}` (pola BT/Medical). | OK |
| T5 | Mass Leave (Cuti Bersama) | Memakai Mass Leave ESS (api-hris 908d53e4). Endpoint HRIS `mass-leaves` lama → 410. | OK |
| T6 | Schedule Leave & Absence | Cuti tahunan hanya lewat New Leave / Absence (pengajuan ESS); input transaksi cuti tahunan langsung ditolak. | OK |
| T7 | Adjust Leave Entitlement | Post menambah/mengurangi jatah tahun itu di ESS (`trn_plafon_cuti.penyesuaian`), Unpost mengembalikan, tanpa cek saldo. | OK |
| T8 | Form Adjust | Info saldo ESS (jatah · terpakai · saldo) tampil di bawah Leave Year; tahun tanpa jatah diberi tahu. | OK |
| T9 | MSS hari ini (E35) | Sempat dibuat status "Belum masuk", lalu **dibatalkan** atas permintaan pengguna: yang belum check-in tetap dihitung Mangkir. | Tidak diubah |
| T10 | Home To-do (E18/B50) | Antrean Medical, Accommodation & Transport dan C&B Approval dihitung sesuai hak User Group; label jamak "(s)" benar. | OK |

## Sebelum → Sesudah

**T1 Saldo cuti**
- Sebelum: HRIS menghitung saldo dari `hris.leave_entries`, sedangkan mobile memakai `trn_plafon_cuti`. Contoh: TEGUH −5 di HRIS, "10 of 12" di mobile.
- Sesudah: HRIS meminta ESS (`POST hris/leave_balances`, kode yang sama dengan app). Angka HRIS (PDC, Adjust, Severance) = angka mobile.

**T2 Annual Leave Posting**
- Sebelum: menulis `leave_entries` HRIS, sehingga mobile tidak ikut berubah.
- Sesudah: menjalankan `proses_generate_cuti` ESS (kode yang sama dengan job tahunan `cuti:generate`) untuk semua karyawan atau satu karyawan.
  - Tahun yang belum mulai ditolak.
  - Satu tahun tidak pernah dapat periode dua kali.
  - Karyawan yang belum ada di ESS ditolak.

**T3/T4/T5 Menu ESS**
- Sebelum: menu ESS lama disembunyikan (`56` `OFF`), sehingga master yang dipakai mobile tidak bisa dikelola.
- Sesudah: Shift Setting, Activity, Attendance Correction Setting, Leave Regulation dan Mass Leave tampil di HRIS dengan hak tombol User Group (`TimeEssAccess`).

**T6 Schedule Leave & Absence**
- Sebelum: transaksi cuti tahunan HRIS memotong saldo HRIS.
- Sesudah: ditolak dengan pesan "Annual leave uses the balance in ESS: ask for it with New Leave / Absence."
- Cuti tahunan masuk ke daftar transaksi lewat EssLeavePull setelah disetujui atasan.

**T7 Adjust Leave Entitlement**
- Sebelum: Post menulis `leave_entries` HRIS. Mobile tidak berubah, dan ESS mengabaikan `amount` tersimpan karena jatah dihitung ulang dari regulasi.
- Sesudah: Post memanggil ESS `POST hris/leave_adjust` dan menambah `penyesuaian` di periode terbaru tahun itu. Unpost mengirim nilai kebalikannya.
  - Bila transaksi HRIS gagal setelah ESS berubah, ESS dikembalikan (kompensasi `afterRollBack`).
  - Validasi: hari bulat, −999 sampai 999, bukan 0, dan tahun harus sudah punya Annual Leave Posting.
  - **Tidak ada cek saldo**: boleh menghasilkan saldo minus.
- Transaksi lama bergaya `leave_entries` (#942) tetap bisa di-Unpost dengan cara lama (`undo.entry`).

**T8 Form Adjust**
- Sebelum: HR tidak melihat saldo sebelum menyesuaikan.
- Sesudah: "In ESS for 2026: entitlement 14 · taken 2 · balance 12 day(s)." Untuk tahun tanpa jatah: "No leave entitlement for 2025 in ESS yet: run Annual Leave Posting first."
- Subjudul halaman: "Add or reduce the annual leave entitlement of a year in ESS (whole days). Posting changes the balance at once, in HRIS and in the mobile app; Unpost takes it back. The year needs its Annual Leave Posting first."
- Banner peringatan lama dihapus.

**T9 MSS**
- Sebelum: jam 02.28 tercatat 108/108 "Absent".
- Sesudah: **tetap seperti sebelum** (keputusan pengguna 11-12-2026). Status "Belum masuk" sempat ditambahkan lalu dihapus lagi dari api-ess dan mobile; kartu Kehadiran tim menampilkan Hadir, Cuti, Perjalanan, Terlambat, Mangkir, Hari libur. Insight mingguan juga ikut menghitung hari ini sebagai mangkir.

**T10 Home To-do**
- Sebelum: user OM / VP HR tidak melihat antreannya.
- Sesudah: `114-hris-home-queues.js` menambah antrean sesuai menu User Group (om.uji hanya melihat Medical dan A&T). Screenshot: `docs/img/todo-home-11-12-2026.jpg`, `todo-home-om-11-12-2026.jpg`.

## Matriks test

| # | Skenario | Hasil |
|---|----------|-------|
| 1 | `leave/balances?year=2026&employee_no=…` = angka mobile (TEGUH 10 → 12 setelah +2) | OK |
| 2 | Adjust TEGUH +2 tahun 2026 (#945) → Approve → Post: ESS `penyesuaian` 2, entitled 14, saldo 12 | OK |
| 3 | Adjust FITRI −3 (#946) → Post: saldo 18 → 15; mobile iPhone 17 "15 dari 15 hari tersedia" setelah pull-to-refresh | OK (`docs/img/adjust-leave-mobile-fitri-11-12-2026.png`) |
| 4 | Unpost #946 → saldo FITRI kembali 18; ESS hanya tersisa +2 TEGUH | OK |
| 5 | Adjust 1,5 hari / 0 hari ditolak; tahun 2025 (tanpa posting) ditolak "run Annual Leave Posting" | OK (ModuleTest + API ESS) |
| 6 | ESS menolak saat Post → 422 `ESS_LEAVE`, transaksi tetap Approved, audit utuh | OK (ModuleTest, `Http::fake`) |
| 7 | Tidak ada cek saldo: pengurangan melebihi saldo diterima | OK |
| 8 | Form Adjust: info saldo TEGUH 2026 dan pesan tahun 2025 | OK (`docs/img/adjust-leave-form-11-12-2026.jpg`) |
| 9 | Menu Shift/Activity/Attendance Correction/Leave Regulation/Mass Leave tampil dan simpan | OK (TimeEssTest + browser) |
| 10 | Transaksi cuti tahunan HRIS langsung ditolak; `mass-leaves` HRIS 410 | OK (MassLeaveTest, LeaveRequestTest) |
| 11 | MSS pagi hari: tidak ada "Belum masuk", 108 Mangkir | OK (`docs/img/mss-mangkir-11-12-2026.png`) |
| 12 | Home To-do uatadmin dan om.uji | OK |

Test backend: `ModuleTest` 4 OK, `TimeEssTest` 1 OK, `LeaveRequestTest` 7 OK, `MassLeaveTest` 2 OK. `TransactionTest` 3 gagal, bukan regresi:
- 2 adalah concurrency MariaDB 1020 (sudah ada sebelumnya).
- 1 adalah `test_every_type…`: tipe baru rekan `/loan_sparepart` belum ada di daftar test.

## Observasi

- Data uji tersisa: #945 TEGUH +2 (Posted), #946 FITRI −3 (Unposted / Approved), #942 TEGUH −15 gaya lama (Posted). Semua dummy.
- `trn_plafon_cuti.created_by` merujuk `mst_biodata`, jadi posting dari user tanpa NIK di ESS ditulis tanpa pembuat (sama dengan job tahunan).

## Skema DB

**BERUBAH (disetujui pengguna 11-12-2026):** `ess_transaction.trn_plafon_cuti` + kolom `penyesuaian INT NOT NULL DEFAULT 0` (setelah `loan_amount`).
- File: `hris-ess-recruitment/api-employee-self-service/database/sql/2026_12_11_trn_plafon_cuti_penyesuaian.sql` (`ADD COLUMN IF NOT EXISTS`, aman dijalankan ulang).
- Production: jalankan sekali sebelum deploy api-ess. Sudah dicatat di `CATATAN-SETTING-PRODUCTION.txt` (Tambahan 11-12-2026 no. 6).
- Nilai awal 0, jadi saldo tidak berubah.

Tidak ada perubahan skema lain.

## Perubahan field & kontrak data (untuk developer / AI)

**HRIS backend**
- `GET hris-api/leave/balances?year=&employee_no=`
  - `employee_no` opsional (baru).
  - Respons per periode cuti ESS: `employee_no, full_name, leave_type_code, period_from, expires_on, entitled, used, pending, taken (= used + pending), borrowed, balance, remainder, expired`.
  - Bisa dibuka dari menu leave, `/severance` dan `/personal_data_center`. ESS gagal → 502 `ESS_LEAVE`.
- `POST hris-api/leave/generate {year, employee_no?}`: menjalankan `ESSTransaksiController::proses_generate_cuti`. Tahun yang belum mulai → 422 `year`; konflik → 409 `LEAVE_GENERATE`.
- `LeaveAdjustModule` (`/leave_adjust`):
  - Field: `tahun`, `adj` (hari bulat −999..999, ≠ 0, pesan "Use whole days, at most 999 (minus takes days away).").
  - Post `undo` = `{ess:{nik,year,days}}`; undo lama `{entry}` tetap didukung.
  - Penolakan ESS → 422 `ESS_LEAVE`.
- `LeaveModule`: cuti tahunan (`jenis` annual) ditolak di `jenis` dengan pesan "Annual leave uses the balance in ESS: ask for it with New Leave / Absence." Cek notice/saldo HRIS dihapus.
- `MassLeaveController` (HRIS `mass-leaves*`): 410 `MASS_LEAVE_ESS`.
- `hris-api/time-ess/{path}` (`TimeEssController`, basis `LegacyModuleController`):
  - Hak dari `TimeEssAccess`: `/ess_shift`, `/ess_shift_detail`, `/ess_activity`, `/ess_attendance_correction_setting`, `/leave_regulation`, `/ess_mass_leave`.
  - `LOOKUP`: `GET perusahaan`, `agama`, `tingkat_jabatan`. `OPEN`: `GET lokasi`.
- `GET hris-api/time-ess-grade-groups` (baru): `[{kode,nama}]` dari `mst_grup_tingkat_jabatan`.
- `config/access_routes.php`:
  - `batas_plafon_cuti` GET/POST/PUT/DELETE → `hris_web.ess.leave_regulation.*` (dulu kunci `generate_cuti`).
  - `ess_mass_leave*` → `hris_web.ess.ess_mass_leave.*`; `GET ess_shift_assignment` → `ess_shift.view`.
- `ESSInputController` (activity/agama): `kode_agama` kosong = semua agama; beberapa agama dipisah `;`.
- Disalin dari api-hris: `MassLeaveController` + model `MstMassLeave*`, `ShiftController` (tanpa data scope).

**api-employee-self-service**
- `POST api/hris/leave_balances {year, nik[]}` (`hrisOnBehalf:service`): baris `LeaveSaldoService::build` + `adjustment` (baru, = `penyesuaian`).
- `POST api/hris/leave_adjust {nik, year, days}` (baru, `hrisOnBehalf:service`):
  - Mengunci periode terbaru tahun itu dan menambah `penyesuaian`.
  - Tanpa periode → 422 "No leave entitlement for {year} yet: run Annual Leave Posting for this employee first."
  - Sukses → baris tahun itu.
- `CutiPlafonService::amounts()`: jatah = hasil regulasi + `penyesuaian` (kedua cabang).
- `team_activity`: tidak berubah (status `NotYet` / `not_yet` sempat ditambah lalu dibatalkan, tidak pernah dirilis).

**Mobile ESS:** tidak ada perubahan untuk MSS hari ini (`TeamState.notYet` dibatalkan).

**Frontend HRIS**
- `113-hris-time-ess.js`: menu Time ESS + Leave Regulation, Annual Leave Posting ESS, Adjust (subjudul, info saldo `#la-bal` di bawah `f_tahun`).
- `98`: Activity (`px:'time'`). `43`/`45`: kolom saldo dibaca dari `leave/balances`.
- `114-hris-home-queues.js`: antrean To-do. `56`: `TIMEON`.

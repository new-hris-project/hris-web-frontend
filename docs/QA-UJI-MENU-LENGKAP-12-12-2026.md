# QA uji semua menu: Leave, Time Management, Medical, Business Trip + mobile ESS (12-12-2026)

Branch `full-api` (HRIS :3390/:3389, api-ess :8211, simulator iPhone 17). Pengujian dilakukan oleh AI dengan akun uji. Admin HRIS = `uatadmin`, OM = `om.uji`. Karyawan uji: TEGUH, FITRI, ARIEF, DINDA, EKO dan RINA (dummy).

Permintaan pengguna (12-12):
1. Business Trip full case.
2. Mobile ESS full case dan full menu, terutama setting Leave. Cuti tahunan memotong saldo walaupun belum di-approve.
3. Semua menu Leave di HRIS, sampai generate saldo cuti.
4. Semua menu Medical dan Business Trip sampai setup (bukan hanya OM), termasuk generate saldo Medical.
5. Semua menu Time Management.

## 1. Ringkasan

| Bagian | Hasil | Perbaikan |
|---|---|---|
| Leave HRIS (semua menu, termasuk generate saldo) | Lulus setelah perbaikan | P1, P2 |
| Mobile ESS: setting Leave + potong saldo saat pending | Lulus setelah perbaikan | P5, P6 |
| Mobile ESS: menu lain (Home, My Task, MSS, Profile, endpoint GET) | Lulus | - |
| Time Management (11 menu) | Lulus setelah perbaikan | P3, P4 |
| Medical (11 menu, generate saldo, setup) | Lulus | - (sudah diperbaiki pagi ini, lihat QA-MEDICAL-FULL-12-12-2026) |
| Business Trip (23 menu + full case DNS/2026/12/00015) | Lulus | - |

**Skema database: TIDAK berubah.** Tidak ada SQL atau migrate.

## 2. Perbaikan (Sebelum → Sesudah)

| # | Tempat | Sebelum | Sesudah |
|---|---|---|---|
| P1 | hris-backend `Hris/TimeController` (Annual Leave Posting → Generate) | Generate saldo cuti gagal: "Something went wrong" (`RuntimeException` karena `BiodataModel` membaca `hr_master_2026`, diblokir `NoLegacyDatabases`) | Memakai `App\Models\Compat\BiodataModel` (data karyawan HRIS). Generate 2026 semua karyawan: 0 baru, 190 sudah ada, 2 tidak diberi. Generate ARIEF setelah saldonya dihapus: 1 baru (16 hari, sesuai Leave Regulation O01 grade D 5 thn+). |
| P2 | hris-backend `Hris/TimeEssController::gradeGroups` (form Leave Regulation) | Dropdown Grade Group kosong, karena `GET time-ess-grade-groups` error (`GroupTingkatJabatanModel` lama) | Memakai `Compat\GroupTingkatJabatanModel`, sehingga muncul grup A–J |
| P3 | hris-backend `HRMasterInputController::update_perusahaan_backdate_absen` / `update_perusahaan_maks_koreksi_absen` (Time Management → Attendance Correction Setting → Edit) | Simpan gagal: "The time data could not be processed" (502). Perusahaan dicari lewat `PerusahaanModel` lama (`hr_master_2026`) | Perusahaan dicari lewat `Compat\PerusahaanModel` (master `/perusahaan` HRIS). Nilai tetap disimpan di `ess_master_api.mst_setting_attendance`. Diuji: B01 10 hari / 3 per bulan tersimpan, lalu dikembalikan ke 14 / tanpa batas. Kode salah ditolak dengan "Perusahaan not found", nilai −1 ditolak. |
| P4 | hris-backend `Hris/LegacyModuleController` + `TimeEssController` | Kunci `hris_web.hr_setup.perusahaan.edit` (tombol Edit Attendance Correction) juga membuka `PUT perusahaan` lewat `time-ess`. Akibatnya user Time bisa mengedit master perusahaan milik Core HR (dan rute itu 502 di full-api). | Konstanta baru `DENY` (rute lama yang tidak pernah dipakai modul walaupun kuncinya cocok). `TimeEssController::DENY = ['PUT perusahaan']`, sehingga dijawab 404. |
| P5 | api-ess `LeaveController::create_leave` (cuti non-plafon dan izin) | Cuti/izin "khusus menikah" (`is_married=1`) ditolak untuk **semua** karyawan, karena dibandingkan dengan kode `SP001` yang tidak ada di master (kode status nikah = `MS001`..`MS004`). Bug ini juga ada di `main`. | Status nikah dicek dari nama master (`status_nikah.nama == "Nikah"`), sama dengan filter `leave_type`. FITRI (Nikah) bisa mengajukan; EKO (Belum Nikah) ditolak. |
| P6 | api-ess `LeaveController::create_leave` | Agama (`mst_activity.kode_agama`) hanya dipakai menyaring daftar `leave_type` di mobile. Server tidak mengecek, sehingga request langsung bisa lolos. | Server ikut mengecek agama (kode dipisah `;`). Pesan baru `leave_not_for_your_religion`. Urutan cek: gender → agama → menikah. |

## 3. Matriks uji

### 3.1 Leave HRIS

| Menu | Uji | Hasil |
|---|---|---|
| Leave Regulation | Tambah O01 (mulai 01-01-2026, berlaku 24 bulan, grade D: 0 thn+ 14 hari, 5 thn+ 16 hari) | OK (setelah P2) |
| Annual Leave Posting (Generate) | Semua karyawan 2026; satu karyawan (ARIEF) | OK (setelah P1) |
| Adjust Leave Entitlement | Post −3 FITRI → saldo 15 di HRIS dan mobile | OK |
| Mass Leave | Cuti bersama 31-12-2026 O01 (GPA = Holiday, lokasi lain = Record only). Cuti tahunan di tanggal itu ditolak (`mass_leave_date`). | OK |
| Schedule Leave & Absence | List; New Leave atas nama karyawan (ARIEF 29-12) dengan aturan yang sama dengan mobile | OK |
| Leave Policy | Tampil | OK (observasi O1) |

### 3.2 Mobile ESS: setting Leave (API ESS + simulator TEGUH)

| Uji | Hasil |
|---|---|
| Daftar jenis cuti difilter per user: gender, agama, status nikah | OK |
| Cuti tahunan **pending memotong saldo**: FITRI 15 → 13; TEGUH 12 → 10 di layar Leave (Total 14 / Used 2 / Pending 2 / Available 10) | OK |
| Cuti khusus (ACT006 dsb.) tidak memotong saldo tahunan | OK |
| `max_day`, wajib lampiran (Sakit), tanggal bentrok, hari libur/non-kerja, pinjam cuti (maks 3), sisa di atas batas pinjam → potong gaji, potong gaji butuh approver | OK |
| Approve/reject atasan, approve final potong gaji (EKO), batal pending, minta batal setelah approve → atasan setujui | OK |
| Izin per jam dan izin dengan lampiran tidak mengubah saldo | OK |
| Cuti khusus menikah/agama | OK setelah P5/P6 |

### 3.3 Mobile ESS: menu lain

| Uji | Hasil |
|---|---|
| Home, My Task (IDP/Talent), MSS (19 anggota, Face Card), Profile (online mode, notifikasi, bahasa) di simulator | OK |
| 76 endpoint GET ESS sebagai TEGUH dan EKO (dengan parameter yang benar) | OK, kecuali O3 |
| Slip gaji `payslip_gaji?month=&year=`, Face Card `part=employees/sizes` | OK |

### 3.4 Time Management HRIS

| Menu | Uji | Hasil |
|---|---|---|
| Work Schedule | TEGUH Desember: shift, cuti, dinas, libur. Change Shift S03 28–29 Des → tersimpan di `ess_transaction_api.trn_shift`, lalu dikembalikan S01 | OK |
| Attendance (upload) | Tanggal depan ditolak, NIK salah ditolak, 2 tap 11-12 → `added 2`, upload ulang → `existing 1`; hari jadi Present 07:58–17:02 | OK |
| Attendance Report | TEGUH 7–31 Des (Absent, Dinas, Hadir, Cuti, Off, Holiday); filter status Cuti = 2 hari | OK |
| Holiday | Tambah 08-01-2027 → setelah `hris:cache-sync` ESS menolak cuti di tanggal itu ("hari libur") → hapus | OK |
| Shift Setting | Validasi kode maks. 3 huruf; Add S09 → Edit (nama + Sabtu kerja) → Delete | OK |
| ESS Activity | Edit ACT006 max_day 2 → 3, langsung terbaca `leave_type` mobile, lalu dikembalikan | OK |
| Attendance Correction Setting | Edit B01 | OK setelah P3 |
| Attendance Payment | Aktifkan I26 (Hadir, Dinas) → hitung → nonaktifkan lagi | OK |
| Daily Wages Calculation / Report | Hitung TEGUH 2026-12: `calculated 1`, 0 baris (TEGUH tidak punya tarif I26 di data dummy); report tampil | OK |

### 3.5 Medical HRIS

| Menu | Hasil |
|---|---|
| Dashboard, Request, Process, Recap, Template, Template Assignment, Medical Type, Medical Plafon, Kelas Kamar, Generate Medical Balance, Generate Medical Log | Semua terbuka dengan data, tanpa error |
| Generate saldo | `saldo_medical` 2026 (192 karyawan); generate 2027 ditolak "Tahun has not started yet!" (sama dengan app lama). Generate, re-generate, template, assignment dan klaim penuh sudah diuji pagi ini (QA-MEDICAL-FULL-12-12-2026). |

### 3.6 Business Trip HRIS

| Uji | Hasil |
|---|---|
| 23 menu (Dashboard, Request, A&T, Purchase Report, Special Access, Golden Ticket, 7 Trip Master, 7 Hotel & Transport Master) | Semua terbuka dengan data, tanpa error |
| Aturan create: trip sebelumnya belum selesai menolak trip baru (TEGUH, ARIEF, FITRI) | OK (sama dengan app lama) |
| Pembatalan trip pending butuh persetujuan atasan (00016 → FITRI, 00017 → EKO) | OK |
| **Full case DNS/2026/12/00015** (DINDA, PAD→MEDAN 12–14 Jan 2027, pesawat + hotel) | |
| a. dibuat di ESS → FITRI approve di MSS | OK |
| b. HRIS A&T: Create rooms → set room type STD → Book flight (GA-186, Traveloka, file) → Book hotel (tiket.com, file) | OK, semua panel kanan |
| c. DINDA accept tiket dan hotel (endpoint mobile `.../confirm`) | OK |
| d. HRIS: Issue ticket (no. tiket, Rp 1.850.000, CC CLP, Economy) → Issue booking hotel (HTL-778899, Rp 1.400.000) | OK; GL hotel otomatis `9/O01-OM/XII/2026` |
| e. Realisasi tiket dan hotel (laundry 2 malam = Personal Charge) | OK |
| f. Purchase Report: tiket (9 baris, Rp 11.900.000) dan hotel berisi DINDA | OK |
| g. Sisi pemohon (ESS detail): transport/hotel Issued + tanggal realisasi | OK |

## 4. Observasi (tidak diubah)

| # | Hal | Catatan |
|---|---|---|
| O1 | Kartu Leave Policy: "Used by: Annual Leave Posting" 12 hari | Posting memakai Leave Regulation. Halaman Leave Policy (`15-policy.js`) milik rekan, jadi dilaporkan saja. |
| O2 | Dialog Generate di Mass Leave: radio "Record only" tidak sejajar dengan labelnya | Kosmetik |
| O3 | `GET dashboard_personal` (KPI dari DB `bsc`) 500, karena `DB_BSC` kosong | Tidak dipanggil app mobile mana pun; dibiarkan |
| O4 | Approver cuti potong gaji (`mst_approval_cuti_potong_gaji`) tidak punya layar, di app lama maupun baru | Lokal diisi 1 baris dummy O01 → EKO |
| O5 | Data setting: Cuti Haji hanya untuk AG004 (Hindu), ACT012 hanya AG001 | Data master, bukan kode; perlu dicek HR |
| O6 | Pengajuan campuran (pinjam + potong gaji) tampil sebagai `ACT015` di inbox | Sama dengan app lama |
| O7 | Hari libur baru dari HRIS sampai ke ESS lewat salinan (`hris:cache-sync` tiap 10 menit, desain full-api) | Production: scheduler api-ess harus jalan |
| O8 | Test HRIS jalan di `APP_ENV=hristest`, tempat `NoLegacyDatabases` tidak aktif | Test tidak bisa menangkap pembacaan DB lama. P1/P3 dibuktikan live di :3389. |

## 5. Perubahan field & kontrak data (untuk developer / AI)

- **api-ess `POST create_leave`** (cuti non-plafon dan izin):
  - Cek baru: agama. Bila `mst_activity.kode_agama` terisi (kode dipisah `;`) dan agama karyawan tidak termasuk, dijawab `success:false` dengan pesan kunci `domain.leave_not_for_your_religion` (`:arg1` = nama aktivitas). Bunyi id: ":arg1 tidak tersedia untuk agama Anda"; en: ":arg1 is not available for your religion".
  - Cek menikah sekarang memakai nama master status nikah ("Nikah"), bukan kode `SP001`.
  - Urutan pesan: gender → agama → menikah.
  - Field request/respons tidak berubah.
- **hris-backend proxy `hris-api/time-ess/*`**: `PUT perusahaan` sekarang 404 (sebelumnya diteruskan karena kuncinya sama dengan Attendance Correction). `PUT perusahaan_backdate_absen` / `perusahaan_maks_koreksi_absen` jawabannya tetap sama.
- **`LegacyModuleController::DENY`** (baru, `protected const`): daftar `"METHOD uri"` rute lama yang ditolak (404) oleh proxy modul walaupun kuncinya dimiliki modul.
- `GET hris-api/time-ess-grade-groups`: bentuk jawaban tetap (`[{kode,nama}]`), sekarang berisi data.

## 6. Data uji yang dibuat/diubah (dummy, lokal)

- Leave:
  - Leave Regulation O01; Mass Leave "[UJI] Cuti Bersama Akhir Tahun 2026" (31-12-2026).
  - Adjustment FITRI −3; baris `mst_approval_cuti_potong_gaji` O01 → EKO.
  - Cuti/izin uji FITRI, TEGUH, ARIEF.
  - Saldo ARIEF dibuat ulang (id 193).
- Time:
  - Absensi TEGUH 11-12 (2 tap).
  - Shift, Activity, Attendance Correction, Attendance Payment, Holiday: semua dikembalikan.
- BT:
  - DNS/2026/12/00015 (selesai sampai realisasi).
  - 00016 dan 00017 dibatalkan (terbuat tidak sengaja oleh loop uji).

## 7. Test otomatis

- hris-backend: `TimeEssTest` OK (30 assertion; tambahan: Attendance Correction tanpa DB lama + `PUT perusahaan` 404), `BusinessTripTest` 6 OK, `MedicalEssTest` 2 OK, `DevelopmentTest` 4 OK, `LeaveRequestTest` 7 OK, `MassLeaveTest` 2 OK.
- api-ess: `TranslationCatalogTest` OK. Test yang sudah gagal sebelum perubahan ini, dicek dengan mengembalikan file asli: 7 di `LeaveApprovalServiceTest`, `LeaveGoldenTicketTest`, `LeaveUnpaidGoldenTicketTest`, plus `MedicalGoldenTicketTest`. Bukan regresi.

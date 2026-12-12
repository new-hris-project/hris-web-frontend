# QA Cuti, Pinjam Cuti, Potong Gaji (HRIS + mobile ESS), 12-12-2026

Lingkungan: full-api lokal. HRIS 3390/3389, api-ess 8211, api-users-new 8210, mobile ESS di simulator iPhone 17. Data uji dummy.

## Ringkasan

| # | Hal | Status |
|---|---|---|
| 1 | Alur cuti biasa, pinjam cuti dan potong gaji (mobile + HRIS) | OK setelah perbaikan |
| 2 | Tolak tanpa alasan menghasilkan error 500 | Diperbaiki: alasan wajib |
| 3 | Pesan approve/reject berbahasa campur (label jenis transaksi) | Diperbaiki: label ikut bahasa |
| 4 | Nama aktivitas berspasi di belakang ("Cuti ") | Diperbaiki: di-trim |
| 5 | Adjust Leave Entitlement (+) tidak menata ulang pinjam/potong gaji yang pending | Diperbaiki: rebalance |
| 6 | **Penyetuju final potong gaji** | Diubah (keputusan pengguna): dari hak User Group + data scope, bukan tabel |
| 7 | Penyetuju kedua yang datang setelah keputusan final mendapat pesan "Hanya atasan…" | Diperbaiki: "Cuti sudah diproses" |

Skema DB: **tidak berubah.** Tabel `ess_master_api.mst_approval_cuti_potong_gaji` dibiarkan (tidak dihapus), tetapi tidak dibaca lagi.

## Keputusan pengguna (12-12-2026)

- Cuti dengan hari potong gaji butuh 2 approval: atasan, lalu penyetuju potong gaji.
- Penyetuju potong gaji **tidak harus VP HR**: siapa saja (jabatan apa pun) yang User Group-nya punya tombol **Approve** pada hak **"Unpaid Leave Approval"** (menu Leave Administration › Setup, hanya hak, tidak ada layar dan tidak tampil di sidebar).
- Yang menjadi penyetuju untuk seorang karyawan hanya pemegang hak yang **data scope**-nya (perusahaan, lokasi, level, organisasi) mencakup karyawan itu. Jadi pembagiannya per perusahaan lewat Company Trustee / data scope User Group. **Salah satu cukup.**
- Layar setting tabel `mst_approval_cuti_potong_gaji` **tidak dibuat**; tabelnya dibiarkan dulu.
- Tidak ada penyetuju untuk karyawan = karyawan itu tidak bisa mengambil cuti melebihi saldo + batas pinjam (sama seperti sebelumnya bila baris tabel tidak ada).

## Sebelum → Sesudah

| # | Sebelum | Sesudah |
|---|---|---|
| 2 | `PATCH trn_rejected` tanpa `reason` → 500 | 400 "Alasan wajib diisi!" (`domain.reason_is_required_c745f9`) |
| 3 | "Cuti telah disetujui" memakai label Indonesia tetap walau `Accept-Language: en` | `RequestDecisionService::label()` memakai `domain.trn_label_{cuti,izin,dinas,medical,attendance}` (en/id); dipakai juga di pembatalan cuti, absensi, medical |
| 4 | `activity_name` "Cuti " di daftar cuti | di-trim (`LeaveController::leave_rows`) |
| 5 | Adjust +N hari di HRIS tidak mengubah pembagian pengajuan pending | `hris/leave_adjust` memanggil `LeaveSaldoService::rebalance()` bila hari > 0 (hari pinjam/potong gaji pindah ke plafon) |
| 6 | Penyetuju final = satu NIK per perusahaan (+lokasi) di `mst_approval_cuti_potong_gaji` | Daftar dari HRIS `org/role-holders?key=ess.leave.unpaid_approve&employee_no=<NIK>`: pemegang hak Approve `/unpaid_leave_approval` yang data scope-nya mencakup karyawan; salah satu cukup; semua dapat email/push/kotak masuk |
| 7 | Penyetuju kedua setelah final → "Hanya atasan karyawan yang dapat memutuskan pengajuan ini" | "Cuti sudah diproses" |
| 6 (HRIS/mobile) | Teks alur: "then A for the unpaid days" | "then A or B for the unpaid days" (form New Leave HRIS 111, form + riwayat mobile) |
| 8 (HRIS/mobile) | Teks alur kecil di bawah form hanya menyebut atasan untuk Cuti tahunan; penyetuju potong gaji baru muncul di dialog Submit | Teks di form langsung menyebut "…, then FAJAR … or WINDA … for the unpaid days" begitu tanggal yang dipilih melebihi saldo + batas pinjam (atau jenis Cuti Potong Gaji), dan kembali hanya atasan bila tanggal dikurangi (mobile `LeaveController.hasUnpaidDays`, HRIS 111 `hasUnpaid()`) |

## Matriks test

### Cuti, pinjam, potong gaji (sesi sebelumnya hari ini)

| # | Skenario | Hasil |
|---|---|---|
| V1–V4 | Validasi mobile: rentang tanggal −14/+30 hari, hari libur, tanggal bentrok, saldo | OK |
| L1–L4 | FITRI cuti biasa / pinjam / potong gaji / batal (#210–#213) | OK |
| M1 | Mobile ajukan 5 hari: peringatan "1 hari dipotong gaji", dialog menyebut atasan lalu penyetuju; plafon 1 / pinjam 3 / potong_gaji 1 | OK |
| M2 | Atasan setuju → "Cuti telah disetujui, menunggu persetujuan cuti tidak dibayar"; mobile "Waiting final approval" | OK |
| M3 | Penyetuju final setuju → Approved; kartu mobile Debt / Unpaid, tanpa menu batal | OK |
| M4 | Dashboard cuti mobile (Total, Used, Pending, Available, Debt) | OK |
| M5 | Atasan menolak #214 → saldo ditata ulang | OK |
| M6 | Tolak tanpa alasan (#216) | OK setelah fix #2 |
| H1 | HRIS Schedule Leave & Absence: daftar pengajuan + New Leave | OK |
| H2 | HRIS Annual Leave Posting (per halaman) | OK |
| H3 | HRIS Adjust Leave Entitlement +2 → pengajuan pending ditata ulang | OK setelah fix #5 |

### Penyetuju potong gaji dari User Group (setelah keputusan)

Data uji: grup UJI-VPHR (NADIA 9914084045) Company Trustee = J05, grup UJI-PAYROLL (WINDA 9913253149) = O01, keduanya diberi Approve `/unpaid_leave_approval`.

| # | Skenario | Hasil |
|---|---|---|
| P1 | HRIS `RoleHolders`: TEGUH (J05) → NADIA; FITRI, ARIEF (O01) → WINDA | OK |
| P2 | api-ess `GET approver` TEGUH: `unpaid_leave_approvers` = [NADIA]; ARIEF: [WINDA] | OK |
| P3 | TEGUH 20 hari (#217): plafon 8, pinjam 3, potong gaji 9 | OK |
| P4 | NADIA / WINDA approve sebelum atasan → ditolak "Hanya atasan…" | OK |
| P5 | EKO (atasan) approve → menunggu potong gaji; NADIA approve → final (`approved_final_by` NADIA) | OK |
| P6 | #218: kotak masuk NADIA berisi, WINDA kosong; WINDA approve → "Hanya pemberi persetujuan cuti tidak dibayar yang ditentukan…" | OK |
| P7 | Dua penyetuju (ARIEF diberi hak sementara, scope semua): #219 ada di kotak masuk NADIA dan ARIEF; ARIEF final; NADIA sesudahnya → "Cuti sudah diproses" | OK setelah fix #7 |
| P8 | #220 penyetuju final menolak: tanpa alasan → wajib; dengan alasan → Ditolak, `rejected_by` NADIA | OK |
| P9 | Tidak ada pemegang hak untuk J05 (UJI-VPHR sementara ke J27): RINA ajukan melebihi saldo → "Persetujuan cuti tidak dibayar belum diatur…" (`unpaid_leave_approval_not_set`) | OK |
| P10 | HRIS User Manager › Menus: "Unpaid Leave Approval (right)" bisa dicentang Open + Approve; tidak tampil di sidebar | OK |
| P11 | HRIS `GET leave-request/{nik}` membawa `unpaid_leave_approvers` | OK |
| P12 | Mobile simulator iPhone 17 (build full-api, ARIEF O01; UJI-OM diberi hak sementara → penyetuju FAJAR + WINDA): kartu riwayat #228 setelah FITRI setuju "Waiting FAJAR GUNAWAN DUMMY (…) or WINDA RAMADHAN DUMMY (Driver)"; New leave 1 hari dengan saldo 0 → peringatan "1 day will be deducted from salary" → dialog "Approved by FITRI … or DINDA …, then FAJAR … or WINDA … for the unpaid days." (tidak dikirim) | OK |
| P13 | Form HRIS New Leave (ARIEF, saldo 0, Cuti): 0 hari → hanya FITRI/DINDA; pilih 29 Des → "1 day over the balance" + teks menyebut FAJAR or WINDA. Mobile iPhone 17 (ARIEF): sama, teks di bawah form langsung berubah setelah tanggal dipilih (tidak dikirim) | OK |
| P14 | Approval final di **MSS mobile**: TEGUH (J05) mengajukan Cuti Potong Gaji 22–23 Mar 2027 (#229) → EKO setuju (atasan) → ARIEF (UJI-ORG diberi hak sementara) melihat kartu "Unpaid leave" di MSS › Pending approvals → Approve → `approved_final_by` = ARIEF, kartu hilang dari MSS | OK |
| T1 | Backend `RolesNotStructureTest` (baru: hak + data scope, tanpa karyawan = kosong), `ApiVersionOneTest`, `EssFaceCardTest`, `LeaveRequestTest` | OK |
| T2 | Mobile `flutter analyze` (modul approver/leave) bersih, `approver_test` 8 OK (baru: beberapa penyetuju) | OK |
| T3 | api-ess suite penuh | 730 lolos, 3 skip, 0 gagal |

## Observasi

- Perubahan hak/data scope User Group di HRIS terbaca api-ess paling lama **60 detik** kemudian (cache `access.cache_seconds`, sama dengan hak lain).
- User Administrator (semua menu) **tidak** otomatis menjadi penyetuju; hak harus dicentang eksplisit di grup Ordinary.
- Karyawan tidak pernah menjadi penyetuju untuk dirinya sendiri. Bila salah satu atasan juga pemegang hak, approval atasan langsung final (seperti sebelumnya).
- Mobile: tanggal cuti dibatasi −14 / +30 hari (sama dengan app lama). `create_leave` tanpa `kode_activity` → 500 (mobile selalu mengirim). HRIS `leave-request?search=` tidak memfilter. Kolom "In HRIS" kosong sampai cut-off. Header mobile baru berubah setelah tarik-untuk-muat-ulang.
- Data uji yang diubah: UJI-VPHR sekarang Company Trustee J05 (vphr.uji hanya melihat C&B J05), UJI-PAYROLL = O01; login ESS uji NADIA dan WINDA dibuat (`~/Downloads/akun-uji-hris.txt`).

## Perubahan field & kontrak data (untuk developer / AI)

- **HRIS** `RoleHolders::UNPAID_LEAVE = ['/unpaid_leave_approval', ['Approve']]`, kunci `ess.leave.unpaid_approve` (`APPROVER_ROLES`). `niks($menu, $buttons, $for)` dan `forEmailKey($key, $for)` menerima NIK karyawan: hanya user yang data scope-nya mencakup karyawan (`EmployeeScope::employees($user)`).
- `GET hris-api/v1/org/role-holders?key=ess.leave.unpaid_approve&employee_no=<NIK>` dan `GET hris-ess/role-holders?...&employee_no=` → `data.employee_no` / `data.niks`. Kunci penyetuju tanpa `employee_no` → `[]`. Kunci email lama tidak berubah.
- **Frontend** `113`: route hak `/unpaid_leave_approval` (`sbHide`, di grup `lv-s`), halaman info bila dibuka langsung. `111`: `unpaidAppr()` mengembalikan daftar.
- **api-ess**:
  - `LeaveSaldoService::potongGajiApprovers(nik): list<string>` (baru), `isPotongGajiApprover(nik, who)` (baru); `potongGajiApprover(nik)` = yang pertama. Tidak membaca `mst_approval_cuti_potong_gaji` lagi.
  - `AccessKeyService::holders($key, $for = null)` (cache per karyawan).
  - `RequestDecisionService::cuti_plan()` → `final_approvers` (baru) di samping `final_approver`.
  - `TransactionNotificationService::approvedBySuperior(..., array $final_niks)` (sebelumnya string).
  - `ApprovalEmailService` mengirim email tahap final ke **semua** penyetuju; `PendingApprovalService` satu baris pengingat per penyetuju.
  - `GET approver`: field baru `unpaid_leave_approvers` (array `{nik,nama,jabatan}`); `unpaid_leave_approver` tetap (yang pertama, untuk mobile versi lama).
  - `PATCH trn_rejected`: `reason` wajib.
  - Pesan keputusan memakai `domain.trn_label_*`.
  - `LeaveController::leave_rows`: `activity_name` di-trim. `hris/leave_adjust`: rebalance bila hari > 0.
- **Mobile**: `ModelApprover.unpaidLeaveApprovers` (baru), `ControllerApprover.unpaidApprovers` / `unpaidApproverLabel` menggantikan `unpaidApprover`.
- **Production**: beri hak "Unpaid Leave Approval" (Open + Approve) ke User Group penyetuju setiap perusahaan, dengan Company Trustee / data scope yang sesuai. Tanpa itu karyawan perusahaan tersebut tidak bisa cuti potong gaji (CATATAN-SETTING-PRODUCTION).

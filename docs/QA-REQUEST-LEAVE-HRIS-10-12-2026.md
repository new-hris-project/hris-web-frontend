# QA Request Leave di Schedule Leave & Absence (10-12-2026)

Permintaan pengguna:
- Pengajuan cuti/izin dari HRIS **bukan menu baru**, melainkan bagian dari Schedule Leave & Absence.
- Validasinya sama dengan mobile ESS.
- Halaman ini menampilkan semua pengajuan karyawan.
- Akses diatur lewat role User Group, jadi bisa diberikan ke siapa saja (bukan khusus admin). Super admin melihat semua.

## Ringkasan

| # | Perubahan | Repo |
|---|---|---|
| L1 | Schedule Leave & Absence punya tab **Leave requests** (default): semua pengajuan cuti/izin ESS karyawan dalam data scope user, dengan filter periode | backend + frontend + api-ess |
| L2 | Tombol **New Leave / Absence**: pilih karyawan (Applicant) dulu, lalu isi form seperti mobile ESS (tipe, saldo, tanggal, jam untuk izin per jam, alasan, lampiran) | backend + frontend + api-ess |
| L3 | Pengajuan disimpan **di ESS atas nama karyawan**, sehingga aturan, saldo, pinjam cuti, dan approval atasan sama persis dengan mobile. Setelah atasan approve, EssLeavePull/EssPermitPull menariknya ke daftar transaksi | backend + api-ess |
| L4 | Batal: pengajuan Pending langsung batal; pengajuan Approved jadi "Ask to cancel" (Cancel Requested, menunggu atasan) | backend + frontend + api-ess |
| L5 | Tab **Leave & absence records** = layar transaksi lama (tidak berubah) | frontend |
| L6 | Tabel muat di layar 1024 px: nama cuti menjadi tautan Detail, tombol Cancel / Ask to cancel ada di bawah status | frontend |

## Sebelum → Sesudah

**L1–L3 Pengajuan dari HRIS**
- Sebelum: HRIS hanya mencatat transaksi cuti/izin yang sudah jadi. Pengajuan yang memakai aturan ESS (saldo, pinjam cuti, approval atasan) hanya bisa dibuat dari mobile.
- Sesudah: HR yang punya role memilih karyawan, lalu HRIS meminta ESS menjalankan kode mobile untuk karyawan itu (`EssOnBehalf` → api-ess `hris/*`). Pesan penolakan ESS (hari libur, saldo, tanggal bentrok, potong gaji belum disetel, dan lain-lain) tampil apa adanya di form.

**L4 Batal**
- Sebelum: tidak ada.
- Sesudah: tombol Cancel (Pending) atau Ask to cancel (Approved) di bawah chip status. Keduanya wajib alasan dan memakai `cancel_leave` ESS.

**L6 Tata letak tabel**
- Sebelum: kolom aksi terpotong di layar 1024 px.
- Sesudah: kolom aksi dihapus. Nama cuti adalah tautan Detail, dan aksi batal ada di bawah status.

## Perubahan field & kontrak data (untuk developer / AI)

**api-employee-self-service (api-ess)**
- Middleware baru `App\Http\Middleware\HrisOnBehalf` (alias `hrisOnBehalf`, `Kernel.php`):
  - header `X-Service-Key` harus sama dengan `HRIS_ESS_SERVICE_KEY` (`services.hris_ess.service_key`). Jika salah atau kosong, jawabannya 404 seperti rute tidak dikenal.
  - mode biasa: `X-Nik` = karyawan (harus ada di `mst_biodata`); atribut request `hris_on_behalf_nik`.
  - mode `hrisOnBehalf:service`: tanpa `X-Nik`, atribut `hris_service_call`.
- Rute baru (prefix `api/hris`):
  - service: `POST hris/leave_list {nik[]?, from, to}` → `data` = baris `get_trn_leave` untuk banyak karyawan. `nik` null = semua; maksimal 20.000 NIK.
  - atas nama karyawan: `GET hris/leave_type`, `GET hris/leave_summary` (baru: blok `leave` dashboard), `GET hris/get_holiday`, `GET hris/approver`, `GET hris/get_trn_leave`, `GET hris/getFile`, `POST hris/create_leave`, `PATCH hris/cancel_leave`.
- `LeaveController`:
  - `get_trn_leave` dan `hris_leave_list` sekarang memakai `leave_rows()` bersama.
  - **Setiap baris kini punya `nik`.** Bentuk lain tidak berubah; mobile tetap jalan.
- `LeaveSaldoService::block($nik, $summary=null)` baru. Blok `leave` di `GET dashboard` sekarang memakai fungsi ini (isinya sama).
- `BaseController::getNik` membaca NIK dari `HrisOnBehalf`. `jsonTrue` tidak mengenkripsi untuk panggilan HRIS.
- `config/audit.php` `system_headers` + `X-Service-Key`: panggilan HRIS tercatat sebagai panggilan sistem. HRIS menulis user-nya sendiri di audit HRIS.

**hris-backend**
- `App\Services\Hris\EssOnBehalf` baru. Ia memanggil `HRIS_ESS_API_URL` (`config/hris_bridge.php` `ess_api_url`, mis. `http://127.0.0.1:8201/api`) dengan `X-Service-Key` = `hris_bridge.service_key` (secret yang sama dengan `hris-ess/role-holders`).
- `App\Http\Controllers\Hris\LeaveRequestController` baru (`routes/hris.php`):
  - `GET leave-request?from&to` → `{rows, can:{add,cancel}}`. Setiap baris + nama/department HRIS + `hris` (nomor transaksi Schedule Leave & Absence setelah ditarik). Periode maksimal 1 tahun.
  - `GET leave-request/employees?search` → karyawan Active dalam data scope `[{nik,nama,jabatan,department}]`.
  - `GET leave-request/{nik}` → `types`, `summary`, `holidays`, `approver`, `requests`, `errors`. Bagian yang ditolak ESS bernilai null dan pesannya masuk ke `errors`.
  - `POST leave-request/{nik} {kode_activity, date[], start_time?, end_time?, reason, image[] base64}` → `create_leave` ESS.
  - `POST leave-request/{nik}/cancel {id, kode_activity, type: cuti|izin, reason}` → `cancel_leave` ESS.
  - `GET leave-request/{nik}/file?path` → unduh lampiran.
  - Penolakan ESS dijawab 422 dengan pesan (dan kode, mis. `unpaid_leave_approval_not_set`).
- Hak (User Group, menu `/leave_schedule`): menu = lihat, **Add** = kirim pengajuan, **Edit** = batal. Hanya karyawan Active dalam data scope user; super admin semua.
- Env baru: `HRIS_ESS_API_URL`. `HRIS_ESS_SERVICE_KEY` harus **sama** di HRIS dan api-ess (production juga).

**hris-web-frontend**
- `prototype/server/111-hris-leave-request.js` baru (masuk daftar `scripts/build-hris-server.mjs`). Ia membungkus `/leave_schedule` dengan tab Leave requests / Leave & absence records.
- `78-hris-rec-kit.js` `recAsk({…, cancel})`: label tombol batal bisa diganti (bawaan "Cancel").
- `src/09-pm.js` pmf: `M.no` = label tombol batal modal (bawaan "Cancel").

## Matriks test

Login uatadmin, karyawan TEGUH 9959542361, atasan EKO 9969863458.

| # | Uji | Hasil |
|---|---|---|
| Q1 | Tab Leave requests tampil default; tab Leave & absence records = layar lama | OK |
| Q2 | New Leave / Absence: pilih Applicant, saldo + tipe sama dengan mobile | OK |
| Q3 | Validasi form (tipe, tanggal, alasan wajib) | OK |
| Q4 | Pinjam cuti (saldo kurang) mengikuti aturan ESS | OK |
| Q5 | Potong gaji tidak tersedia bila approval belum disetel (pesan ESS) | OK |
| Q6 | Sakit + lampiran, lampiran bisa diunduh (#32, Pending) | OK |
| Q7 | Izin per jam (jam mulai/selesai) | OK |
| Q8 | Tanggal hari libur ditolak ESS | OK |
| Q9 | Batal pengajuan Pending → Canceled | OK |
| Q10 | #60: Approved (EKO via API ESS) → Ask to cancel → Cancel Requested → EKO setujui → Canceled | OK |
| Q11 | Mobile `get_trn_leave` tetap berbentuk sama (+`nik`) | OK |
| Q12 | Tabel muat di 1024 px; Detail lewat tautan nama cuti | OK |
| Q13 | hris-backend `LeaveRequestTest` 7 OK; api-ess `HrisOnBehalfTest` 4 OK, `CheckAccessTest` 12 OK | OK |

## Observasi

- Kolom "In HRIS" (nomor transaksi setelah ditarik EssLeavePull/EssPermitPull) tidak bisa dites di lokal, karena `HRIS_ESS` off.

## Skema DB

Tidak ada perubahan tabel atau skema.

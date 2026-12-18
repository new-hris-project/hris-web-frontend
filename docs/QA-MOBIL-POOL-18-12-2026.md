# QA Mobil Pool (18-12-2026)

Fitur baru: karyawan meminta mobil pool kantor dari mobile ESS (selama perjalanan dinas atau tanpa trip), Office Management (OM) memilih mobil di HRIS atau menolak. Master mobil pool per lokasi.

## Ringkasan

| Bagian | Isi | Hasil |
|---|---|---|
| Master Mobil Pool (HRIS, Business Trip › Accommodation Setup) | kode, tipe kendaraan, plat nomor (unik), lokasi (master HRIS Location), aktif | OK, 4 mobil uji |
| Mobile ESS: menu Mobil Pool (All services) | pengajuan tanpa trip, **tanpa approval**, langsung ke OM | OK |
| Mobile ESS: detail trip › tab Transport | bagian Mobil Pool: daftar pengajuan trip + tombol Request Mobil Pool | OK |
| HRIS: Business Trip › Mobil Pool Request | tab Waiting/Approved/Rejected/Canceled/All, filter lokasi + tanggal + cari, Process (pilih mobil + deskripsi per mobil) atau Reject (wajib alasan) | OK |
| HRIS: detail trip (Accommodation & Transport) | kartu Mobil Pool + tombol buka Mobil Pool Request | OK |
| Notifikasi | email OM (User Group dengan Approve di `/ess_mobil_pool_request`) per pengajuan baru / trip disetujui; push + notifikasi ke pemohon saat disetujui/ditolak | holder OM OK; kirim email/push sungguhan belum dilihat |
| Skema DB | **berubah: 3 tabel baru** | lihat bagian "Perubahan field & kontrak data" |

## Keputusan pengguna (analisa 18-12-2026)

1. Satu trip boleh punya beberapa pengajuan; tanggal harus di dalam tanggal trip.
2. OM baru melihat pengajuan trip sesudah trip disetujui atasan. Trip dibatalkan/ditolak = pengajuannya ikut Canceled (juga yang sudah Approved; mobilnya bebas lagi).
3. OM memilih 1 sampai `jumlah_mobil` mobil, tiap mobil punya deskripsi sendiri (contoh nama + HP driver).
4. Mobil yang sudah diberikan pada jam yang bertabrakan (tanggal + lokasi sama) tidak bisa dipilih, juga ditolak server.
5. Pemohon bisa membatalkan sebelum jam awal, juga sesudah disetujui (OM diberi tahu). Tidak ada edit.
6. OM = User Group dengan menu HRIS baru Mobil Pool Request.
7. Mobil pool terikat lokasi. Saat mengajukan, **hanya lokasi yang punya mobil pool aktif** yang bisa dipilih. Lokasi awal: tanpa trip = lokasi kerja karyawan; trip = kantor di kota tujuan trip bila punya mobil pool, kalau tidak lokasi kerja.
8. Trip tamu/kandidat dari HRIS: belum.
9. Tidak masuk Purchase Report / Dashboard.

## Sebelum → Sesudah

| # | Sebelum | Sesudah |
|---|---|---|
| 1 | Tidak ada cara meminta mobil pool | Menu Mobil Pool di mobile ESS + bagian Mobil Pool di detail trip |
| 2 | OM tidak punya layar mobil pool | HRIS Business Trip › Mobil Pool Request + master Mobil Pool |
| 3 | (temuan saat uji) Pesan sukses pengajuan dari trip yang belum disetujui berbunyi "dikirim ke OM" | "disimpan; OM menerimanya setelah perjalanan dinas disetujui" (`mobil_pool_sent_after_trip`) |
| 4 | (temuan saat uji) Jam awal/akhir berdampingan, label "Select" terpotong di layar sempit | Satu baris per jam |
| 5 | (temuan saat uji) Subjudul form trip selalu "diproses setelah trip disetujui", juga untuk trip yang sudah disetujui | `mobil_pool/form` mengirim `trip.approved`; trip sudah disetujui = "Tanpa approval: langsung diproses OM" |
| 6 | (temuan saat uji) Picker jam akhir mulai dari jam awal | Mulai dari jam awal + 1 jam |
| 7 | (temuan saat uji) User Group UJI-OM tidak punya menu baru, jadi email OM tidak punya penerima | Lokal: UJI-OM diberi Approve di `/ess_mobil_pool_request` + Add/Edit/Delete di `/ess_mobil_pool` (`tools/hris-user.py`). **Production: User Group OM wajib diberi hak yang sama.** |

## Matriks test

| # | Skenario | Cara | Hasil |
|---|---|---|---|
| T1 | Master: tambah 4 mobil (2 Jakarta OF01-01, 2 Medan OF07-01), plat ganda ditolak, hapus mobil yang pernah dipakai ditolak | layar HRIS + API | OK |
| T2 | Menu Mobil Pool kosong (NADIA) | ESS web 8214 | "Belum ada pengajuan" OK |
| T3 | Kirim form kosong | ESS web | semua isian bertanda merah + toast OK |
| T4 | Pilihan lokasi hanya lokasi bermobil | ESS web | hanya Corporate Office (2 cars) dan PO2 Medan Office (2 cars) OK |
| T5 | Pengajuan tanpa trip #6 (Medan 23-12 07:00-10:00) → OM approve MP004 + "Driver Pak Rudi" | ESS web + HRIS | Approved + baris mobil tampil di mobile OK |
| T6 | Batal sesudah disetujui (#6) | ESS web, menu titik tiga | dialog konfirmasi → Canceled OK |
| T7 | Validasi server: jam akhir ≤ jam awal, jam lewat, penumpang/mobil 0, lokasi tanpa mobil, tanggal di luar trip, trip ditutup/batal | API | ditolak dengan pesan OK |
| T8 | Pengajuan trip yang belum disetujui (#7, EKO 00025) | API | `waiting_trip=true`, tidak tampil di HRIS OK |
| T9 | Atasan (FITRI) setujui trip 00025 | API | #7 muncul di Waiting HRIS OK |
| T10 | OM approve #7 dengan 2 mobil (MP004 + MP003), deskripsi berbeda | layar HRIS | Approve mati sampai mobil dipilih; deskripsi mobil 1 tetap saat mobil 2 dicentang; tersimpan 2 mobil OK |
| T11 | OM reject #5 tanpa alasan, lalu dengan alasan | layar HRIS | "Please fill in the reason", lalu Rejected OK |
| T12 | Bentrok jam: mobil yang dipakai #7 (13:00-16:00) boleh dipilih untuk #8 (08:00-11:00); batas 1 mobil = mobil lain non-aktif | layar HRIS | OK; bentrok ditolak server (uji API sebelumnya) |
| T13 | Detail trip HRIS: kartu Mobil Pool + tombol Open Mobil Pool Request | layar HRIS | OK |
| T14 | Detail trip mobile (PUTRA, 00027, tab Transport) | ESS web | bagian MOBIL POOL: #8 Approved, "BK 1122 FR · Toyota Avanza · Driver Pak Joko, 0812 7777 8888", tombol Request Mobil Pool OK |
| T15 | Form dari trip: lokasi awal = kantor kota tujuan, tanggal hanya 21-23 Des | ESS web | PO2 Medan Office; kalender hanya 21, 22, 23 aktif OK |
| T16 | Subjudul form untuk trip sudah disetujui | ESS web | "No approval needed: Office Management processes it" OK |
| T17 | Trip dibatalkan → pengajuan Canceled | tinker dalam transaksi + rollback (data tidak berubah) | #7 `canceled` selama trip batal, `approved` lagi sesudah rollback OK |
| T18 | Penerima email OM | `AccessKeyService::holders` | om.uji (9903103121) OK |
| T19 | `flutter analyze` + `flutter test` | | bersih; 243 lolos (5 skip) |
| T20 | api-ess `CheckAccessTest`, `TranslationCatalogTest` (+ Lang), hris-backend `BusinessTripTest` | phpunit | 14, 65, 8 lolos |

## Observasi

- **Roda jam di ESS versi web** (widget lama `TimePickerSheet`/`EssWheel`, dipakai juga cuti dan izin): bila mode aksesibilitas Flutter web aktif (dipakai alat uji), roda kadang mulai dari 00 dan bukan dari jam awal. Tidak ada di mobile; tidak diubah. Jam di T14 diisi lewat API karena roda sulit dikendalikan otomatis; form sudah diuji di T3-T6.
- Kirim email OM dan push ke pemohon belum dilihat sampai di kotak masuk/HP (penerima sudah benar).
- Mobil yang diberikan pada pengajuan Canceled (termasuk dari trip batal) tidak dihitung bentrok.

## Perubahan field & kontrak data (untuk developer / AI)

### Tabel baru (SQL wajib dijalankan, MariaDB + MySQL 8.4, aman diulang)

| Database | Tabel | File SQL (`hris-ess-recruitment/api-employee-self-service/database/sql/`, salinan di `PERUBAHAN-DATABASE/`) |
|---|---|---|
| `ess_master_api` | `mst_mobil_pool` (`kode` PK varchar(10), `tipe_kendaraan`, `plat_nomor` UNIQUE, `kode_lokasi`, `active`, audit) | `2026_12_18_mobil_pool_master.sql` |
| `ess_transaction_api` | `trn_mobil_pool` (`id`, `id_dinas` NULL FK `trn_dinas_new`, `nik`, `kode_lokasi`, `tanggal`, `jam_mulai`, `jam_selesai`, `tujuan`, `jumlah_penumpang`, `jumlah_mobil`, `status` pending/approved/rejected/canceled, `alasan_tolak`, `diproses_at/by`, `canceled_at/by`, audit) | `2026_12_18_mobil_pool.sql` (sesudah file master) |
| `ess_transaction_api` | `trn_mobil_pool_unit` (`id`, `id_mobil_pool` FK cascade, `kode_mobil`, `deskripsi` varchar(500); UNIQUE `id_mobil_pool`+`kode_mobil`) | sama |

Juga ditambahkan ke `hris-backend/database/full-api/10-ess_master.sql` dan `20-ess_transaction.sql`; `check-structure.php` lokal: OK.

Status `canceled` untuk pengajuan trip yang dibatalkan/ditolak **dihitung saat dibaca** (`STATUS_SQL`, sama di api-ess dan hris-backend), kolom `status` tidak diubah.

### api-ess (mobile, token karyawan; `access_routes` = null, semua karyawan)

| Method + path | Isi |
|---|---|
| `GET mobil_pool/form?id_dinas=` | `locations[]` {`kode_lokasi`, `nama_lokasi`, `kode_kota`, `jumlah_mobil`} hanya lokasi bermobil aktif; `default_lokasi`; `trip` {`id`, `start_date`, `end_date`, `approved`} atau null |
| `GET mobil_pool?id_dinas=` | daftar milik pemohon (tanpa `id_dinas` = semua; dengan = milik trip itu) |
| `GET mobil_pool/detail?id=` | satu pengajuan |
| `POST mobil_pool` | {`id_dinas`?, `kode_lokasi`, `tanggal` Y-m-d, `jam_mulai`/`jam_selesai` H:i, `tujuan` ≤255, `jumlah_penumpang` 1-999, `jumlah_mobil` 1 sampai jumlah mobil aktif di lokasi itu} |
| `PATCH mobil_pool/cancel` | {`id`}: hanya pemohon, status pending/approved, sebelum tanggal + jam awal |

Baris pengajuan: `id`, `id_dinas`, `nik`, `kode_lokasi`, `nama_lokasi`, `tanggal`, `jam_mulai`, `jam_selesai`, `tujuan`, `jumlah_penumpang`, `jumlah_mobil`, `status`, `waiting_trip` (pengajuan trip yang trip-nya belum disetujui), `alasan_tolak`, `diproses_at`, `canceled_at`, `created_at`, `mobil[]` {`kode`, `tipe_kendaraan`, `plat_nomor`, `deskripsi`}.

Lang baru en/id `domain.mobil_pool_*` (18 kunci, termasuk `mobil_pool_sent_after_trip`). `DinasNotificationService::approved()` memanggil `MobilPoolService::trip_approved()` (email OM bila trip punya pengajuan pending).

### hris-backend (lewat `/hris-api/business-trip/{path}`)

| Method + path | Kunci | Menu/tombol User Group |
|---|---|---|
| `GET/POST/PUT/DELETE ess_mobil_pool` | `hris_web.ess.ess_mobil_pool.view/create/edit/delete` | `/ess_mobil_pool` (Accommodation Setup) |
| `GET mobil_pool_request` (`status`, `kode_lokasi`, `id_dinas`, `date_from`, `date_to`, `text`, page) | `hris_web.om.ess_mobil_pool_request.view` | `/ess_mobil_pool_request` |
| `GET mobil_pool_request_cars?id=` | sama | sama |
| `PATCH mobil_pool_request_approve` {`id`, `units`: [{`kode_mobil`, `deskripsi`}]} (1 sampai `jumlah_mobil`) | `hris_web.om.ess_mobil_pool_request.approve` | Approve |
| `PATCH mobil_pool_request_reject` {`id`, `alasan`} | sama | Approve |

`BusinessTripController::LOOKUP` + `GET lokasi` (pilihan lokasi master). `RoleHolders::MOBIL_POOL` + kunci email `hris_web.om.ess_mobil_pool_request.send_email`. `DinasNotificationService::approved()` (sisi HRIS) memanggil `MobilPoolService::trip_approved()`.

### Frontend HRIS

`src/01-nav.js` (menu Mobil Pool Request, master Mobil Pool), `56-hris-new.js` (`BTON`), `98-hris-bt-master.js` (master), `105-hris-bt-create.js` (panel samping), `101-hris-bt-detail.js` (kartu Mobil Pool di detail trip), file baru `233-hris-mobil-pool.js` (masuk daftar `scripts/build-hris-server.mjs`).

### Mobile ESS

Modul baru `lib/redesign/modules/mobil_pool/` (model, service, controller, screen), item All services, bagian di `screen_trip_form.dart` (tab Transport), notifikasi `mobil_pool` (daftar + push), ±38 terjemahan di `id.dart`.

## Hal untuk production

- Jalankan 2 file SQL di atas (urut: master dulu).
- Isi master Mobil Pool per lokasi.
- User Group OM: Approve di menu Mobil Pool Request (juga untuk penerima email), Add/Edit/Delete di master Mobil Pool untuk yang mengelola mobil.

## Uji ulang di layar (18-12-2026 siang, permintaan pengguna)

Diuji di layar: HRIS 3390 (uatadmin = OM) dan ESS web 8214 ukuran HP 412x892 (PUTRA untuk menu Mobil Pool, NADIA untuk pengajuan dari trip). Skema DB tidak berubah.

### Temuan dan perbaikan

| # | Sebelum | Sesudah | File |
|---|---|---|---|
| U1 | Cari "medan" di master Mobil Pool tidak menemukan mobil Medan (lokasi tidak ikut dicari) | Cari juga kode dan nama lokasi | backend `MobilPoolController::master_list` |
| U2 | Angka tab status (Waiting/Approved/…) mengabaikan filter lokasi, tanggal, cari (mis. filter Medan: Approved 5, isi 2) | Angka tab mengikuti filter lain | backend `MobilPoolController::list` |
| U3 | Mobile: pesan "jam mulai sudah lewat" tetap tampil setelah tanggal diganti; begitu juga pesan jumlah mobil setelah lokasi diganti dan jam akhir setelah jam mulai diganti | Pesan yang bergantung pada isian lain dihapus saat isian itu berubah | mobile `screen_mobil_pool.dart` |
| U4 | Kartu: label "Cars requested" turun 2 baris | "Cars: 2 requested" (id "Mobil: 2 diminta"), satu baris | mobile `screen_mobil_pool.dart`, `id.dart` |
| U5 | Disetujui/ditolak OM hanya push ke HP; **tidak masuk daftar Notifikasi** mobile | Masuk daftar Notifikasi + push; ketuk = buka trip (pengajuan dari trip) atau menu Mobil Pool | api-ess `HrisPushController::push` (`inbox`), backend `MobilPoolController::tell` |
| U6 | Dialog Process OM = pop-up tengah | Panel dari kanan (permintaan pengguna). Dialog alasan Reject tetap pop-up tengah (aturan keputusan 12-12) | FE `233`, `105` (`data-side`) |

### Matriks uji ulang

| # | Uji | Hasil |
|---|---|---|
| R1 | Master: simpan kosong, plat ganda (spasi/huruf kecil), kode ganda, lokasi kosong, Kode terkunci saat Edit | ditolak dengan pesan yang benar |
| R2 | Master: mobil baru Inactive (MP005) | tidak muncul di pilihan pengajuan maupun Process |
| R3 | Master: nonaktifkan / hapus mobil yang sudah dipakai | ditolak, disarankan Inactive |
| R4 | Menu Mobil Pool (PUTRA): kirim kosong, lokasi hanya yang punya mobil, tanggal lampau mati, jam lewat, jam akhir ≤ mulai, mobil > jumlah lokasi | semua ditandai / ditolak; server juga menolak |
| R5 | Menu: kirim #9, batal #10 (konfirmasi), tolak #11 oleh OM | status, alasan, mobil tampil di kartu |
| R6 | Trip belum disetujui (NADIA, DNS/2026/12/00045): Transport › Request Mobil Pool | lokasi awal = PO2 Medan Office (kota tujuan), tanggal hanya 20-22 Jan, subjudul "diproses setelah trip disetujui", kartu "Sent to Office Management when the trip is approved" |
| R7 | OM belum melihat #12 sebelum trip disetujui | benar; muncul setelah TEGUH menyetujui trip |
| R8 | Process #12: batas 1 mobil, deskripsi driver, Approve | mobil kedua terkunci; kartu trip menampilkan mobil + driver |
| R9 | Mobil bentrok jam | #2 08-12 mengunci MP001; #4 09-15 tidak bentrok dengan 08-09 |
| R10 | Notifikasi disetujui (#13) dan ditolak (#15, dari menu) | masuk daftar Notifikasi; ketuk membuka trip / menu Mobil Pool |
| R11 | Trip 00045 dibatalkan (NADIA ajukan, TEGUH setujui) | #12, #13, #14 Canceled di HRIS dan mobile; tombol Request Mobil Pool hilang; mobil tidak terkunci lagi |
| R12 | Process dari panel kanan → Reject → Back | kembali ke panel |
| R13 | Test: `BusinessTripTest` 8 OK, api-ess `HrisOnBehalfTest` + `HrisAccessTest` 10 OK, `flutter analyze` bersih, `flutter test` 243 OK | lolos |

Data uji tambahan: trip NADIA DNS/2026/12/00045 (dibatalkan), pengajuan #9–#15. Trip 00046 (WINDA) dan 00047 (DEWI) tidak sengaja terbuat saat menyiapkan data, langsung dibatalkan lewat alur resmi (atasan menyetujui pembatalan; akun ESS uji atasan WINDA = CANDRA SANTOSO UAT 9975226455 dibuat untuk itu).

### Perubahan kontrak (tambahan)

- api-ess `POST hris/push` (server ke server): field opsional `inbox` (bool) dan `by` (NIK pengirim). `inbox: true` = baris di daftar Notifikasi karyawan (`notification`, konteks `data.context` / `data.context_id`) + push, jawaban `{data: {id, recipients, push}}`. Tanpa `inbox` sama seperti sebelumnya (push saja). Tidak ada kolom baru.
- FE `105`: `.md` dengan `data-side="1"` tetap panel kanan walaupun punya tombol Approve/Reject.

### Masih terbuka (pertanyaan untuk pengguna)

- Deskripsi mobil (driver, nomor HP) saat Approve masih opsional. Bila wajib, mohon dikabari.

## Export per status + Mobil Pool keluar dari detail trip (18-12-2026 sore, permintaan pengguna)

| # | Sebelum | Sesudah | File |
|---|---|---|---|
| X1 | Data Mobil Pool Request tidak bisa ditarik | Tombol **Export Excel** (hak tombol Export menu `/ess_mobil_pool_request`): menarik semua pengajuan tab status yang dipilih (Waiting/Approved/Rejected/Canceled/All) dengan filter lokasi, tanggal dan cari yang sama; satu sheet bernama status; tab kosong = peringatan, tanpa file | FE `233` (`ACT.mpx`) |
| X2 | Detail trip di Accommodation & Transport (dan Business Trip Request) menampilkan kartu Mobil Pool | Kartu dihapus: PIC berbeda dan Mobil Pool tanpa biaya. Pengajuan dari trip tetap di Mobil Pool Request (kolom Source = nomor trip, bisa dicari dengan nomor trip) | FE `101`, `233` (`mpTripRows`, `mpTripCard`, `mpgo` dihapus) |

Kolom Excel: No, Request, Requested on, NIK, Requester, Source, Trip, Location, Date, Start, End, Destination, Passengers, Cars requested, Status, Reason rejected, Cars given, Car description (satu baris per mobil), Processed by, Processed on. Nama file `Mobil Pool Request <status>_<tanggal>.xlsx`.

Uji (om.uji, di layar): Waiting 0 = peringatan; Approved 6, Rejected 5, Canceled 6, All 17 = sama dengan isi tabel; Approved + lokasi PO2 Medan Office = 2 baris (#7 dua mobil dan dua deskripsi); klik tombol Export di layar mengunduh file. Trip EKO DNS/2026/12/00025 di Accommodation & Transport tidak lagi menampilkan Mobil Pool. Lokal: UJI-OM diberi Export di `/ess_mobil_pool_request` (`tools/hris-user.py`); production: beri hak Export ke User Group OM yang perlu menarik data. Skema DB dan API tidak berubah.

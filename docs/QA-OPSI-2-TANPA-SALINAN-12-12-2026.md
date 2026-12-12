# QA OPSI 2: aplikasi publik tanpa salinan data HRIS (12-12-2026)

Branch `full-api` di ketiga repo (`hris-backend`, `hris-web-frontend`, `hris-ess-recruitment`). `main` tidak disentuh.

**Keputusan pengguna (12-12-2026): opsi 2.** api-ess, portal rekrutmen dan api-users-new tidak lagi menyimpan salinan atau cache data HRIS. Setiap kali butuh data HRIS, aplikasi bertanya langsung ke API HRIS v1. Data yang diubah di HRIS langsung terlihat pada permintaan berikutnya. Keputusan sebelumnya (salinan `ess_hris_cache_api`, dicatat pagi 12-12) diganti oleh keputusan ini.

Dalam dokumen yang sama juga tercatat tiga permintaan pengguna lain dari sesi yang sama: pop-up approve/reject di Business Trip, Annual Leave Posting per halaman, dan screening agar full-api tidak memanggil server `main`.

## 1. Ringkasan

| No | Perubahan | Aplikasi | Hasil uji |
|---|---|---|---|
| 1 | api-ess membaca data HRIS langsung dari API v1 (koneksi `hrisv1`), salinan `ess_hris_cache_api` + `hris:cache-sync` dihapus | api-ess | 684 GET dibanding: 642 sama, 42 beda yang dijelaskan (bagian 4), 0 error; alur tulis OK |
| 2 | Portal rekrutmen: cache karyawan/master/SO/payroll/ESS dihapus | portal | C&B, kandidat, PTK, dashboard, form kandidat web-career OK |
| 3 | api-users-new: cache master 5 menit dihapus | api-users-new | login (benar/salah), `access/me` OK |
| 4 | API v1: filter `superior_1` / `superior_2` di `GET employees`; `POST employees/details` `all=1` | hris-backend | `ApiVersionOneTest` 11 OK, `ApiWebhookTest` 4 OK |
| 5 | Annual Leave Posting per halaman | hris-backend, api-ess, frontend `113` | 7,9 dtk → 1,35 dtk per halaman; gabungan semua halaman = daftar penuh |
| 6 | Dialog approve/reject di Business Trip = pop-up tengah | frontend `105` | dicek di panel HRIS |
| 7 | Screening: full-api tidak memanggil server `main` | `.env` lokal (bukan git) | 1 proses dengan env lama ditemukan dan dijalankan ulang |

**Skema database: TIDAK berubah.** Tidak ada tabel, kolom atau SQL baru. Tabel `hrisv1.*` yang dibaca api-ess hanyalah tabel di memori (SQLite `:memory:`) selama satu permintaan; tidak tersimpan di mana pun. Database `ess_hris_cache_api` sudah tidak dipakai kode dan **sudah dihapus di lokal** (12-12-2026, izin pengguna).

## 2. Sebelum → Sesudah

### 2.1 api-ess (`api-employee-self-service`)

| Hal | Sebelum | Sesudah |
|---|---|---|
| Sumber data HRIS | salinan `ess_hris_cache_api` (diisi `php artisan hris:cache-sync` tiap menit + webhook HRIS) | koneksi `hrisv1` (`app/Hris/HrisLive*.php`): SQLite di memori per permintaan, diisi dari API v1 tepat sebelum query jalan |
| Kode lama | 35 model + ±170 baris SQL join memakai tabel salinan | sama, hanya koneksinya `hrisv1` (model mendapat `protected $connection = 'hrisv1'`, SQL `{$hr_mst}` / `{$hr_trn}` menunjuk `hrisv1.`) |
| Yang dimuat | semua karyawan sudah ada di salinan | hanya NIK yang diminta query, atau bawahan satu atasan (`GET employees?superior_1=`); master, hari libur, pasangan department/lokasi, struktur organisasi: satu kali per permintaan |
| Data berubah di HRIS | terlihat setelah sync berikutnya (≤1 menit karyawan, ≤10 menit master) | terlihat di permintaan berikutnya |
| HRIS tidak bisa dihubungi | jawaban dari salinan (bisa basi) | error (`RuntimeException`), tidak ada jawaban basi |
| `hris:cache-sync`, jadwal di `Kernel`, isi salinan di webhook | ada | dihapus (`HrisWebhookController` tetap menerima webhook, tidak menulis salinan) |
| Validasi `exists` (NIK, tipe karyawan, slot SO) | `ess_hris_cache_api.*` | `hrisv1.*` (mis. `CreateTalentRequestRequest`, `Get*Request`) |
| Notifikasi dengan aturan target | memuat semua karyawan | bila setiap grup target berisi NIK, hanya karyawan itu yang dimuat (`NotificationService`) |
| Tim dengan atasan melingkar | anggota tetap masuk tim | sama (disamakan, sebelumnya sempat 403 di `team_member_*`) |
| Waktu respons layar mobile | 0,1–0,6 dtk | 0,1–0,7 dtk |

### 2.2 Portal rekrutmen (`api-portal-recruitment`)

| File | Sebelum | Sesudah |
|---|---|---|
| `Support/HrisPeople.php` | cache karyawan 1–5 menit | tanya API v1 tiap permintaan (dalam satu permintaan tetap disimpan di memori) |
| `Support/HrisMasters.php`, `HrisOrg.php`, `HrisPayroll.php`, `PayrollRates.php` | cache master/SO/payroll 5 menit | tanpa cache |
| `Support/EssApi.php` | cache jawaban api-ess | tanpa cache |

### 2.3 api-users-new

| File | Sebelum | Sesudah |
|---|---|---|
| `Support/HrisApi.php::master()` | `Cache::remember` 5 menit | tanya API v1 tiap kali |

### 2.4 hris-backend

| Hal | Sebelum | Sesudah |
|---|---|---|
| `GET /hris-api/v1/employees` | filter q, status, kode, `updated_since` | + `superior_1=<no,...>` (manager) dan `superior_2=<no,...>` (manager dari manager), aturan sama dengan `superior_1/2` di baris karyawan; maks 500 nomor |
| `POST /hris-api/v1/employees/details` | hanya baris aktif | `all=1`: baris tidak aktif ikut, dengan field `active` |
| `DinasDashboardController` kartu "Where tickets were bought / hotels were booked" | dikelompokkan per media pemesanan (`kode_dinas_media` penumpang), yang tidak pernah diisi form Issue (HRIS dan app lama) → selalu "Not recorded" | dikelompokkan per **Travel Agent** baris tiket/hotel: nama master (`kode_travel_agent` → Transport Operator), kalau tidak ada pakai nama yang diketik (`travel_agent_text`), kosong = "Not recorded" (keputusan pengguna 12-12) |
| `GET hris-api/leave/balances` | selalu daftar penuh | dengan `page`: `{rows,total,total_page,current_page,per_page}`, `per_page` 1–100, `search` (NIK/nama); tanpa `page` = daftar lama (dipakai PDC dan Adjust Leave Entitlement) |

### 2.5 hris-web-frontend

| File | Sebelum | Sesudah |
|---|---|---|
| `105-hris-bt-create.js` | semua dialog BT panel kanan | dialog keputusan (approve, reject, accept, decline, setujui, tolak; judul atau tombol) = pop-up tengah (`DECIDE`); dialog lain BT tetap panel kanan; Medical tetap panel kanan |
| `99-hris-bt-dash.js` (Business Trip Dashboard) | subjudul kartu "Media at issue · N" | "Travel agent · N" |
| `113-hris-time-ess.js` (Annual Leave Posting) | memuat semua karyawan sekaligus (7,9 dtk) | 10 per halaman, cari NIK/nama, pager, keterangan "N employees with a leave period in YYYY" |

### 2.6 Screening: full-api tidak memanggil server `main`

| Temuan | Perbaikan |
|---|---|
| Proses HRIS API 3389 masih memakai env lama (dibaca saat server pertama jalan): `HRIS_ESS_API_URL` ke api-ess `main` 8201, sehingga `leave_balances` 08:43–15:20 dijawab `main` | server 3389 dijalankan ulang (8 worker `php -S`) |
| portal `.env` `PSIKOTES_URL` ke web psikotes `main` | `http://127.0.0.1:8132` |
| `.env.hrisapi` `HRIS_ORIGIN` | `http://127.0.0.1:3390` |

Semua `.env` full-api sekarang menunjuk port full-api. Mobile (simulator) memanggil 8211; web psikotes full-api memanggil 8213; web-career memanggil 8212/8125. Di kode hanya ada komentar yang menyebut port `main`. Alur tulis OPSI 2 sebelumnya (cuti/izin dari HRIS, approval mobile) sudah lewat 8211, jadi tidak perlu diuji ulang. Port `main` yang tidak boleh dipanggil full-api: 3200–3208, 8100, 8124, 8130, 8131, 8200, 8201.

## 3. Matriks test

| No | Skenario | Aplikasi | Hasil |
|---|---|---|---|
| T1 | 684 GET api-ess (6 akun × semua rute GET mobile), banding sebelum/sesudah | api-ess | 642 sama, 42 beda dijelaskan, 0 error |
| T2 | Cuti TEGUH 29 Des dari mobile → EKO setujui di mobile; hari libur HRIS tampil di kalender; saldo 10/14 | mobile, api-ess | OK, tanpa muatan semua karyawan |
| T3 | Login EKO di simulator, nama/jabatan dari HRIS | mobile, api-users-new | OK |
| T4 | Koreksi absensi TEGUH → EKO approve, notifikasi "Kehadiran Disetujui" | api-ess | OK |
| T5 | Trip DNS/2026/12/00018 (EKO): OM book tiket di HRIS → EKO konfirmasi di mobile (approver FITRI, perusahaan dari HRIS) → OM Submit Issue (TKT-00018-UJI, Rp 1.250.000, file tiket) → mobile tampil Issued | HRIS, mobile | OK |
| T5b | Lanjutan trip 00018: OM (om.uji) Create rooms + Book hotel Swiss-Belinn Medan 12–13 Jan 2027 (GL 10/J05-OM/XII/2026) → EKO Confirm di mobile simulator ("Booking confirmed", 4 dtk) → OM Issue hotel (HTL-00018-UJI, Rp 850.000, Traveloka, CC CLP, file voucher) → kartu trip "Transport issued · Hotel issued" | HRIS, mobile | OK |
| T5c | Realisasi 00018 di tab Realization: tiket (tanggal 12-12-2026, Rp 1.250.000, COA 750.10.10001 terisi otomatis) dan hotel (1 malam, Rp 850.000, laundry Personal Charge) → hilang dari "To realise" | HRIS | OK |
| T5d | Purchase Report: baris tiket TKT-00018-UJI dan hotel HTL-00018-UJI (gol E1, PT. Bina Maritim Sejati, dept SHIPPING FINANCE & ACCOUNTING dari HRIS). Business Trip Dashboard bulan ini: trip, biaya per traveller, top route/hotel, "Issued, not realised yet" ikut berubah | HRIS | OK |
| T5e | Dashboard kartu Travel Agent setelah perubahan: tiket Traveloka 7 (Rp 9,2 jt) + Not recorded 5; hotel Traveloka 8 malam, tiket.com 2, "Agen Uji Medan" (teks ketikan) 2, Not recorded 7; total 12 tiket Rp 14,8 jt / 19 malam Rp 13,87 jt sama dengan sebelum. `BusinessTripTest` 6 OK | HRIS | OK |
| T20 | Email SMTP (satu App Password api-ess disalin ke semua aplikasi, keputusan pengguna): email uji dari api-ess, api-users-new, portal, recruitment-login, psikotes, HRIS ke 2 alamat pengguna (Gmail + kantor) | semua | OK, 12 email terkirim |
| T21 | Approve lewat email: TEGUH ajukan cuti 7 Jan 2027 (trn_cuti 171) → email Approve/Reject ke atasan 1 (EKO, email kantor dummy sementara diarahkan ke alamat pengguna) dan atasan 2 (FITRI); email atasan dibaca langsung dari HRIS (opsi 2) → pengguna klik Setujui → cuti Approved oleh EKO, token Approve + Reject EKO terpakai, token FITRI tidak; link dibuka ulang → "This link has already been used." Email EKO dikembalikan | api-ess, email | OK |
| T22 | Push Android (FCM, kunci server baru project `ess-mobile-laravel`): app ESS full-api di emulator Pixel 9a, login TEGUH, token FCM terdaftar (platform android) → TEGUH ajukan izin 13 Jan 2027 (trn_izin 81) → EKO setujui lewat API → `notification` 142 "Izin Disetujui" `push_status=sent` → notifikasi tampil di bilah notifikasi HP, ketuk = app terbuka. Kirim langsung dari api-ess ke token juga sampai | api-ess, mobile Android | OK |
| T6 | MSS EKO: dashboard, team_activity, team_member_summary/attendance TEGUH, approver, inbox | api-ess | OK |
| T7 | IDP / Talent Development (EKO mentor, TEGUH mentee), Face Card TEGUH dilihat EKO | api-ess | OK |
| T8 | PTK: `vacant_positions` (5 slot) → buat PTK2026120006 (slot 396 Crewing, `CON`) → approver FITRI (slot 500) dihitung dari SO HRIS → FITRI setujui 1/1 → tampil di HRIS Recruitment `waiting_od` | api-ess, portal, HRIS | OK |
| T9 | Validasi PTK `kode_tipe_karyawan` tidak dikenal (`PKWT`) | api-ess | 422 "Pilihan kode tipe karyawan tidak valid." (benar) |
| T10 | HRIS Recruitment lewat portal: candidates, detail, PTK, onboardings, C&B approvals, recruiters, signers, dashboard, vacancy | portal | OK, 0,1–0,7 dtk |
| T11 | C&B Proposal CAND2026120008: list, latest, options, prefill, koreksi, versi 1 | portal | OK |
| T12 | Web-career: beranda, Lowongan, portal kandidat (Sari Uji FullApi), Form lamaran (kota/agama dari master HRIS) | web-career, portal | OK, log portal tanpa error |
| T13 | Login api-users-new password salah (NIK terdaftar dan tidak) | api-users-new | 400, pesan sama untuk keduanya (seperti sebelumnya) |
| T14 | `access/me` TEGUH / EKO | api-users-new | OK (29 kunci) |
| T15 | Web psikotes 8132 + API 8213 | psikotes | hidup; psikotes dan login kandidat tidak berubah di OPSI 2 (tidak membaca data HRIS) |
| T16 | Annual Leave Posting: halaman 2, cari "teguh" (3 hasil), gabungan semua halaman = daftar penuh | HRIS | OK; `ModuleTest` 4 OK |
| T17 | Dialog "Reject Offer" BT pop-up tengah; Book tetap panel kanan | HRIS | OK |
| T18 | Suite api-ess `php artisan test` | api-ess | 125 gagal, 607 lolos; kode sebelum OPSI 2 (HEAD `43e01bc`, database sama) juga 125 gagal dengan **daftar test identik** → 0 regresi |
| T19 | `ApiVersionOneTest` (filter atasan, atasan melingkar, `details?all=1`), `ApiWebhookTest` | hris-backend | 11 OK, 4 OK |

Setiap uji di atas dicek: log api-ess tanpa "every employee" (penanda query yang memuat semua karyawan), log api-ess/portal/HRIS tanpa ERROR baru.

## 4. Observasi

- **42 beda di T1 (disengaja):**
  - `created_at` / `updated_at` di master (kota, hari libur) dan riwayat karyawan: dulu tanggal sync salinan, sekarang tanggal dari HRIS (lebih benar).
  - `basic_info.job_history[].id_detail_perusahaan` (18 respons) dan id di `talent_request/prefill` (12): id internal yang dibentuk dari data HRIS, bukan id salinan. Mobile tidak memakai keduanya; di api-ess hanya dipakai untuk join di dalam permintaan yang sama, tidak disimpan ke tabel.
- **Waktu tulis:** buat PTK 5,1 dtk dan ajukan cuti ±6 dtk. Panggilan ke HRIS hanya ±0,5 dtk; sisanya kirim email SMTP, yang memang sinkron sejak versi lama.
- **Suite api-ess:** angka "52 gagal" di catatan lama berasal dari `main` dengan database lain. Pada database `_api` lokal, kode sebelum dan sesudah OPSI 2 sama-sama 125 gagal (test yang mengisi tabel palsu SQLite atau membaca baris tertentu di database).
- **Mobile:** setelah OM issue tiket, detail trip yang sudah terbuka tidak berubah sampai dibuka ulang (tarik ke bawah tidak memicu muat ulang di tab Transport). Sama dengan versi lama; tidak diubah.
- **PTK `perusahaan` kosong** di daftar HRIS untuk PTK yang belum diproses (juga PTK2026120003/0004 lama). Bukan karena OPSI 2.
- **Cache yang tersisa bukan data HRIS:** hak akses dari api-users-new (`AccessKeyService`, 60 dtk), device pintu, bahasa user, id klien unggah IDP. Tidak termasuk OPSI 2.
- **Dashboard BT "Where tickets/hotels were booked"** (T5d): dulu selalu "Not recorded" karena membaca media pemesanan yang tidak pernah diisi (sama dengan app lama). Diputuskan pengguna 12-12: kartu membaca Travel Agent (bagian 2.4, T5e). Baris yang dibook tanpa travel agent tetap "Not recorded".
- **Link approve di email** mengarah ke `ESS_APPROVAL_LINK_BASE` (lokal `127.0.0.1:8211`, jadi hanya bisa diklik dari Mac ini). Production wajib URL publik api-ess (CATATAN-SETTING-PRODUCTION bagian Email).
- **Push Android di emulator** (T22): izin 80 (16:55) berstatus `sent` di FCM tetapi tidak muncul, karena koneksi Play Services emulator basi setelah dipulihkan dari snapshot 7 Des. Setelah jaringan emulator disambung ulang (mode pesawat on/off), semua push berikutnya sampai. Masalah emulator, bukan kode. `push_status=sent` berarti FCM menerima pesan, bukan bukti sampai ke HP. iOS belum diuji (menunggu `GoogleService-Info.plist` + APNs key).
- **HRIS mati = layar ESS/portal error** (sebelumnya masih menjawab dari salinan). Ini konsekuensi opsi 2 yang sudah disetujui.

## 5. Perubahan field & kontrak data (untuk developer / AI)

| Tempat | Perubahan |
|---|---|
| API v1 `GET employees` | parameter baru `superior_1`, `superior_2` (daftar `employee_no` dipisah koma, maks 500 → 400 `bad_request`). `superior_1` = karyawan yang manager-nya salah satu nomor itu (kecuali dirinya sendiri); `superior_2` = manager dari manager, kecuali dirinya sendiri atau sama dengan manager. Scope dan bentuk respons tetap. |
| API v1 `POST employees/details` | body `all` (boolean). `all=1`: baris tidak aktif ikut, setiap baris mendapat `active` (bool). Tanpa `all`: sama seperti sebelumnya. |
| HRIS `GET hris-api/leave/balances` | `page`, `per_page` (1–100, default FE 10), `search` (maks 100). Dengan `page`: `{rows, total, total_page, current_page, per_page}`, urut `full_name` lalu `nik`. Tanpa `page`: array lama. |
| api-ess `POST hris/leave_balances` | `niks_only` (boolean): `data` = daftar NIK (string) yang punya periode cuti di tahun itu, tanpa saldo. |
| api-ess koneksi `hrisv1` | koneksi baru di `config/database.php` (SQLite memori, driver `HrisLiveConnection`). Kode yang membaca data HRIS memakai `hrisv1.<tabel lama>` atau model dengan `$connection = 'hrisv1'`. Tabel salinan `ess_hris_cache_api` tidak dibaca lagi. |
| api-ess env | `HRIS_CACHE_DATABASE` tidak dipakai lagi (boleh dihapus dari `.env`). Koneksi bawaan (dan `hr_master`/`hr_transaksi` lama di config) kini membuka `DB_ESS_TRANSACTION_DATABASE`, karena hanya menjalankan query dengan nama tabel ESS lengkap. Kunci API v1 api-ess tetap sama. |
| api-ess perintah | `php artisan hris:cache-sync` dihapus; cron scheduler tetap dibutuhkan untuk job lain (door sync, pengingat). |
| Portal / api-users-new | bentuk respons tidak berubah; hanya cache dihapus. |
| BT Dashboard `GET dashboard_dinas` `channels.ticket[]` / `channels.hotel[]` | bentuk sama (`nama`, `count`, `amount`); `nama` kini nama Travel Agent (master Transport Operator, atau teks ketikan), bukan nama media. Kolom `kode_dinas_media` tidak dibaca dashboard lagi. |
| Frontend BT | aturan dialog: `DECIDE = /\b(approve|approval|reject|accept|decline|setujui|tolak)\b/i` pada judul `#mdt` atau tombol `.mf button` → pop-up tengah di menu Business Trip. |

## 6. Production

- Hapus jadwal `hris:cache-sync` dari crontab/scheduler api-ess bila pernah dipasang; cron `schedule:run` tetap.
- Database `ess_hris_cache_api` tidak perlu dibuat di production. Di lokal sudah dihapus.
- API HRIS harus bisa diakses dari server api-ess/portal/api-users-new setiap saat (bukan hanya saat sync).
- Setelah mengubah `.env` aplikasi apa pun: jalankan ulang servernya (`php artisan serve` / `php -S` membaca `.env` sekali saat mulai).

## Lanjutan 12-12-2026 (sore): test api-ess disesuaikan dengan opsi 2

Hanya file test yang berubah; kode aplikasi dan skema DB tidak berubah. Suite api-ess: **125 gagal → 9 gagal** (721 lolos, 3 dilewati).

| No | Penyebab gagal | Perbaikan (test) | Test yang pulih |
|---|---|---|---|
| U1 | Data HRIS (mst_biodata, dll.) dibaca lewat koneksi `hrisv1` (HrisLive, memanggil API HRIS), sehingga data karyawan yang ditulis test di database memori tidak terbaca | `tests/Support/TestHrisLive.php` baru: di test, `hrisv1` membaca database memori test dan API HRIS tidak dipanggil (dipasang di `DinasDatabaseTestCase`) | 79 test di 13 kelas (CityOnly, DinasNotification, DinasReschedule, DinasDomesticArea, DinasBusinessTripFixes, StaffEmailService, dll.) |
| U2 | Test absensi masih membuat tabel gaji lama `trn_gaji_final`; status posting gaji sekarang ditanya ke API HRIS `payroll/periods` | API HRIS dipalsukan (`Http::fake`), periode posted diisi per test | AttendanceCancellationDecision 6, CancelAttendance 8 |
| U3 | Opsi 2 menghapus cache: akses login dan kunci gaji ditanya ke HRIS setiap permintaan, tetapi test masih mengharapkan cache | Harapan test disesuaikan (ditanya setiap kali; HRIS mati = ditolak, bukan "ya" lama) | HrisAccess 2, PayrollPostedLock 1 |
| U4 | Koneksi default dan `ess_transaction` membuka database yang sama dengan PDO persisten, sehingga transaksi kedua bentrok | Satu transaksi saja jika keduanya database yang sama | ApprovalEmail 11, (MedicalGoldenTicket: sebagian) |
| U5 | ApprovalEmail: pemohon acak tanpa atasan; halaman approval memakai bahasa approver token | Pilih pemohon yang punya atasan; approver lain diberi bahasa en | ApprovalEmail 2 |
| U6 | Test lama yang juga gagal di `main`: tabel hotel tidak dibuat (DinasDestinationAdjustment), teks pesan berubah (DinasTransaction), `DinasRuleService::check` sekarang mengembalikan objek penolakan (DomainApiMessages) | Tabel dibuat, teks harapan diperbarui, fixture membaca `getMessage()` | DinasDestinationAdjustment 1, DinasTransaction 1, DomainApiMessages 4 |
| U7 | DinasConfigurationSql membaca `docs/sql/2026-11-04-dinas-*.sql` yang disimpan di api-hris, bukan di repo ini | Dilewati (skip) bila file tidak ada | 2 dilewati |
| U8 | DinasFileAvailability: folder file sekarang dari `FILE_STORAGE_PATH` | Test memakai folder storage aplikasi sebagai root | 1 |

**Lanjutan: 9 test terakhir ditulis ulang (permintaan pengguna) → suite api-ess 730 lolos, 0 gagal, 3 dilewati.**

| No | Test | Sebelum | Sesudah |
|---|---|---|---|
| U9 | `MedicalGoldenTicketTest` (3) | Memakai NIK tetap 9900000006 dan expense EXP001 (hanya ada di database dev rekan); transaksi test bentrok dengan transaksi `create_medical` karena koneksi default dan `ess_transaction` = database yang sama | Karyawan dipilih dari data: punya saldo MT001 yang bisa diklaim + atasan; expense dari template saldonya (atau master). Transaksi test dibuka di koneksi default saja, sehingga transaksi `create_medical` menjadi savepoint. Dilewati (bukan gagal) bila data tidak punya karyawan seperti itu |
| U10 | `DinasBookingRoundTest` (6) | Test mengubah atasan karyawan dengan menyimpan `mst_biodata`, padahal sejak opsi 2 data HRIS hanya-baca di api-ess | `tests/Support/OverlayHrisLive.php` baru: data HRIS tetap dari API HRIS, test hanya menimpa kolom karyawan tertentu di memori permintaan (mis. "A bawahan B"). Tidak ada yang ditulis ke HRIS |
| U11 | `DinasBookingRoundTest` refund trip | Test belum mengirim metode pembayaran, padahal aturan refund sekarang mewajibkannya | Metode pembayaran aktif dari master ikut dikirim |

Data uji tidak tertinggal (trip `BTEST*` dan klaim "ticket test" = 0 baris). Kode aplikasi dan skema DB tidak berubah.

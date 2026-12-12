# QA uji langsung full-api: modul Time & Benefits, Talent, mobile ESS, web-career, psikotes (12-12-2026)

Permintaan pengguna (12-12-2026): setelah antrean full-api selesai, uji langsung dengan menjalankan aplikasinya, sangat teliti, untuk modul tim Evan: HRIS Time & Benefits (Leave Administration, Time Management, Medical, Business Trip) dan Talent (Recruitment, Development), mobile ESS semua menu, web-career penuh, dan psikotes (hanya bisa login; jawaban di-bypass untuk proses rekrutmen). Yang bisa diperbaiki langsung diperbaiki; yang butuh persetujuan dicatat.

Lingkungan: branch `full-api` ketiga repo, semua database `_api`, server lokal HRIS :3390/:3389, api-users-new :8210, api-ess :8211, portal :8212, psikotes API :8213 + web :8132, login kandidat :8125, web-career :3010, mobile ESS di simulator iPhone 17. Patokan banding: `main` (:3200, :8201, :8100, :3000).

## 1. Ringkasan

| Bagian | Hasil | Catatan |
|---|---|---|
| HRIS: 86 layar modul kita (Leave, Time, Medical, BT, Recruitment, Development) | Lolos | semua layar terbuka tanpa respons API gagal |
| Leave Administration | Lolos | pengajuan → approve atasan → minta batal → batal, saldo kembali; Adjust Leave Post/Unpost ke ESS dua arah |
| Time Management | Lolos | Upload Attendance → Attendance Report (shift dari API ESS), Daily Wages Calculation, menu Time ESS, Mass Leave cek/buat/hapus |
| Medical | Lolos | klaim Rawat Jalan keluarga (dari HRIS), approve dengan penyesuaian, reject, revise, rekap per cut-off |
| Business Trip | Lolos setelah 2 perbaikan | wizard create (OM) → approve → book tiket + hotel → konfirmasi mobile → issue → realisasi → Purchase Report + Dashboard (DNS/2026/12/00013) |
| Recruitment | Lolos setelah 1 perbaikan + data master | PTK dari mobile → OD → recruiter → lowongan → lamaran web-career → semua tahap → Pass Onboarding → HRIS New Employee #947 (Open) |
| Development (IDP / Talent Development) | Lolos (baca) | layar HRIS terbuka; data IDP/TD di mobile identik dengan `main` (kecuali URL foto per port). Tulis IDP/TD tidak diulang di sesi ini (sudah diuji 10-12) |
| Mobile ESS | Lolos | 68 endpoint GET × 2 user (EKO atasan, TEGUH karyawan): status HTTP sama dengan `main` di semua endpoint; layar Home, All services, Activity, Attendance Correction, Payslip, MSS, Face Card, Trip, PTK, review CV |
| web-career | Lolos | lamaran, Portal 2 (form lamaran, C&B, offering, MCU + surat, dokumen administrasi 8/8, notifikasi, akun, tes teknis, lupa password, privasi), form/approval interview user |
| Psikotes | Lolos | login web psikotes full-api; jawaban di-bypass ke `psikotes_api` (0 baris ke DB lama) |

Skema database: **tidak berubah**. Tidak ada tabel atau kolom baru.

## 2. Perbaikan (Sebelum → Sesudah)

| # | Bagian | Sebelum | Sesudah |
|---|---|---|---|
| F-1 | BT create trip (`hris-backend` `DinasRuleService::kota()`) | query mentah ke tabel `mst_kota` + join `mst_provinsi` (nama tabel model Compat dipakai di `DB::table`), tabel tidak ada di `hris_api` → "Failed to create business trip" | kota + provinsi dibaca lewat model Compat (`KotaModel`, `ProvinsiModel`, master HRIS); `kode_negara` digabung di PHP. Bentuk baris sama (`k.*` + `kode_negara`) |
| F-2 | BT GL hotel (`DinasBookingService`) | "The company of this dinas has no initials": master perusahaan HRIS belum punya inisial (dulu diisi LegacySync dengan kode perusahaan) | inisial kosong → kode perusahaan dipakai (sama dengan nilai LegacySync dan portal) sampai HRIS punya inisial sendiri |
| F-3 | PTK dari mobile (api-ess `CreateTalentRequestRequest`) | aturan `exists` memakai `resolve('db_hr_master')` = nama database cache, bukan nama koneksi → setiap kirim PTK "Server error" (500) | memakai nama koneksi `hr_master_2026` (di full-api menunjuk ke salinan `ess_hris_cache_api`) |

Data / setting lokal (bukan kode):

| # | Bagian | Sebelum | Sesudah |
|---|---|---|---|
| L-1 | `.env` lokal full-api (HRIS, api-ess, portal, login, psikotes) | beberapa URL masih ke server `main` (portal :8100, web-career :3000, ESS :8201, token :8200) dan storage ke folder `main` → HRIS full-api memanggil portal `main`, file booking OM tidak ditemukan api-ess | semua URL ke server full-api, `HRIS_STORAGE_PATH`/`ESS_STORAGE_PATH` ke storage full-api |
| L-2 | Web psikotes | build lokal menunjuk API psikotes `main` (:8130) | salinan build untuk full-api (API :8213), disajikan di :8132 |
| L-3 | Server HRIS full-api | dijalankan dengan 2 proses PHP → status draft HRIS di Onboarding "status unavailable" (HRIS ↔ portal saling menunggu) | dijalankan ulang dengan 8 proses (sesuai CLAUDE.md) → "Waiting approval in HRIS" |
| L-4 | Master **Bank Account Type** (`/bank_account_type`, milik rekan, commit `27e37a9`) | kosong di `hris_api` → Pass Onboarding ditolak HRIS: "account_type: This code is not found or not active" | diisi lewat layar HRIS: `TAB` (Savings (TAB)), `CASH` (Cash) |
| L-5 | Nomor rekening dummy kandidat | sama dengan New Employee lain → ditolak "This account is already used by another new employee" (validasi benar) | nomor dummy diganti (data uji portal) |

## 3. Matriks uji

### 3.1 HRIS
| Area | Langkah | Hasil |
|---|---|---|
| Semua modul kita | buka 86 layar dari data navigasi | 0 respons API gagal |
| Leave | Request Leave TEGUH 12–13 Jan 2027; tolak hari Minggu + alasan wajib; Pending (saldo tertahan 2); EKO approve (API ESS); HR Ask to cancel → EKO setujui → Canceled, saldo 12 | OK |
| Leave | Adjust Leave #946 FITRI −3: Post (18 → 15), Unpost (15 → 18) | OK |
| Time | Upload tap → Attendance Report Hadir + shift dari API ESS; Daily Wages Calculation EKO (item uji I26, lalu dinonaktifkan); Shift/Activity/Correction Setting; Mass Leave cek → buat → hapus | OK |
| Medical | klaim Rawat Jalan istri EKO; approve dengan penyesuaian 100.000 (plafon 10.000.000 → 9.900.000); reject (alasan wajib); revise; Recap memakai periode cut-off tgl 12 | OK |
| BT | aturan "trip sebelumnya belum selesai" menolak; pemilih karyawan + atasan dari HRIS; DNS/2026/12/00013 RINA: create → approve → book tiket + hotel (F-1, F-2) → RINA konfirmasi di mobile (file booking terbuka) → issue → realisasi → Purchase Report + Dashboard | OK |
| Recruitment | PTK2026120005 (EKO, mobile, F-3) → FITRI approve → OD verify → assign recruiter EKO → posting lowongan | OK |
| Recruitment | lamaran web-career Sari Uji FullApi (CV) → Prescreen → Pick → CAND2026120008 + akun Portal 2 → Screening → Shortlist → EKO approve CV dari MSS mobile (View CV) | OK |
| Recruitment | Interview 14-12 10:00 (FITRI + DINDA), form HR (rata-rata 3,50), form user lewat link web-career (NIK salah ditolak), DINDA approve → Passed | OK |
| Recruitment | Psikotes CFIT + PAPI: login web psikotes, bypass 140 jawaban ke `psikotes_api`, View Result IQ 145 → Passed | OK |
| Recruitment | Offering: form C&B kandidat (PTKP 8 kode, slip wajib), Confirm HR + Payroll, C&B Proposal (I01 6,5 jt, I31 1,2 jt, I25/I27 600 rb; JHT/JP/BPJS Kes/PPh/THR dihitung; membership dari aturan rekan: BPJS TK ESTATE, BPJS Kes BK001) → VP HR (tombol Setujui/Minta revisi muncul untuk versi submitted) → kandidat setuju, join 04-01-2027 → offering letter (tanda tangan) → kandidat unggah surat bertanda tangan → Terima | OK |
| Recruitment | MCU LABKLIN KF ACEH, surat MCU `4/C-Rec/MED/12-26` (penanda tangan dari `recruitment-signers/mcu`), Fit, biaya 350.000 → Passed; kandidat mengunduh surat MCU (PDF) | OK |
| Recruitment | Onboarding: 8 dokumen wajib dari web-career (KK, KTP, NPWP WNI, buku tabungan dengan bank dari master HRIS, dll.) → Confirm dokumen → join/start 12-12-2026 → Submit Cost → Confirmation Data (lolos cek HRIS setelah L-4, L-5) → Pass → **NE #947 Open** | OK |
| Recruitment | NE #947: J05 / OF01-03 / 770301040000000 / C3, gaji TGUJI 4 item, bank MANDIRI TAB, pajak lengkap, BPJS Kes BK001 J05-0001, BPJS TK ESTATE 12345678, keluarga/pendidikan/kartu (2)/kontak darurat/pengalaman terisi; Last SPT kosong (kandidat tidak mengisi) | OK |

### 3.2 Mobile ESS (simulator iPhone 17, build full-api: login :8210, ESS :8211, portal :8212)
| Langkah | Hasil |
|---|---|
| Login RINA, logout, login EKO (password tidak ditampilkan) | OK |
| Home, All services, Activity (PTK Closed setelah onboarding), Attendance Correction (daftar + form), Holidays, Payslip (daftar 12 bulan) | OK |
| Trip: buka file booking OM, Confirm all | OK |
| MSS: tim 32 orang, Face Card daftar + detail (Basic Info/PDR/PA identik dengan `main`), PTK buat + validasi, review CV + View CV + Approve | OK |
| Profile → My Info (Face Card sendiri) | OK |
| 68 endpoint GET × EKO dan TEGUH, banding `main` vs full-api | status HTTP sama di semua endpoint; isi beda hanya data uji / data HRIS yang lebih lengkap (lihat 4) |

### 3.3 web-career dan psikotes
| Halaman | Hasil |
|---|---|
| `/`, `/jobs` (0 lowongan: PTK sudah ditutup setelah onboarding), `/jobs/[slug]`, apply, `/privacy` | OK |
| Portal 2: login + ganti password, `/portal` (semua tahap selesai), form lamaran, C&B, offering, MCU, documents, notifications, account, technical-test, forgot-password | OK |
| `/interview-form/[token]`, `/interview-review/[token]` | OK |
| Web psikotes :8132 login (API :8213) | OK |

## 4. Observasi (bukan regresi kode, tidak diubah)

| # | Observasi | Status |
|---|---|---|
| O-1 | `offboarding/tasks` EKO: `main` 1 tugas PIC clearance WAHYU, full-api 0. Di `main` EKO jadi PIC karena `mst_biodata.nik_superior_02` (DB lama); full-api hanya membaca atasan dari HRIS (`manager_employee_id`), dan atasan WAHYU di HRIS orang lain | sesuai aturan full-api; data atasan = Core HR (rekan) |
| O-2 | Master baru rekan (`27e37a9`) kosong di `hris_api` lokal: Bank Account Type (sekarang diisi), Blood Type, Family Employment Status, Education Result, Language, Language Proficiency Level, Skill Group, Skill Grade. Isi awal ada di frontend (`173-hris-master-choices.js`) tetapi tidak di database | perlu isi awal di production (rekan); tanpa Bank Account Type, Pass Onboarding dan New Employee dengan rekening ditolak |
| O-3 | Cut-off koreksi absensi: `main` 23-11, full-api 01-12 (ikut cut-off payroll rekan per bulan) | disengaja (QA-FULL-API-MODUL-HRIS bagian 13) |
| O-4 | id keluarga (Medical) dan id hari libur dari HRIS berbeda dari `main` | menunggu keputusan id keluarga lama (DISKUSI 31) |
| O-5 | full-api lebih lengkap: jabatan atasan, department/kota/jabatan tim MSS, department PTK magang | dari API HRIS |
| O-6 | MSS "32 team members were absent more than once" padahal hari Sabtu (Day off) | sama dengan `main` (data dummy tanpa absensi) |
| O-7 | web-career: baris "Kualifikasi" tampil di bawah "Yang akan kamu kerjakan"; chip sumber "Career site" walau sumber LinkedIn; C&B Approval "join belum ditentukan" sebelum kandidat setuju | kosmetik, sama dengan `main` |
| O-8 | Kontak darurat hanya ayah/ibu/istri/anak (`HrisTransfer::RELATIONS`) | sama dengan `main` |
| O-9 | Generate Salary by Criteria TGUJI/C3 kosong | data (tidak ada baris kriteria untuk C3) |
| O-10 | Email kandidat/ESS gagal lokal (tanpa SMTP) | `TODO/SETTING-EMAIL.md` |
| O-11 | **F1 belum selesai:** penarik ESS di HRIS (`Bridge/EssLeavePull`, `EssPermitPull`, `EssMedicalPull`, `EssAttendancePull`) masih membaca database ESS langsung lewat `hris_ess.connection`. Keputusan full-api: HRIS mengambil hasil final lewat API ESS | **SELESAI 12-12-2026:** api-ess `hris/pull_final` + `hris/pull_gone`, penarik lewat `EssPullSource` (QA-FULL-API-MODUL-HRIS bagian 14) |
| O-12 | Pratinjau slip di mobile butuh password login | tidak diuji (isi slip sudah dibanding di QA-FULL-API-MODUL-HRIS bagian 11: I60/I62 menunggu rekan) |

## 5. Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada field, endpoint, atau bentuk respons yang berubah.
- `DinasRuleService::kota()` (hris-backend): sumber kota/provinsi = master HRIS lewat `App\Models\Compat\KotaModel` / `ProvinsiModel`; baris hasil tetap berisi semua kolom kota + `kode_negara`.
- `DinasBookingService` (hris-backend): inisial perusahaan untuk nomor GL hotel = inisial master; bila kosong = kode perusahaan.
- api-ess `CreateTalentRequestRequest`: aturan `exists` memakai koneksi `hr_master_2026.<tabel>` (salinan HRIS `ess_hris_cache_api`).
- Production: master `/bank_account_type` wajib berisi `TAB` dan `CASH` (O-2).

## 6. Lanjutan 12-12-2026: aksi Business Trip yang belum teruji

Diuji lewat tampilan HRIS full-api (:3390) di panel browser. Login lewat form dengan akun uji (`om.uji`, lalu `recruiter.uji` = EKO 9969863458). Pengajuan reschedule TEGUH dikirim lewat api-ess full-api (:8211) dengan token TEGUH.

| # | Aksi | Trip | Langkah | Hasil |
|---|---|---|---|---|
| B-1 | Add Guest (OM) | DNS/2026/12/00006 | Trip details › Passengers › Add Guest. Add kosong ditolak (Name, KTP, Phone wajib). Lalu Dewi Tamu Uji, KTP 3578000000000903, Perempuan | OK: "Guest added successfully", tampil sebagai penumpang ke-3 |
| B-2 | Edit guest | 00006 | Isi Passport Number C7654321 | OK: "Passenger updated successfully", kolom Passport terisi |
| B-3 | Remove guest | 00006 | Hapus Dewi, konfirmasi "Issued tickets and bookings stay as history" | OK: "Guest removed successfully", baris dicoret "(removed)", tidak dihapus |
| B-4 | Cancel Route | DNS/2026/12/00007 (multi trip) | Business Trip Request › Transport & Hotel › Route 3 › Cancel Route. Tanpa alasan ditolak ("Alasan is required"), lalu dengan alasan | OK: "Destination canceled". Route 3 dan bus-nya berlabel Canceled dengan alasan. Rute 1–2 menjadi "Waiting for re-approval, booking is paused" (aturan app lama) |
| B-5 | Reschedule Approvals: Approve | DNS/2026/12/00004 hotel | TEGUH ajukan 15–18 → 16–18 Des, EKO buka dialog Reschedule Approvals (tanggal lama → baru + alasan tampil), Approve | OK: "Reschedule decided", `status` = `waiting_om`, `decided_by` = EKO |
| B-6 | Reschedule Approvals: Reject | 00004 transport | TEGUH ajukan jam 09:00 → 13:00 (pengajuan di luar tanggal trip ditolak api-ess `reschedule_dates_invalid`). Reject tanpa alasan ditolak, lalu dengan alasan | OK: `status` = `rejected`, alasan tampil di detail trip pemohon |
| B-7 | Close Trip | – | Tidak ada trip yang sudah mulai dan belum ditutup (00004 mulai 15-12, 00012 mulai 22-12; 00011 sudah Finished sejak `main`) | **belum diuji**, ulangi mulai 15-12 |

International sudah diuji 10-12 (QA-BUSINESS-TRIP bagian "Lanjutan 10-12-2026").

Observasi (tidak diubah):

| # | Observasi | Status |
|---|---|---|
| O-13 | Dialog Reschedule Approvals menulis "requested by 9959542361" (NIK, dari `created_by`), bukan nama | **DIPERBAIKI 12-12** (persetujuan pengguna), lihat B-8 |
| O-14 | Menu profil user tanpa karyawan (om.uji) menulis "· undefined" di bawah nama (`profDD`: `me.posisi` dan `me.nik` tidak ada di `auth/me`) | sama dengan `main`; file `06-app.js`/`39-hris-server.js` milik System (rekan) |
| O-15 | Menu titik tiga rute (Edit/Cancel Route) hanya muncul bila User Group punya tombol Edit di `/ess_dinas_reservation` (kunci `editRoute`) | sesuai desain. Data uji lokal: grup "Office Management (uji)" diberi Edit, grup "Recruiter (uji)" diberi menu `/ess_dinas_reservation` (Edit) untuk Reschedule Approvals |

Kode tidak berubah di bagian ini. Skema DB tidak berubah.

### 6.1 Perbaikan B-8: dialog Reschedule Approvals lebih informatif (persetujuan pengguna 12-12-2026)

| | Sebelum | Sesudah |
|---|---|---|
| Judul kartu | `Trip DNS/2026/12/00004 · Hotel · requested by 9959542361` | `Trip DNS/2026/12/00004 · Hotel` |
| Pemohon | NIK saja | `Requested by TEGUH CONTOH DUMMY (9959542361)` |
| Traveller | tidak ada | `Traveller: <nama> (<NIK / kode kandidat>)`, hanya bila yang berangkat bukan pemohon |
| Trip | tidak ada | `Trip: <tujuan> · <Domestic/International> <round trip/one way> · <tanggal mulai> – <tanggal selesai>` |
| Item | tidak ada | Hotel: nama hotel · kota · jumlah kamar. Transport: jenis · maskapai/operator + nomor penerbangan · lokasi asal → tujuan |
| Perubahan | tanggal lama → baru, alasan | sama, dipisah dalam blok "Change" |

- File: `prototype/server/100-hris-bt-trip.js` (`rsaTrips`, `rsaWho`, `rsaItem`, `rsaCard`).
- Data: dialog memanggil `GET business-trip/trn_dinas_detail?id=` (endpoint yang sudah dipakai panel detail) satu kali per trip. Bila gagal, kartu tetap menampilkan NIK seperti sebelumnya.
- Dites di browser sebagai EKO (recruiter.uji) untuk hotel dan transport trip 00004. Pengajuan yang menunggu atasan sudah habis diputuskan di B-5/B-6, dan item yang sudah ditolak tidak boleh diajukan lagi (aturan api-ess). Karena itu daftar persetujuan diisi di browser dengan isi pengajuan asli id 6 dan 7, tanpa mengubah DB dan tanpa menekan Approve/Reject. Detail trip diambil dari API sungguhan.

Perubahan field & kontrak data: tidak ada. Endpoint, field, dan respons tidak berubah; hanya tampilan yang memakai field `trn_dinas_detail` yang sudah ada (`nama_requester`, `nama_employee`, `purpose`, `nama_trip_type`, `nama_route_type`, `start_date`, `end_date`, `destinations[].hotels[]`/`transports[]`). Skema DB tidak berubah.

### 6.2 Perbaikan B-9: Reschedule Approvals menjadi panel kanan, kartu dirancang ulang (permintaan pengguna 12-12-2026)

Pengguna: tampilan B-8 kurang bagus, dan jangan memakai pop-up dialog, tetapi panel yang muncul dari kanan.

| | Sebelum (B-8) | Sesudah |
|---|---|---|
| Wadah | pop-up dialog di tengah | panel kanan selebar maks. 540px yang meluncur dari kanan (`.ov.bt-sd` + komponen `drw` HRIS). Header: "Business Trip", judul, jumlah yang menunggu. Tutup dengan ×, Close, klik di luar panel, atau Escape. Di layar sempit lebar penuh; animasi mati bila `prefers-reduced-motion` |
| Kepala kartu | baris teks | avatar inisial, nama pemohon (tebal), `NIK … · DNS/…`, chip Hotel (kuning) / Transport (biru) dengan ikon |
| Info | baris "Trip: …", "Hotel: …" | dua kolom berlabel: TRIP (tujuan; jenis · rute · tanggal) dan HOTEL/TRANSPORT (nama hotel atau maskapai + nomor penerbangan; kota/kamar atau bandara asal → tujuan). TRAVELLER hanya bila yang berangkat bukan pemohon |
| Perubahan | `Check-in: 15 Dec → 16 Dec` | tabel Schedule / Current / Requested: nilai yang berubah dicoret di Current dan ditebalkan oranye di Requested, nilai yang sama diberi "no change" |
| Alasan | `Reason: …` | kotak kutipan berlabel REASON |
| Tombol | di samping teks | kaki kartu, kanan: Reject, Approve |
| Reject › Cancel | menutup semua | kembali ke panel |

- File: `prototype/server/100-hris-bt-trip.js` (CSS `.ov.bt-sd`, `.bt-rq`; `rsaCard`, modal `btrsa`; `btReason` meneruskan `back`) dan `prototype/server/84-hris-rec-prof.js` (`ACT.pffx`: Cancel kembali ke `FM.back` bila ada; form lain tanpa `back` tetap menutup).
- Dites di browser sebagai EKO: 2 kartu (hotel + transport, isi pengajuan asli id 6 dan 7 yang hanya dimunculkan di browser seperti B-8), Reject › Cancel kembali ke panel, klik di luar dan Escape menutup panel, panel kosong "No reschedule is waiting for you" dengan data asli.

Perubahan field & kontrak data: tidak ada (endpoint dan respons tetap). Skema DB tidak berubah.

### 6.3 Uji reschedule end-to-end (HRIS OM + mobile, 12-12-2026)

Trip DNS/2026/12/00004 (TEGUH 9959542361, atasan EKO 9969863458, OM `om.uji`). Semua dari tampilan: HRIS di browser, mobile di simulator iPhone 17.

| # | Langkah | Hasil |
|---|---|---|
| R1 | A&T, filter antrean "Reschedule" | trip 00004 muncul dengan kotak "Reschedule requested · To process" |
| R2 | OM Process → Available, biaya kosong | diterima (biaya opsional) → status `booking` |
| R3 | OM Book new schedule (16–18 Des, file voucher baru) | penawaran terkirim; mobile menampilkan "New dates 16–18 Des" dan file |
| R4 | TEGUH menerima penawaran di mobile | status `issuing`; mobile "Accepted. Office Management is issuing the new ticket" |
| R5 | OM Issue replacement (SBM-779901, Rp 1.750.000) | "Hotel booking issued successfully"; request 6 `issued`; mobile setelah tarik-ulang: Rescheduled, 16–18 Des, 2 malam, SBM-779901, Rp 1.750.000 |
| R6 | TEGUH mengajukan reschedule baru (check-out 18 → 17 Des) | pemilih tanggal hanya membuka tanggal dalam trip; request 8 `waiting_superior`, approver EKO; kartu trip "Reschedule with your leader" |
| R7 | EKO menyetujui di MSS mobile | dialog "Approve this reschedule?" dengan hotel dan tanggal; request 8 `waiting_om`; daftar persetujuan EKO kosong lagi |
| R8 | OM Process → Not available, alasan kosong | ditolak: "Reason is required" |
| R9 | OM Process → Not available dengan alasan | "Reschedule processed"; request 8 `unavailable`; hotel tetap Issued 16–18 Des; kotak request hilang |
| R10 | Mobile TEGUH | hotel tetap 16–18 Des, tombol Reschedule tetap ada; notifikasi "Reschedule not available: Hotel penuh …, The booking keeps its dates" |

Arti "Not available": supplier tidak bisa memberikan jadwal baru (penuh, kursi habis, tidak bisa diubah). Permintaan ditutup, booking lama tetap berlaku, pemohon mendapat notifikasi beserta alasan OM.

Temuan (kode dibandingkan dengan app lama api-hris `DinasRescheduleService`: sama persis, jadi **bukan regresi full-api**; tidak diubah, menunggu keputusan pengguna):

| # | Temuan | Dampak |
|---|---|---|
| F-A | `stage_issue` tidak mengosongkan `tanggal_realisasi` saat booking pengganti di-issue | booking pengganti (harga/tanggal baru) langsung terlihat "Realised" memakai tanggal realisasi lama, tidak masuk antrean "To realise" dan Purchase Report tidak mencatat realisasi baru |
| F-B | chip trip di mobile menampilkan "Reschedule Rejected" (dari request transport 7) walau hotel sudah berhasil di-reschedule atau request terakhir "not available" | label menyesatkan |
| F-C | biaya reschedule opsional saat Process; bila 0, dialog biaya tidak muncul | perlu dipastikan ini memang aturan bisnis |
| F-D | kartu persetujuan MSS hanya berjudul "Business Trip" tanpa kata "Reschedule" (dialog konfirmasinya sudah benar) | kosmetik |
| F-E | alasan OM (atasan saat menolak) menimpa kolom `reason` milik pemohon | alasan pemohon tetap ada di `trn_dinas_booking_event` (`reschedule_requested`), jadi tidak hilang |
| F-F | kartu hotel di mobile tidak menampilkan bahwa request terakhir "not available" | info hanya lewat notifikasi |

Perubahan field & kontrak data: tidak ada. Skema DB tidak berubah.

### 6.4 Perbaikan tampilan Accommodation & Transport (keluhan pengguna 12-12-2026)

Gambar sebelum/sesudah: `docs/BT-TAMPILAN-SEBELUM-SESUDAH-12-12-2026.html` (gambar di `docs/img/bt-tampilan-12-12-2026/`).

| Keluhan | Sebelum | Sesudah |
|---|---|---|
| Kotak "Reschedule requested" | kotak kuning penuh, teks `Check-in: 15 Dec → 16 Dec` | kartu putih bergaris kiri biru (permintaan supplier batal: merah); judul + chip status ("To process", "Waiting for requester", …); tabel Current / Requested (nilai lama dicoret, "no change" bila sama); blok REASON; biaya reschedule; catatan "The current booking stays valid …"; tombol Process di kanan bawah |
| Kotak sempit di samping tombol | kotak request ada di baris header bersama tombol Issue/menu, lebar ±270px, tanggal terpotong ke baris baru | kotak request dan catatan pindah ke bawah header, lebar penuh (`.btx-rq`) |
| Kolom kiri kosong saat menggulir | daftar trip ikut tergulir habis, kiri kosong | daftar kiri menempel (`position:sticky`) dengan gulir sendiri; kotak cari tetap di atas (layar ≥1000px) |
| Daftar file booking | label "Booking files" + tautan bergaris bawah berderet | grup berlabel kecil (titik warna; "New schedule offer" oranye, "Earlier offer" abu dan redup) dengan file sebagai chip berbingkai + ikon klip, nama panjang dipotong |

- File: `prototype/server/101-hris-bt-detail.js` (`reqBox`, `requests()`, `rowCard`, render file booking, CSS `.btd-req`, `.btx-rq`, `.btd-file`, `.btd-fg`) dan `prototype/server/100-hris-bt-trip.js` (CSS sticky `.bt-left`).
- Dites di browser sebagai `om.uji` pada trip 00004 (request transport dan hotel, berbagai status) dan ukuran layar sempit (<1100px: kotak tanpa indentasi).

Perubahan field & kontrak data: tidak ada (hanya tampilan). Skema DB tidak berubah.

### 6.5 Perbaikan F-A dan F-B (persetujuan pengguna 12-12-2026: "Ya, perbaiki dulu")

| # | Sebelum | Sesudah |
|---|---|---|
| F-A | Issue replacement (`DinasRescheduleService::stage_issue`) menyalin nilai booking baru ke baris penumpang, tetapi `tanggal_realisasi` lama tetap tersimpan. Booking pengganti langsung terlihat "Realised" dengan tanggal booking lama, tidak masuk antrean "To realise", dan Purchase Report tidak mencatat realisasi baru. Bukti data: hotel passenger 8 SBM-779901 di-issue 12-12 Rp1.750.000 dengan `tanggal_realisasi` 2026-12-10. | Saat booking pengganti di-issue, `tanggal_realisasi` dikosongkan, kecuali nilai issue sendiri mengisinya. Booking pengganti menunggu realisasinya sendiri. Berlaku untuk transport dan hotel. |
| F-B | Badge trip "Reschedule Rejected" (dari request transport yang ditolak atasan) tidak menyebut sisi. Di mobile terlihat seolah hotel juga ditolak, padahal hotel berhasil di-reschedule. Kartu item tidak memberi tahu item mana yang ditolak. | Server mengirim sisi yang ditolak (`reschedule_rejected_sides`) dan per baris `reschedule_rejected {id, reason}`. Mobile menampilkan "Transport Reschedule Rejected" / "Hotel Reschedule Rejected" (teks lama dipakai bila kedua sisi ditolak). Catatan di tab Trip disesuaikan per sisi. Kartu item yang ditolak menampilkan "Reschedule rejected by your leader. This ticket/booking stays valid and cannot be rescheduled again." beserta alasan atasan. Pil header detail tetap satu baris dan mengecil bila tidak muat (sebelumnya overflow 19 px). |

File:
- hris-backend dan api-ess (salinan yang harus sinkron): `app/Services/DinasRescheduleService.php` (`stage_issue`), `app/Services/DinasTripFormatter.php` (`rejected_reschedule_sides()` menggantikan `has_rejected_reschedule()`, field baru di list/detail dan `row_common`), `tests/Feature/DinasRescheduleTest.php` (test baru `test_issued_replacement_waits_for_its_own_realisation`).
- Mobile: `lib/redesign/modules/trip/model/model_dinas.dart`, `screen/screen_trip_form.dart`, `lib/redesign/translations/id.dart` (6 kunci baru).

Uji:

| # | Uji | Hasil |
|---|---|---|
| FX1 | api-ess `DinasRescheduleTest` | 11 OK (41 assertion), termasuk test baru |
| FX2 | hris-backend `DinasRescheduleTest` | test baru error sama dengan test Dinas lain sebelum perubahan (sqlite tanpa tabel `employees` untuk Compat): baseline HEAD 9 test 7 error → 10 test 8 error, tidak ada regresi |
| FX3 | mobile `flutter analyze` / `flutter test` | bersih / 229 OK |
| FX4 | Mobile TEGUH trip 00004 (simulator iPhone 17) | daftar trip "Transport Reschedule Rejected"; header detail satu baris; tab Trip catatan transport; kedua kartu leg transport (satu tiket PP) "Reschedule rejected by your leader … Reason: Uji full-api: jadwal pagi tetap"; tab Hotel tanpa catatan ditolak, tombol Reschedule tetap ada |
| FX5 | Siklus live F-A: TEGUH ajukan reschedule hotel (check-in 16 → 15 Des) dari mobile → request 9 `waiting_superior` (EKO) → EKO setuju (service api-ess yang sama dengan tombol MSS) → `om.uji` HRIS Process Available biaya Rp200.000 → Book new schedule (file voucher) → TEGUH Confirm di mobile ("Bookings to check") → OM Issue replacement SBM-779955 Rp2.400.000 | request 9 `issued`; hotel passenger 8: `nomor_booking` SBM-779955, `harga` 2.400.000, **`tanggal_realisasi` NULL** (sebelumnya 2026-12-10), `issued_at` 2026-12-12 10:17, jadi kembali masuk antrean realisasi |

Perubahan field & kontrak data (untuk developer / AI):
- Respons trip (list dan detail) api-ess dan hris-backend (`DinasTripFormatter`): field baru `reschedule_rejected_sides` (array `transport`/`hotel`, kosong bila tidak ada), di samping `badges`. Badge server tetap teks lama "Reschedule Rejected".
- Baris transport/hotel (`row_common`): field baru `reschedule_rejected` = `{id, reason}` bila relasi `rejected_reschedule` dimuat dan ada, selain itu `null`.
- `DinasTripFormatter::has_rejected_reschedule()` diganti `rejected_reschedule_sides(): array` (method publik di-rename).
- Issue replacement mengosongkan `trn_dinas_{transport,hotel}_passenger.tanggal_realisasi`.
- Mobile: badge `Transport Reschedule Rejected` / `Hotel Reschedule Rejected` (terjemahan id).

Skema DB tidak berubah.

Temuan F-C, F-D, F-E, F-F tetap menunggu keputusan pengguna.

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

## 7. Lanjutan 12-12-2026: folder file lewat .env, dialog Business Trip jadi panel samping, uji batal trip sampai refund

Permintaan pengguna: (1) semua folder file diatur di `.env`, tidak ditulis di kode, agar di production cukup mengganti env; uji pemindahan path dan pastikan semua lampiran bisa dibuka; (2) uji batal trip yang sudah issued sampai refund; (3) dialog Business Trip tidak boleh pop-up di tengah (cara lama), semuanya panel dari samping; (4) sebelum pindah modul, pastikan Business Trip tidak ada masalah.

### 7.1 Perbaikan (Sebelum → Sesudah)

| # | Sebelum | Sesudah |
|---|---|---|
| P-1 | Folder file ditulis di kode: hris-backend dan api-ess menyimpan ke `storage_path()` sendiri; portal dan api-psikotes menebak folder `../api-hris/storage` (atau `HRIS_STORAGE_PATH`) untuk CV, proses kandidat, hasil technical test, foto psikotes. Path absolut mesin lama tersimpan di sebagian baris DB. | Kelas `App\Support\FileStorage` (hris-backend + api-ess, isi sama) dan `config/file_storage.php`: folder sendiri = `FILE_STORAGE_PATH`, folder aplikasi pasangan (hanya dibaca) = `ESS_STORAGE_PATH` (di HRIS) / `HRIS_STORAGE_PATH` (di api-ess). Portal `config/filesystems.php` dan api-psikotes `config/psikotes.php` memakai `FILE_STORAGE_PATH` (+ `HRIS_STORAGE_PATH` hanya untuk tata letak lama). Upload baru disimpan relatif. Path absolut lama dibaca ulang lewat bagian setelah `/storage/` terakhir. Kosong = `storage/` aplikasi (cara lama). Lokal: `full-api/file-storage/{hris-backend,api-ess,portal,psikotes}`, isi lama disalin, folder lama dipindah ke `storage/_sebelum-pindah` (tidak di-commit). |
| P-2 | Dialog Business Trip (Book/Issue/Edit/Cancel/Realise/Refund, master, konfirmasi, pemilih karyawan) muncul di tengah layar. | Saat menu Business Trip terbuka, semua dialog `.ov.c > .md` tampil sebagai panel dari kanan setinggi layar, isi bisa di-scroll, tombol aksi tetap di bawah (`105-hris-bt-create.js`, class `bt-side` di `#ov`). Daftar pemilih (recPick) mengisi tinggi panel. Wizard create trip, Reschedule Approvals dan drawer trip sudah panel samping sebelumnya. |
| P-3 | File bukti pembatalan supplier (refund) yang diunggah OM tidak bisa dibuka lagi di HRIS; `dinas_file` tidak mengenal tipenya. Hanya mobile yang menampilkannya. Aplikasi lama juga tidak menampilkannya. | `DinasOMController::dinas_file` tipe baru `booking_cancellation` (pemilik file `OWNER_CANCELLATION`, path harus tercatat untuk pembatalan itu). Kartu transport/hotel di A&T menampilkan blok "Supplier cancellation": refund (Money/Voucher), metode bayar, waktu selesai, catatan, chip file. |
| P-4 | Daftar Realisasi tidak membedakan tiket/hotel yang dibatalkan (aplikasi lama membaca `item_canceled` tetapi tidak menampilkannya). | Kolom Trip memberi label merah "Canceled" bila `item_canceled` (tooltip: realisasikan baris refund). |
| P-5 | **Regresi full-api:** notifikasi Business Trip dari HRIS gagal semua. Email (`HRISEmailService`, `ApprovalEmailService`) membaca `mst_biodata` dan token email approval di `hr_master_2026`; push membaca token perangkat di `hr_master_2026`. Diblok `NoLegacyDatabases` (log: "Email not sent", "Dinas push notification failed", "Approval email not sent"). | Email: nama + email karyawan dari `hris_api` (`Compat\BiodataModel`). Token email approval di `ess_transaction_api` (koneksi `ess_transaction`), tempat api-ess membaca link `/approval/{token}`. Push: HRIS memanggil api-ess `POST hris/push` (X-Service-Key, `HrisPushController` → `PushNotificationService`), karena perangkat dan Firebase milik sisi ESS. |
| P-6 | `ESS_APPROVAL_LINK_BASE` tidak diisi (juga di `main`), sehingga email approval atasan untuk trip yang dibuat di HRIS tidak pernah terkirim. | Lokal diisi `http://127.0.0.1:8211` (api-ess). Catatan production no. 20. |

### 7.2 Uji

| # | Uji | Hasil |
|---|---|---|
| U1 | Semua file BT lewat HRIS `dinas_file` setelah pindah folder | 59/59 terbuka |
| U2 | File Medical/izin/IDP/TD/pembatalan lewat HRIS `medical-ess/ess_file` (termasuk 9 path absolut lama) | 16/16 |
| U3 | Semua file lewat api-ess `hris/getFile` (jalur mobile) | 75/75 |
| U4 | Upload baru OM (booking, tiket, voucher, bukti pembatalan) | tersimpan relatif di `file-storage/hris-backend` (mis. `issued_dinas_transport_file/DNS/2026/12/00014_1.pdf`, `dinas_cancellation_file/DNS/2026/12/00014_1.pdf`), bukan di `storage/` |
| U5 | Trip uji **DNS/2026/12/00014** (TEGUH, PAD→MEDAN 12–13 Des, GA + Swiss-Belinn): dibuat + disetujui EKO via API ESS → `om.uji` Book flight + Rooms + Book hotel di HRIS → TEGUH Confirm all di mobile → OM Issue ticket (Rp1.250.000) + Issue booking (Rp900.000) → TEGUH Cancel trip di mobile ("Rapat di Medan dibatalkan") → EKO setujui pembatalan → OM Complete Supplier Cancellation tiket (Money, fee Rp150.000, file) dan hotel (Voucher, fee 0, file) | Semua langkah OK; trip "Canceled by Employee"; dua `trn_dinas_booking_cancellation` `completed` |
| U6 | Mobile TEGUH setelah refund | status "Canceled" + alasan; tab Transport: Refund Money, fee Rp150.000, jumlah refund Rp1.100.000, "Refund proof → Open" membuka PDF |
| U7 | HRIS History filter Canceled → 00014 | blok "Supplier cancellation" + 2 chip file; unduh 200 PDF; file milik pembatalan lain ditolak 400 |
| U8 | Realisasi tiket batal 00014 | label "Canceled"; Realise (panel samping) tersimpan `tanggal_realisasi`, `biaya_refund` 150.000; masuk Purchase Report (`refund` 150.000) |
| U9 | Panel samping, `om.uji`: Book flight, Edit Transport, konfirmasi Cancel Transport, Issue Ticket, Issue booking, Complete Supplier Cancellation, Realise | semua panel kanan setinggi layar (lebar 480–760), tombol di bawah |
| U10 | Panel samping, `btadm.uji` (grup baru UJI-BTADM): Add/Edit 14 master BT + Dinas Special Access + Golden Ticket + Select Employee | semua panel kanan; pemilih bertumpuk benar |
| U11 | Panel samping halaman Request: Create (wizard) + pemilih "Who travels", Reschedule Approvals, konfirmasi | panel kanan; daftar pemilih kini mengisi panel |
| U12 | Notifikasi setelah P-5 (tinker, akun dummy) | email `true` (MAIL log); `hris/push` 200 `no_device` (Firebase lokal belum diset); email approval: 2 token baru di `ess_transaction_api.approval_email_token`, link Reject dibuka api-ess 200 |
| U13 | Test | hris-backend `BusinessTripTest` 6 OK (baru: file pembatalan), `DinasEmployeeApprovalEmailTest` 3 OK (disesuaikan); api-ess `HrisOnBehalfTest` + `CheckAccessTest` 16 OK |
| U14 | Log HRIS hari ini, setelah perbaikan | tidak ada error baru dari modul BT/Medical; error `TemplateMedicalModel:277` (00:06) dan `DinasRuleService:808` (02:46) sudah diperbaiki sebelumnya |

### 7.3 Observasi

- Menu profil HRIS menampilkan "· undefined" di bawah nama user tertentu (bagian umum aplikasi, bukan modul BT).
- Mobile daftar trip: susunan badge "Trip Approved / Check your booking / Ongoing" agak padat.
- Tabel penumpang trip batal masih berstatus "Issued" dengan kolom "Refund Rp …" (sama dengan aplikasi lama); kartu baris sudah "Canceled".
- Push sungguhan belum bisa diuji: menunggu Firebase (`TODO/SETTING-FIREBASE.md`).

### 7.4 Perubahan field & kontrak data (untuk developer / AI)

- `.env` baru: hris-backend `FILE_STORAGE_PATH`, `ESS_STORAGE_PATH` (sudah ada, kini lewat `config('file_storage.other_root')`), `ESS_APPROVAL_LINK_BASE` (lokal); api-ess `FILE_STORAGE_PATH`, `HRIS_STORAGE_PATH`; portal dan api-psikotes `FILE_STORAGE_PATH` (+ `HRIS_STORAGE_PATH` cadangan). Config baru `config/file_storage.php` (`root`, `other_root`) di hris-backend + api-ess; portal `filesystems.file_root`; psikotes `psikotes.file_root`.
- Path yang disimpan di DB untuk upload baru = relatif terhadap `FILE_STORAGE_PATH` aplikasi penyimpan.
- hris-backend `GET business-trip/dinas_file`: `type` baru `booking_cancellation` (`id` = `trn_dinas_booking_cancellation.id`, `file_path` opsional harus tercatat di `trn_dinas_file` pemilik `cancellation`).
- api-ess rute baru `POST /api/hris/push` (middleware `hrisOnBehalf:service`): body `{niks[] (≤200), title, body, data{context, context_id}}` → `{success, data: {nik: sent|failed|no_device}}`.
- hris-backend `TrnApprovalEmailTokenModel`: koneksi `ess_transaction`, tabel `approval_email_token` (dulu `hr_master_2026.approval_email_token`). `HRISEmailService` dan `ApprovalEmailService` membaca `App\Models\Compat\BiodataModel`. `DinasNotificationService::push` memanggil `EssOnBehalf::call('POST','push')`.
- Frontend: `101` fungsi `doneCancel` (blok Supplier cancellation dari `completed_booking_cancellation`), `100` kolom Trip realisasi berisi HTML label Canceled, `105` CSS `#ov.bt-side`.
- Skrip uji `recruitment-parity/tools/hris-user.py`: grup `UJI-BTADM` + user `btadm.uji` (login di file akun uji, 0600).

Skema DB tidak berubah.

## 8. Lanjutan 12-12-2026: kriteria Kewarganegaraan Medical, panel samping Medical, F-D/F-E/F-F, cek 3 bug

Keputusan pengguna (12-12-2026):
- Klaim keluarga Medical tergantung setting template.
- Karyawan WNA: "tergantung settingan, kalau belum ada, dibuatkan". Pengguna memilih kriteria baru di Template Medical.
- Penilaian bintang IDP/TD (O1): "tidak usah dulu".
- Usul lain disetujui: F-C tidak diubah; F-D, F-E dan F-F diperbaiki.
- "semua di medical juga jangan ada yang bentuk nya dialog. semua dibuat yang dari kanan itu."
- Tiga bug dari tangkapan layar diminta dicek dan diperbaiki bila belum.

### 8.1 Ringkasan

| # | Hal | Hasil |
|---|---|---|
| M-1 | Kriteria Kewarganegaraan (WNI/WNA) di Template Medical | Selesai, dites langsung |
| M-2 | Semua dialog Medical menjadi panel kanan | Selesai, dites |
| F-D | Judul kartu persetujuan MSS untuk reschedule | Selesai, test unit |
| F-E | Alasan penolakan atasan tidak menimpa alasan pemohon | Selesai, dites HRIS + API |
| F-F | Reschedule "Not available" dari OM tampil di HRIS dan mobile | Selesai, dites HRIS + simulator |
| Bug 1 | Refresh Dashboard/Purchase Report BT tertimpa aksi detail trip | Aksi dipisah, dites |
| Bug 2 | `medical_claim_list` membuka klaim semua karyawan | Sudah tertutup sejak 10-12; dites ulang, tidak ada perubahan |
| Bug 3 | SO Setup error 500 untuk NIK yang tidak ada | Sudah tertutup; dites ulang, tidak ada perubahan |

### 8.2 Perbaikan (Sebelum → Sesudah)

| # | Sebelum | Sesudah |
|---|---|---|
| M-1 | Template Medical dicocokkan dengan 5 kriteria (lokasi, jenis kelamin, status nikah, grup tingkat jabatan, tipe karyawan). Template khusus WNA tidak bisa dibuat. | Kriteria ke-6, `kewarganegaraan`: WNI (kode kewarganegaraan kosong atau `INA`) atau WNA (kode lain). Kriteria ini opsional: template tanpa isian berlaku untuk semua kewarganegaraan, sehingga template lama tetap cocok seperti sebelumnya. Tanggungan keluarga tetap diatur per baris detail template (`allow_spouse`, `allow_child`, dst.). Layar Template Medical dan Assignment (`104`) menampilkan kolom Nationality. |
| M-2 | Dialog Medical (form template, pilih jenis medical, tambah Medical Type, Assign, detail saldo, konfirmasi Generate) muncul di tengah layar. | Semua tampil sebagai panel dari kanan (`105` `BTSIDE` juga mencakup rute Medical). |
| F-D | Kartu persetujuan reschedule di MSS mobile berjudul "Business Trip", sama dengan permintaan trip baru. | Judul "Business Trip · Reschedule" (`MssApprovalCompact.typeOf`). |
| F-E | Saat atasan menolak reschedule (atau OM menjawab Not available), alasan keputusan menimpa `reason` milik pemohon, sehingga alasan pemohon hilang. | `reason` pemohon tidak diubah. Catatan keputusan disimpan sebagai event ronde booking (`reschedule_superior_rejected` / `reschedule_unavailable`) dan dibaca lewat `TrnDinasRescheduleRequestModel::decision_note()`. |
| F-F | Reschedule yang dijawab OM "Not available" tidak terlihat di mana pun. Kartu tiket/hotel tampak normal, pemohon tidak tahu permintaannya ditolak. | Field baru `reschedule_unavailable`. HRIS (`101` `rsNote`) menampilkan "Reschedule not available (Office Management) · this booking stays valid" beserta catatan OM dan alasan pemohon; untuk penolakan atasan tampil "Reschedule rejected by the superior · …". Mobile (`screen_trip_form`) menampilkan catatan "Reschedule not available…" beserta alasannya. |
| Bug 1 | Tombol Refresh Dashboard dan Purchase Report (`99`) memakai aksi `btdref`, yang juga dibungkus oleh detail trip (`101`). Saat diuji ulang, isinya sudah benar karena ada penjaga, tetapi rentan tertimpa. | `99` memakai aksi sendiri `btdashref`. `btdref` di `101` hanya memuat ulang detail trip dan tidak melakukan apa-apa bila tidak ada trip terbuka. |

### 8.3 Uji

| # | Uji | Hasil |
|---|---|---|
| U1 | Template lama tanpa isian Nationality | Tampil "All", tetap cocok untuk semua karyawan |
| U2 | Simpan MED-D-WNA (golongan D, WNA) saat MED-D masih "All" | Ditolak karena overlap (benar). Setelah MED-D diset WNI dan lokasi MED-D-WNA dibatasi KP01: tersimpan, saldo 23 karyawan di-generate ulang |
| U3 | ARIEF (dummy, kewarganegaraan diubah ke MAL) | Saldo MED-D ditutup 11-12; saldo MED-D-WNA MT001 Rp5.750.000 mulai 12-12; New claim hanya menawarkan "Diri Sendiri" (keluarga tidak ditanggung template ini); panel Assign menampilkan "Nationality WNA (foreign)" |
| U4 | Dialog Medical | Form template, pemilih jenis medical, tambah Medical Type, Assign, detail saldo, konfirmasi Generate: semua panel kanan |
| U5 | F-E: DINDA menolak reschedule tiket 00012 (request 10) dengan catatan | Alasan pemohon "Rapat Medan mundur sehari (uji F-E)" tetap utuh; HRIS menampilkan catatan atasan dan alasan pemohon |
| U6 | F-F di HRIS: om.uji menjawab Not available untuk reschedule hotel 00012 (request 11) dan 00004 (request 12, TEGUH → disetujui EKO) | Kartu hotel menampilkan "Reschedule not available (Office Management)", catatan OM dan alasan pemohon |
| U7 | F-F di mobile (simulator iPhone 17, TEGUH, build full-api) | Tab Hotel trip 00004: "Reschedule not available. Office Management could not get the new dates; this booking stays valid. Reason: Hotel penuh 16-18 Des…" |
| U8 | F-D | `test/mss_reschedule_title_test.dart` 2 OK (reschedule = "Business Trip · Reschedule", trip baru tetap "Business Trip") |
| U9 | Bug 1: Refresh Dashboard, Purchase Report, detail trip A&T | Dashboard memanggil `dashboard_dinas`, Purchase Report `report_dinas_ticket`, detail trip `trn_dinas_detail?id=DNS/2026/12/00004` |
| U10 | Bug 2: `medical_claim_list` | Token ESS langsung ke `:3389/api/...` dan `:3390/hris-api/...` → 404. medreq.uji (Medical Request saja) lewat HRIS: 1 klaim miliknya dari 8 klaim di DB, juga dengan `mine=0` |
| U11 | Bug 3: NIK `0000000000` di SO Setup | `create_people` → "Karyawan 0000000000 tidak aktif atau tidak ditemukan di HRIS"; `change_request` → "Biodata tidak ditemukan silahkan cek ulang NIK" (HTTP 400, bukan 500) |
| U12 | Test otomatis | hris-backend `TemplateMedicalNationalityTest` 3 OK, `MedicalEssTest` 2 OK, `BusinessTripTest` 6 OK; api-ess `DinasRescheduleTest` 12 OK (2 baru); mobile `flutter analyze` bersih, test baru 2 OK. hris-backend `DinasRescheduleTest` sama dengan sebelum perubahan (masalah sqlite Compat yang sudah ada) |

### 8.4 Observasi

- Total plafon di Medical Balance ikut menjumlah baris MED-D yang sudah ditutup. Perilaku ini sudah ada sebelumnya dan tidak diubah.
- ARIEF berstatus "Belum Nikah" padahal punya istri; ini data dummy.
- Data dummy yang diubah: ARIEF kewarganegaraan MAL; FITRI `manager_employee_id` = DINDA; template MED-D = WNI; template baru MED-D-WNA. Trip uji 00012 (request 10 ditolak atasan, 11 not available) dan 00004 (request 12 not available).

### 8.5 Perubahan field & kontrak data (untuk developer / AI)

- **Skema DB (disetujui pengguna, lokal sudah dijalankan; rekan menjalankan di lokalnya dan production):** `ess_master_api.mst_template_medical_assignment.field` ENUM ditambah nilai `'kewarganegaraan'`. SQL: `hris-ess-recruitment/api-employee-self-service/database/sql/2026_12_12_template_medical_kewarganegaraan.sql`. Tidak ada tabel atau kolom baru.
- `TemplateMedicalModel::$fields` = 6 field (tambah `kewarganegaraan`); `$fields_opsional = ['kewarganegaraan']`; nilai `WNI` / `WNA` (`$kewarganegaraan`, `kewarganegaraan($kode)`: kosong/`INA` = WNI). Kriteria opsional kosong disimpan tanpa baris dan dibaca sebagai `['*']`.
- Simpan template (`ESSInputController`): `kewarganegaraan` boleh kosong (= semua), nilai lain ditolak bila bukan `WNI`/`WNA`.
- Opsi template (`ESSController`): tambah daftar `kewarganegaraan`; versi template mengembalikan `kewarganegaraan: ['*']` bila kosong.
- Detail trip (api-ess dan hris-backend `DinasTripFormatter`, transport + hotel):
  - `reschedule_rejected` = `{id, reason, request_reason}`. `reason` sekarang catatan atasan (dulu menimpa alasan pemohon); `request_reason` = alasan pemohon (baru).
  - Field baru `reschedule_unavailable` = `{id, reason, request_reason, requested, at}` atau null: reschedule terakhir ronde aktif yang dijawab OM Not available, selama tidak ada reschedule aktif lain.
- Event ronde booking baru: `reschedule_superior_rejected`, `reschedule_unavailable` (kolom `alasan` = catatan keputusan).
- Mobile: `model_dinas.dart` field `rescheduleUnavailableReason` (transport + hotel); 2 kunci terjemahan baru di `id.dart`; judul kartu MSS reschedule "Business Trip · Reschedule".
- Frontend: `99` aksi `btdashref` (dulu `btdref`); `101` `btdref` hanya untuk detail trip; `104` field `kewarganegaraan`; `105` `BTSIDE` mencakup rute Medical.

## 9. Lanjutan 12-12-2026 (sore): Close Trip (Finish trip) Business Trip

Trip lama 00004 (mulai 15-12) dan 00012 (mulai 22-12) belum bisa ditutup, karena Close Trip hanya boleh setelah tanggal mulai. Untuk uji dibuat 2 trip baru yang mulai hari ini lewat API ESS, lalu disetujui atasan.

| # | Skenario | Langkah | Hasil |
|---|---|---|---|
| C1 | Trip belum mulai | TEGUH `PATCH dinas_request/finish` untuk DNS/2026/12/00004 | Ditolak "Perjalanan dinas belum dimulai" (`trip_not_started`). OK |
| C2 | Bentrok cuti saat buat trip | TEGUH buat trip 12–14 Des, ada cuti 14 Des | Ditolak "Karyawan memiliki cuti pada 2026-12-14." OK |
| C3 | Bukan pemohon | EKO menutup trip TEGUH 00019 | Ditolak "Perjalanan dinas tidak ditemukan" (trip orang lain tidak terlihat). OK |
| C4 | Close lewat API | TEGUH: 00019 (12–13 Des, disetujui EKO), tanggal pulang 12 Des | `Finished`, `finished_by` TEGUH, `actual_return_date` 2026-12-12; kegiatan Business Trip hanya 12 Des. OK |
| C5 | Close lewat app (simulator iPhone 17, EKO) | 00020 (12–13 Des, disetujui FITRI): detail menampilkan tombol "Finish trip" → pilih tanggal pulang (hanya tanggal mulai s/d hari ini) → dialog konfirmasi → Finish trip | Status "Closed", keterangan "This business trip was closed on 12 Dec 2026 by EKO PURNOMO DUMMY", baris "Back on Sat 12 Dec", tombol Edit/Cancel hilang. Kegiatan ACT002 13 Des dihapus dari kalender EKO. OK |
| C6 | Close kedua kali | EKO menutup 00020 lagi | Ditolak "Perjalanan dinas telah diselesaikan" (`trip_finished`). OK |
| C7 | Tampil di HRIS | `business-trip/trn_dinas_detail` 00019 dan 00020 | `status` Finished, `finished_at`, `finished_by`, `actual_return_date` terisi. OK |

Perbaikan: tidak ada. Skema DB tidak berubah. Trip uji baru: DNS/2026/12/00019 (TEGUH) dan DNS/2026/12/00020 (EKO), keduanya Finished.

## 10. Lanjutan 12-12-2026 (sore): Finish trip dihapus dari mobile ESS, Close Trip hanya di HRIS

Keputusan pengguna (12-12-2026): "jangan ada finish trip di mobile ess. yang ada hanya close trip saja di hris". Skema DB tidak berubah.

### Ringkasan

| No | Bagian | Perubahan |
|---|---|---|
| CT1 | mobile ESS | Tombol "Finish trip" di detail trip dan baris "Finish trip" di menu ⋮ daftar trip dihapus, beserta dialog, panggilan API `PATCH dinas_request/finish`, field `canFinish` dan 8 terjemahannya |
| CT2 | api-ess | `PATCH dinas_request/finish` selalu ditolak `trip_closed_in_hris` (app versi lama di HP karyawan tidak bisa menutup trip); `can_finish` di detail selalu `false`; `finish_refusal` dihapus |
| CT3 | HRIS (101) | Tombol Close Trip OM di Accommodation & Transport untuk **semua** trip (karyawan, tamu, kandidat), tidak lagi hanya trip kandidat |

### Sebelum → Sesudah

| No | Sebelum | Sesudah |
|---|---|---|
| CT1 | Pemohon/karyawan bisa menutup trip sendiri dari mobile (Finish trip, isi tanggal kembali) | Mobile tidak punya Finish trip; trip ditutup OM di HRIS, mobile hanya menampilkan "Closed" + keterangan siapa dan kapan |
| CT2 | api-ess menerima `PATCH dinas_request/finish` dari pemohon/karyawan | Ditolak: "Perjalanan dinas ditutup oleh Office Management di HRIS" (`code: trip_closed_in_hris`) |
| CT3 | OM hanya melihat Close Trip pada trip kandidat; trip karyawan hanya bisa ditutup pemohon (mobile) | OM melihat Close Trip pada semua trip yang sudah disetujui final, belum ditutup; aktif mulai tanggal berangkat (`POST finish_dinas`, aturan backend tidak berubah) |

### Matriks test

| No | Test | Hasil |
|---|---|---|
| CT-T1 | `flutter analyze` + `flutter test` mobile | bersih, 231 lolos (5 skip) |
| CT-T2 | api-ess `TranslationCatalogTest`, `CheckAccessTest`, `DinasTripBadgesTest` | 2 / 12 / 7 lolos |
| CT-T3 | api-ess `DinasBusinessTripFixesTest` | 6 lolos, 2 gagal; 2 yang sama juga gagal di kode sebelum perubahan (bukan regresi) |
| CT-T4 | Trip DNS/2026/12/00021 (FITRI, approver DINDA): detail `can_finish=false`; `PATCH dinas_request/finish` dengan token FITRI | ditolak `trip_closed_in_hris` |
| CT-T5 | OM (om.uji) `POST finish_dinas` trip karyawan 00021: tanggal 13-12 (sesudah hari ini) | ditolak "Actual return date must be between the start date and today" |
| CT-T6 | Sama, tanggal 12-12 | berhasil; `finished_by` = OM, `actual_return_date` 12-12, `trn_activity` FITRI tinggal 12-12 |
| CT-T7 | Simulator iPhone 17, ARIEF, trip 00022 (Approved, Ongoing): menu ⋮ dan detail | hanya View details / Edit request / Cancel request; detail hanya "Cancel trip"; tidak ada Finish trip |
| CT-T8 | HRIS 3390 om.uji, A&T, trip karyawan 00022 | tombol Close Trip tampil; dialog tanggal → "Dinas finished successfully", badge Finished, To book 5 → 4 |
| CT-T9 | Mobile ARIEF setelah CT-T8 (refresh detail) | badge "Closed" + "This business trip was closed on 12 Dec 2026 by FAJAR GUNAWAN DUMMY", Back on 12 Dec |

### Perubahan field & kontrak data (untuk developer / AI)

- api-ess `PATCH dinas_request/finish`: rute tetap ada (app lama), jawaban selalu `{"success":false,"message":<lang domain.dinas_trip_closed_in_hris>,"code":"trip_closed_in_hris"}`.
- api-ess detail trip (`dinas_request/detail`, field aksi): `can_finish` tetap dikirim, nilainya selalu `false`.
- Kunci bahasa baru api-ess: `domain.dinas_trip_closed_in_hris` (en/id).
- Mobile: `DinasDetail.canFinish`, `DinasService.finish()`, `ControllerTripDinasDetail.finish()` dihapus.
- HRIS FE `101-hris-bt-detail.js`: kondisi tombol OM Close Trip = `om && A.closeTrip && canFinish(t)` (tanpa `btIsCand`). Jalur Close Trip pemohon di HRIS (`PATCH dinas_request/finish` lewat proxy hris-backend) tidak diubah.

## 11. Lanjutan 12-12-2026 (malam): trip International dari mobile, trip kandidat + keluarga, pemilih file, id keluarga Medical lama, kartu "Candidates per step"

### Ringkasan

| No | Hal | Hasil |
|---|---|---|
| 11.1 | Trip International dari mobile ESS sampai issue (DNS/2026/12/00023, ARIEF) | lolos |
| 11.2 | Trip kandidat + 2 keluarga sampai issue (DNS/2026/12/00010, dibuat FAJAR di HRIS) | lolos |
| 11.3 | Form upload HRIS menampilkan "No file chosen" padahal file sudah dipilih | **diperbaiki** (FE `84`, `78`) |
| 11.4 | Teks to-do "(1 passengers left)" | **diperbaiki** (FE `101`) |
| 11.5 | Skrip pemetaan id keluarga klaim/saldo Medical lama (CATATAN no. 23) | **baru**, diuji dengan data simulasi |
| 11.6 | Kartu "Candidates per step" Recruitment Process: ujung panah terpotong, tinggi tidak rata, garis biru kartu terpilih terpotong | **diperbaiki** (FE `86`) |

### Sebelum → Sesudah

- **11.3 Pemilih file (form bersama `recForm`, dipakai Business Trip dan Recruitment).** Sebelum: form menyimpan file di daftarnya sendiri (chip "nama.pdf ×", "(1 added)"), lalu mengosongkan input bawaan browser, sehingga di sebelah tombol tetap tertulis "No file chosen". Kesannya file belum dipilih, walaupun tersimpan (pengguna sempat mengira Issue tersimpan tanpa tiket). Sesudah: input bawaan disembunyikan; tampil tombol "Choose file(s)" dan status "No file selected" / "1 file selected" / "2 files selected" yang mengikuti daftar file (hapus chip → jumlah ikut turun). Validasi wajib tidak berubah: Book tanpa file → "Select the booking file first"; Issue tanpa file → "Upload the ticket file first" (juga ditolak server: "File is required!").
- **11.4** Sebelum: "Issue the ticket for Rina Istri Dummy (1 passengers left)". Sesudah: "… (then 1 more passenger)" / "(then 2 more passengers)".
- **11.6** Sebelum: kartu dipotong `clip-path` berbentuk panah → border di sisi miring hilang, `inset` biru kartu terpilih terpotong, tinggi tetap 100px. Sesudah: kartu bersudut bulat, tinggi sama (diukur: semua 107px), penghubung panah kecil di antara kartu, kartu terpilih border biru utuh, label panjang terpotong dengan "…" + tooltip, lebar minimal 120px ("Psychotest" utuh).

### Matriks test

| No | Test | Hasil |
|---|---|---|
| U1 | Mobile ARIEF buat trip INT Medan→Singapore saat masih punya trip 00001 belum selesai | ditolak "trip DNS/2026/12/00001 is not finished yet" |
| U2 | Trip 00001 dibatalkan ARIEF → FITRI setuju (cancellation 162) → om.uji Complete Supplier Cancellation tiket (biaya refund 150.000) dan hotel | hotel tanpa biaya refund ditolak "Refund fee is required for every issued passenger"; setelah diisi: `canceled_at` terisi, KPI Cancellation 1 |
| U3 | Mobile ARIEF buat trip INT 00023 (paspor, KNO→SIN 08:00, hotel Marina Bay Sands) | dibuat; bentrok cuti ditolak "has leave on …" |
| U4 | FITRI approve → om.uji Book tiket (GA 830) + buat kamar + Book hotel → ARIEF "Confirm all" di mobile → om.uji Issue hotel + tiket | semua Issued; mobile tab Transport: Issued, Ticket no., Rp 4.250.000, "Issued Ticket: Open" |
| U5 | Trip kandidat 00010: Book tiket MH 861 **tanpa file** | ditolak di form "Select the booking file first" |
| U6 | Book dengan file | "Waiting for requester"; Booked by FAJAR |
| U7 | FAJAR (om.uji) membuka Business Trip Request trip 00010 | Accept/Reject baru muncul setelah grup UJI-OM diberi tombol Approve di menu Business Trip Request (hak `ess_dinas_reservation.confirm`; data uji, bukan bug) |
| U8 | Accept | "Ready to issue" |
| U9 | Issue tiket kandidat **tanpa isian** | 4 pesan: file, Ticket No., price, Payment Method |
| U10 | Issue kandidat dengan **2 file**, lalu istri dan anak 1 file | 3 tiket Issued; `trn_dinas_file` kandidat 2 baris, istri 1, anak 1 |
| U11 | Book trip 00009 pilih 2 file → hapus 1 chip → Cancel | "2 files selected" → "1 file selected"; tidak tersimpan |
| U12 | Skrip pemetaan, mode laporan (data simulasi, lihat 11.5) | 6 status sesuai rancangan; tidak ada data berubah |
| U13 | Skrip `--apply`, lalu dijalankan lagi | 3 baris diubah; jalan kedua 0 baris (aman diulang) |
| U14 | API ESS `get_trn_medical` (EKO) setelah `--apply` | klaim terpetakan: pasien "RINA KUSUMA UAT", "ANAK1 EKO DUMMY" |
| U15 | Recruitment Process (hrrec.uji), kartu step + klik Interview | tinggi sama, border biru utuh, panah penghubung |

### 11.5 Skrip pemetaan id keluarga Medical lama

File: `hris-ess-recruitment/api-employee-self-service/database/migrate/map-medical-family-ids.php` (alat migrasi sekali pakai, **bukan kode aplikasi**; aplikasi tetap tidak membaca database lama).

```
cd api-employee-self-service
LEGACY_DB_DATABASE=hr_transaksi_2026 [LEGACY_DB_HOST= LEGACY_DB_PORT= LEGACY_DB_USERNAME= LEGACY_DB_PASSWORD=] \
  php database/migrate/map-medical-family-ids.php --report=laporan.csv          # laporan saja
  php database/migrate/map-medical-family-ids.php --report=laporan.csv --apply  # ubah baris "mapped" saja
```

- Sumber: `trn_medical` / `trn_saldo_medical` (`id_keluarga` terisi), `trn_keluarga` lama (hanya dibaca, akun terpisah lewat `LEGACY_DB_*`), keluarga HRIS lewat API v1 `employees/{nik}/family` (baris aktif).
- Cocok bila NIK sama + nama sama (tanpa beda huruf besar/kecil, spasi ganda, titik) + tanggal lahir sama, dan **tepat satu** anggota keluarga HRIS cocok. id baru = NIK × 100 + nomor urut.
- Status laporan: `already_new`, `mapped`, `not_found_in_hris`, `ambiguous`, `nik_mismatch` (keluarga lama milik karyawan lain), `legacy_missing` (id lama tidak ada di arsip), `conflict_existing_balance` (saldo periode yang sama sudah memakai id baru), `new_id_other_employee`. Hanya `mapped` yang diubah, dalam satu transaksi. Tidak ada yang dihapus.
- Simulasi lokal: database sementara `legacy_family_sim` (5 baris `trn_keluarga`), 6 klaim + 2 saldo berformat lama di `ess_transaction_api`. Hasil: 3 `mapped` (persis; beda huruf/spasi/titik), 2 `not_found_in_hris` (nama tidak ada; tanggal lahir beda 1 hari), 1 `nik_mismatch`, 1 `legacy_missing`, 1 `conflict_existing_balance`, 22 `already_new`. Data simulasi dihapus sesudahnya (klaim kembali 25, saldo 1.362).
- **Temuan penting:** klaim dengan id lama yang tidak terpetakan ditampilkan aplikasi dengan pasien = karyawan sendiri (bukan kosong). Semua baris selain `mapped`/`already_new` di laporan wajib diselesaikan HR sebelum go-live (CATATAN no. 23 diperbarui).
- Bug yang ditemukan saat uji skrip dan diperbaiki: NIK numerik menjadi key array integer sehingga baris yang sudah memakai id baru terbaca `new_id_other_employee`.

### Data uji

- Grup UJI-OM (HRIS 3390): menu Business Trip Request kini Add + Edit + Approve. Skrip `recruitment-parity/tools/hris-user.py` kini memakai `HRIS_PORT` (bawaan 3200) dan opsi `--sync-only` (sinkron grup tanpa reset password).

### Observasi (belum diubah)

- Tabel kandidat Recruitment Process: teks kolom STEP ("Onboarding in step 3 days") rapat dengan kolom kandidat di lebar 1280px.

### Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada perubahan API, field, atau skema.
- FE `84-hris-rec-prof.js` (`recForm`): field `t:'file'` (tunggal dan `multi`) kini dirender lewat helper `pfPick` = `<label class="pf-pick">` berisi input file tersembunyi (`data-chg="pffile"`, `data-k` sama seperti sebelumnya) + `.pf-pbtn` + `.pf-pst`. Event dan isi `FM.files` tidak berubah. CSS `.pf-pick*` di `78-hris-rec-kit.js`.
- FE `86-hris-rec-proc.js`: label kartu step dibungkus `<span class="t">`, tombol kartu punya `title`.

Skema DB tidak berubah.

# QA uji final + pentest ulang modul tim Evan (13-12-2026)

Permintaan pengguna: uji semua modul bagian kita sebelum go-live (Time & Benefits, Talent, web-career, mobile ESS, psikotes login). Catatan kerja bersama: `CATATAN-UJI-FINAL-13-12-2026.md` (root). Lingkungan: full-api lokal (HRIS 3390/3389, api-ess 8211, api-users-new 8210, portal 8212, psikotes 8213, login kandidat 8125, web-career 3010).

## 1. Ringkasan

| Bagian | Hasil |
|---|---|
| 87 layar HRIS Time & Benefits + Talent (admin) | Terbuka semua, 0 respons API >= 400 |
| Tombol Add/New/Edit/Detail/Export/Template/Generate di 87 layar | Dialog terbuka; 1 bug (F-1) |
| Sapuan 263 rute GET x 4 proxy (BT, Medical, Time ESS, Development) | 0 respons 5xx |
| Pentest data scope (user `scope.j05`, perusahaan J05) | 2 kebocoran (P-1, P-2) diperbaiki |
| Pentest tulis lintas scope (Medical, BT, TD/IDP) | Ditolak (DATA_SCOPE / NO_ACCESS) |
| Pentest mobile ESS (TEGUH baca data orang lain) | Ditolak / data sendiri |
| Brute force: HRIS, login kandidat, login mobile | HRIS dan kandidat sudah dibatasi; mobile belum (P-3) diperbaiki |
| Alur fungsional mendalam per modul, web-career UI, mobile ESS di simulator, login psikotes | BELUM di sesi ini (simulator iPhone 17 baru dinyalakan) |

Skema database: **tidak berubah**.

## 2. Perbaikan (Sebelum -> Sesudah)

| # | Bagian | Sebelum | Sesudah |
|---|---|---|---|
| F-1 | Frontend `prototype/server/130-hris-vio-term.js` (kode rekan, commit 6783853) | blok TP Deduction Start berada di luar `{...}` file, memakai `XVIO`, `VH`, `vioHint130`; setiap `inp()` dengan drawer terbuka melempar "XVIO is not defined" -> semua form drawer (mis. Add Holiday) kosong | kurung penutup blok dipindah ke akhir file; Add Holiday terbuka lagi |
| P-1 | `LegacyModuleController::forward` | rute OPEN (`GET dinas_notification`) tidak difilter scope: user terbatas melihat notifikasi trip karyawan perusahaan lain | filter `narrow()` berlaku juga untuk OPEN (hanya LOOKUP dikecualikan) |
| P-2 | `LegacyModuleController::NIK_KEYS` | IDP/Talent Development/PDR memakai `nik_staff`: detail TD karyawan luar scope terbaca | `nik_staff` ditambah; juga menjaga tulis dan request |
| P-3 | api-users-new `LoginController` | login mobile tanpa batas percobaan | RateLimiter: 5 per NIK+IP dan 30 per IP tiap 5 menit, jawaban 429, counter dihapus saat sukses |

## 3. Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada field baru. Respons berubah hanya: (a) `GET business-trip/dinas_notification` untuk user dengan data scope kini hanya berisi notifikasi trip karyawan dalam scope (baris tanpa NIK / kandidat tetap); (b) respons proxy yang berisi `nik_staff` di luar scope = 403 `DATA_SCOPE` (record tunggal) atau baris dibuang (daftar); (c) `POST api-users-new /api/login` dapat menjawab HTTP 429 dengan pesan "Too many login attempts, please try again in a few minutes".
- Test: `BusinessTripTest` 8 OK (94 assertion; ditambah `nik_staff`).

## 3b. Perbaikan kinerja `leave/balances` (13-12-2026, sore)

- **Penyebab:** api-ess `hris/leave_balances` memanggil `LeaveSaldoService::yearRows` per karyawan, dan `CutiPlafonService::amounts` membaca biodata (riwayat tingkat jabatan + perusahaan) karyawan itu dari API HRIS satu per satu. 192 karyawan = 209 panggilan HTTP ke HRIS; database hanya 0,45 dtk dari total 7,5 dtk. Waktu habis menunggu HRIS.
- **Sebelum -> Sesudah:** `CutiPlafonService::preload(array $niks)` membaca biodata semua NIK sekaligus (satu `whereIn`), dipanggil `LeaveController::hris_leave_balances` sebelum loop; `CutiPlafonService` didaftarkan `scoped` di `AppServiceProvider` agar cache hidup satu request/job saja. 7,5 dtk -> 0,85 dtk (panggilan HTTP 209 -> 18). Respons identik (47.961 byte sebelum dan sesudah; 192 baris, entitled 2863, balance 2809). Test cuti api-ess 26 OK.
- Kontrak data tidak berubah. Skema DB tidak berubah.

## 4. Temuan terbuka / untuk keputusan

1. (SELESAI, lihat 3b) **Kinerja `leave/balances` tanpa halaman:** 7,5 dtk untuk 194 karyawan (layar Leave Regulation / Adjust / Schedule memuat semua saldo per tahun). Dengan karyawan production yang jauh lebih banyak bisa timeout (502). Usul: layar-layar itu memakai `leave/balances?page=` atau per NIK.
2. Login HRIS: akun ada = LOCKED 423 setelah 5x salah, akun tidak ada = 401 terus (bisa menebak user ID). Milik rekan.
3. Login mobile memakai password tersimpan terenkripsi (dapat didekripsi) dan perbandingan `==`; bukan perubahan kita, disebut untuk rekan.
4. Sapuan klik memunculkan `TypeError ... 'mcus'` dari `mcu()` di file Recruitment MCU bila handler MCU terpanggil di luar halaman Process (artefak uji otomatis; tidak dapat dipicu pemakai).


## 5. Keputusan pengguna 13-12-2026 sore (putaran uji ulang kedua)

| # | Sebelum | Sesudah |
|---|---------|---------|
| F-2 | Izin per jam dengan jam selesai <= jam mulai tersimpan | api-ess `create_leave` menolak: "Jam selesai harus setelah jam mulai" (`leave_time_range_invalid`) |
| F-3 | Koreksi absensi tanpa `deskripsi` = 500 | `deskripsi` wajib dikirim (boleh kosong), 422 bila tidak ada |
| K-1 | Cuti tanggal lampau tanpa batas | Batas hari kerja ke belakang = `max_days_back` setting koreksi absensi (14), golden ticket dikecualikan; pesan `leave_backdate_limit` |
| K-2 | Unpost Adjust Leave Entitlement: hari pinjam yang sudah lunas tidak kembali (jatah 14, terpakai 15, pinjam 0) | `LeaveSaldoService::unbalance`: hari plafon yang tak tertutup kembali jadi pinjam (jatah 14, terpakai 12, pinjam 3) |
| K-3 | `cancel_medical` tanpa alasan diterima | Alasan wajib ("Alasan wajib diisi") |
| K-4 | `approved_medical` pada klaim yang sudah disetujui = sukses | Ditolak: "Medical has already been approved" (hris-backend ESSController) |

Perubahan field & kontrak data: tidak ada field/endpoint baru. Validasi baru: `create_leave` (jam, backdate), `create_attendance` (`deskripsi` present), `cancel_medical` (`reason` wajib), `approved_medical` (sudah approved ditolak). Skema DB tidak berubah.

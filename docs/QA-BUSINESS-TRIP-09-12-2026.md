# QA Modul Business Trip: disamakan dengan HRIS lama (09-12-2026)

Sebelumnya HRIS baru hanya punya Module overview untuk Business Trip. Modul ini dibuat agar **fiturnya sama dengan HRIS lama** (Flutter `~/Application Dev/hris/lib/modules/ess/...`, dibaca saja). Tampilannya memakai desain HRIS dan disesuaikan untuk layar sempit.
Data tetap di database ESS (`ess_master`, `ess_transaction`). HRIS memanggil API lama di `hris-backend/routes/api.php` dalam proses yang sama untuk user HRIS yang login. Hak akses diambil dari tombol menu User Group HRIS.

- Commit sebelumnya (org `new-hris-project`, `main`): backend `a9e0fcf` (proxy, master, Dashboard/Purchase Report/Realisasi), frontend `2f3b372` (`98`, `99`, `100`).
- **Belum di-commit (sesi 09-12 malam):** frontend `101-hris-bt-detail.js` (baru), `84-hris-rec-prof.js`, `56-hris-new.js`, `scripts/build-hris-server.mjs`; backend `app/Http/Middleware/CorsAuth.php`, perubahan trip kandidat (#11): `DinasBookingRoundService`, `DinasBookingService`, `DinasRescheduleService`, `DinasTripFormatter`, `DinasLifecycleController`, `lang/{en,id}/domain.php`, `tests/Unit/DinasCandidateConfirmationTest.php`, `tests/e2e/dinas_release_b_http.php`.
- Spec hasil baca kode lama: `recruitment-parity/specs/spec-business-trip-masters.md`, `spec-business-trip-request.md`, `spec-bt-A-list-at-realisation.md`, `spec-bt-B-detail-actions.md`, `spec-bt-C-create.md`.
- Data uji: pemohon ARIEF CONTOH DUMMY 9900233858, atasan FITRI PURNOMO DUMMY 9950639714, OM = admin HRIS `uatadmin` (NIK 9948371827, slot OM 577 dari `tools/om-dummy.php`). Aksi ESS dijalankan lewat `recruitment-parity/tools/ess-api.sh` (api-employee-self-service :8201).

## Ringkasan

### Layar

| Menu (HRIS lama) | File | Status |
|---|---|---|
| Trip Master (7) + Hotel & Transport Master (7) | `98-hris-bt-master.js` | ✅ Dites |
| Dinas Special Access, Golden Ticket (Configuration) | `98-hris-bt-master.js` | ✅ Dites |
| Business Trip Dashboard (`/ess_dinas_dashboard`) | `99-hris-bt-dash.js` | ✅ Dites dengan data |
| Purchase Report (`/ess_dinas_purchase_report`, tab Tiket/Hotel, Export 2 sheet) | `99-hris-bt-dash.js` | ✅ Dites dengan data (Export belum diunduh) |
| Business Trip Request (`/ess_dinas_reservation`): list, filter dock, Reschedule Approvals | `100-hris-bt-trip.js` | ✅ List + detail dites |
| Accommodation & Transport (`/ess_transport_accommodation`): To Process (kartu antrean), Realization, History | `100-hris-bt-trip.js` | ✅ Dites |
| Detail trip + semua aksi (OM dan pemohon) | `101-hris-bt-detail.js` | ✅ Alur utama dites (lihat matriks) |
| Wizard Create trip | `102` | ⏸ Belum dibuat. Menunggu keputusan port aturan create dari api-hris (spec C). |

### Perbaikan / temuan

| # | Masalah | Lokasi | Tingkat | Status |
|---|---|---|---|---|
| 1 | Business Trip di HRIS baru hanya berupa Module overview, tanpa layar | FE `98`–`101`, BE proxy | — | ✅ Dibuat |
| 2 | Dashboard, Purchase Report, dan Realisasi tidak ada di hris-backend (hanya di repo `api-hris`) | BE: disalin dari api-hris `20be3777` | Tinggi | ✅ |
| 3 | Kunci hak Dashboard/Purchase Report memakai prefix `hris_web.ess.*` yang salah | BE `BusinessTripAccess::ACTIONS` → `hris_web.om.*` | Sedang | ✅ |
| 4 | Realisasi/fee tidak menyimpan `coa` (tiket) dan `biaya_laundry` (hotel) | BE `DinasBookingRoundService::passenger_fields` | Tinggi | ✅ |
| 5 | **Lihat file booking/tiket selalu error 502**: `CorsAuth` memanggil `withHeaders()` pada `BinaryFileResponse` | BE `app/Http/Middleware/CorsAuth.php` | **Tinggi** | ✅ (sesi ini) |
| 6 | Detail: baris hotel dianggap "booked" setelah Create rooms, karena booking round dibuat untuk GL | FE `101` (`booked` = `booking_at` terisi) | Tinggi | ✅ (ditemukan saat tes) |
| 7 | Detail: tata letak rusak karena nama kelas bentrok dengan CSS global (`.btd-row`, `.top`, `.no`) | FE `101` (prefix `btx-`, `k-`) | Sedang | ✅ |
| 8 | Detail tidak proporsional di layar sempit (permintaan pengguna) | FE `101` (media query ≤1100 px: tombol baris di bawah teks, kartu antrean ringkas, timeline ramping) | Rendah | ✅ |
| 9 | Label grup file "Booking files · -" karena server tidak mengirim `uploaded_at`/`group` | FE `101` | Rendah | ✅ |
| 10 | Form tidak bisa melampirkan beberapa file sekaligus (app lama: sampai 10 file, 5 MB per file) | FE `84` `recForm` `multi` | Sedang | ✅ |
| 11 | **Trip kandidat tanpa konfirmasi pembuat trip.** App lama (api-hris `eeb1d64f`, 20-11-2026) menganggap booking OM sudah dikonfirmasi, sehingga trip kandidat langsung bisa di-issue. Keputusan pengguna (09-12-2026): pembuat trip wajib konfirmasi seperti trip karyawan. | BE: 5 file service/controller; FE `101` | **Tinggi (perubahan proses, beda dari app lama)** | ✅ |
| 12 | Detail trip menampilkan data lama saat pindah layar (A&T ↔ Business Trip Request) sampai di-refresh | FE `101` (detail dimuat ulang diam-diam saat layar dibuka lagi) | Sedang | ✅ |
| 13 | Penumpang kandidat di tabel tiket tertulis "(guest)" | FE `101` (label "(candidate)" / "(family)" dari data penumpang trip) | Rendah | ✅ |
| 14 | Setelah reschedule tiket di-issue, file tiket pengganti tidak tampil (yang tampil hanya file tiket lama) | FE `101` (`tfiles`: file `file_path` sekarang tampil sebagai "Current ticket", file lama diberi "(earlier)") | Sedang | ✅ |
| 15 | Kartu "Change requested" selalu menulis "Passengers changed" walau penumpang sama, dan jam `10:30:00` vs `10:30` dianggap berbeda | FE `101` (dibandingkan seperti app lama: daftar penumpang dengan penumpang baris sekarang, nilai lain tanpa detik `:00`) | Rendah | ✅ |
| D1 | Generate GL ditolak: "Hotel GL counter has not been initialized" | **data lokal**: baris `ess_transaction.trn_dinas_gl_counter` (`hotel_gl`, 0) belum ada | — | ✅ Diisi di lokal. **Production: cek baris ini ada sebelum rilis.** |

**Skema DB: tidak ada perubahan tabel, kolom, atau migrasi.** Yang diubah di lokal hanya data:
- satu baris counter GL (D1)
- data uji ESS
- perbaikan khusus lokal di bawah, yang **bukan untuk production**

---

## Perubahan field & kontrak data (untuk developer / AI)

### A. Endpoint HRIS baru

| Endpoint | Kontrak |
|---|---|
| `GET|POST|PUT|PATCH|DELETE hris-api/business-trip/{path}` (`Hris/BusinessTripController::forward`) | Menjalankan rute lama `routes/api.php` dalam proses yang sama.<br>• Atribut request `hris_internal_nik` = `employee_no` user HRIS. Atribut ini dibaca oleh `ValidateBearerToken`, `CheckAccess`, `BaseController::getNik`/`exit`, dan `DinasAccessPermissionService::require_key`. Klien tidak bisa mengirim atribut ini.<br>• Hak: kunci di `config/access_routes.php` → `[menu, tombol]` User Group lewat `BusinessTripAccess`.<br>• Rute tanpa kunci hanya boleh bila ada di `OPEN`. Lookup master ada di `LOOKUP`.<br>• Body JSON. Upload boleh lewat `_files {field:{name, content base64}}` (maks 20 MB), tetapi layar BT mengirim base64 di field JSON lama (`files:[{file,file_name}]`).<br>• Respons file (PDF/gambar) diteruskan apa adanya dengan `nosniff` + `no-store`.<br>• Error 5xx → 502 "The business trip data could not be processed".<br>• Aksi non-GET dicatat di audit log. |
| `GET hris-api/business-trip-employees?search=&nik=a,b` | Pemilih karyawan `{nik, nama, status}` dalam data scope user; maksimal 30 hasil (100 bila memakai `nik=`). |
| Env | `HRIS_BUSINESS_TRIP=on`: rute lama dimuat untuk HRIS saja. Pemanggil luar tetap 404 (`Middleware/Hris/LegacyInternalOnly`). |

### B. Peta hak (`Services/Hris/BusinessTripAccess`)

| Menu HRIS | Tombol User Group → kunci app lama |
|---|---|
| `/ess_dinas_reservation` | buka = `ess.ess_dinas_reservation.view`<br>Add = `create`, `create_for_all`, `create_guest`<br>Edit = `edit`, `reschedule`<br>Approve = `confirm`, `approve`, `reject`<br>Delete = `cancel`<br>Unpost = `refund`<br>Post = `finish` |
| `/ess_transport_accommodation` | buka = `om.ess_transport_accommodation.view` + `om.om_dinas_reservation.view`<br>Edit = `book`, `edit`<br>Add = `create_room`, `om_dinas_reservation.create`<br>Post = `issue`, `close_trip`<br>Delete = `cancel`, `cancel_trip`<br>Approve = `om_dinas_reservation.approve/reject`<br>Kunci `ess.ess_dinas_reservation.book/issue` → OM Edit/Post |
| `/ess_dinas_dashboard` | buka = `hris_web.om.ess_dinas_dashboard.view` (dulu salah: `hris_web.ess.*`) |
| `/ess_dinas_purchase_report` | buka = `hris_web.om.ess_dinas_purchase_report.view`<br>Export = `.export` |
| 14 master + Special Access + Golden Ticket | buka = view<br>Add = create<br>Edit = edit<br>Delete = delete |

Frontend memakai peta yang sama (`BTKEY` di `100`, `btCan('om.book')` dan seterusnya).

### C. Disalin dari api-hris `20be3777` (repo `~/api-laravel/api-hris`)

| Item | Catatan |
|---|---|
| `DinasDashboardController` (`GET dashboard_dinas`) | Filter data scope dihapus, karena hris-backend tidak punya `DataScopeGate`. |
| `DinasPurchaseReportController` (`GET report_dinas_ticket`, `report_dinas_hotel`) | sama |
| `DinasRealizationController` (`GET`/`PATCH dinas_realization`, `PATCH dinas_realization_cancel`) | Body PATCH: `{type: transport\|hotel, items:[{id, tanggal_realisasi, coa? (tiket), harga?, biaya_laundry? (hotel), kode_dinas_metode_pembayaran?, catatan_biaya?}]}`. Cancel: `{type, ids:[...]}`. |
| `MedicalDashboardController` (`GET dashboard_medical`) | Disalin, tetapi **tidak** diteruskan oleh proxy Business Trip (404). |
| 7 route di `routes/api.php` (setelah `dinas_hotel_passenger_fee`) + 7 kunci di `config/access_routes.php` | persis api-hris |
| `DinasBookingRoundService::passenger_fields` | + `coa` (transport), + `biaya_laundry` (hotel) |

### D. Backend: perubahan sesi ini

| File | Sebelum → Sesudah |
|---|---|
| `app/Http/Middleware/CorsAuth.php` | Sebelum: `$next($request)->withHeaders($headers)` → fatal error untuk respons file (`BinaryFileResponse`/`StreamedResponse`), sehingga `GET dinas_file` dan download lain lewat API lama selalu gagal.<br>Sesudah: header CORS dipasang lewat `$response->headers->set(...)`, isi header sama. Berlaku juga untuk pemanggil API lama lain (mis. ESS). |
| `app/Services/DinasBookingRoundService.php` | **#11.** Fungsi `confirm_for_candidate` (booking/penawaran ulang OM pada trip kandidat langsung `confirmation_status=confirmed` atas nama OM) **dihapus**. `may_confirm($trip,$by)`: sebelumnya selalu false untuk trip kandidat (`nik` kosong); sesudahnya = `$by` ada di `confirmers($trip)`. Untuk trip kandidat isinya hanya `created_by` (pembuat trip). `confirm(...)` tidak lagi punya parameter `$candidate`. |
| `app/Services/DinasBookingService.php` | **#11.** `book()` tidak lagi mengonfirmasi otomatis. Round trip kandidat tetap `pending` sampai pembuat trip menjawab. |
| `app/Services/DinasRescheduleService.php` | **#11.** Penawaran jadwal baru trip kandidat: status request sebelumnya `issuing` (langsung siap issue), sesudahnya `waiting_confirmation` seperti trip lain. `confirm(...)` tanpa parameter `$candidate`; yang boleh menjawab = `may_confirm`. Catatan: pengajuan reschedule trip kandidat tetap **tanpa** approval atasan (aturan lama, tidak diubah). |
| `app/Services/DinasTripFormatter.php` | **#11.** `capabilities.can_confirm`: sebelumnya trip kandidat → user OM; sesudahnya → `may_confirm` (pembuat trip). |
| `app/Http/Controllers/DinasLifecycleController.php` | **#11.** `PATCH confirm_dinas_candidate_offer` (OM mencatat jawaban kandidat dengan catatan bukti) sekarang selalu ditolak: `success:false`, pesan kunci `domain.dinas_candidate_confirmation_by_requester` ("A candidate trip is confirmed by its requester in Business Trip Request" / "Dinas kandidat dikonfirmasi oleh pembuat dinas di menu Business Trip Request"). Rute dan kunci hak tetap ada. |
| Pemohon trip kandidat | Menjawab lewat `PATCH dinas_request/{transport\|hotel}/confirm` `{id, id_round, offer_version, decision: accept\|reject, reason}`, sama dengan trip karyawan. Hak HRIS = tombol Approve di menu `/ess_dinas_reservation` (`ess_dinas_reservation.confirm`). Reschedule: `POST dinas_request/{t}/reschedule` oleh pembuat trip (Edit di menu yang sama). Notifikasi "booking ready" sudah dikirim ke `confirmers` (pembuat trip). |
| Tidak berubah untuk trip kandidat | Edit/cancel/refund/finish oleh pemohon tetap ditolak server (`DinasEmployeeRequestController` hanya untuk trip non-kandidat). Cancel Trip dan Close Trip trip kandidat tetap oleh OM. |
| Test | `tests/Unit/DinasCandidateConfirmationTest.php` ditulis ulang (3 test): pembuat trip boleh konfirmasi, OM bukan pembuat tidak boleh, trip karyawan tidak berubah, `confirm_for_candidate` sudah tidak ada. `tests/e2e/dinas_release_b_http.php`: harapan "OM records candidate confirmation" diganti "OM cannot record" + "offer waits for the requester". |

### E. Frontend: kontrak

| Item | Kontrak |
|---|---|
| `window.btDetail(r, id)` (`101`) | HTML panel detail untuk layar `r` (`BTOM` = mode OM, `BTREQ` = mode pemohon). Memuat `GET trn_dinas_detail?id=`. |
| `window.btDetailReload()` | Muat ulang detail layar aktif. Detail juga dimuat ulang otomatis setiap 30 detik bila tidak ada dialog. Render ulang hanya bila data berubah. |
| `window.btReload(r, silent)`, `window.btSelect(r, id)` (`100`) | Muat ulang list / pilih trip. Setiap aksi di detail memuat ulang detail + list (juga saat gagal). |
| Endpoint yang dipakai `101` (mode OM) | `book_dinas_transport`/`book_dinas_hotel`<br>`replace_dinas_{transport,hotel}_offer`<br>`issued_dinas_{transport,hotel}_passenger`<br>`dinas_{transport,hotel}_passenger_fee`<br>`assign_dinas_hotel_rooms`, `dinas_hotel_room` (POST/DELETE), `generate_gl_dinas_hotel`<br>`dinas_{transport,hotel}_cancellation`, `reject_dinas_booking_cancellation`, `complete_dinas_booking_cancellation`<br>`process_dinas_reschedule`, `decline_dinas_{transport,hotel}_change`<br>`dinas_transport`/`dinas_hotel`/`dinas_passenger`/`dinas_destination`/`dinas_header` (edit OM)<br>`cancel_dinas_candidate`, `finish_dinas`, `dinas_candidate_family`<br>`dinas_file` (byte → tab baru sebagai blob) |
| Endpoint mode pemohon | `dinas_request/{transport,hotel}/confirm` (`decision: accept\|reject`, `reason`)<br>`dinas_request/{transport,hotel}/cancellation`<br>`dinas_request/{transport,hotel}/reschedule`<br>`dinas_request/{transport,hotel}/change/withdraw`<br>`dinas_request/cancel`, `dinas_request/finish`<br>`dinas_request/header`, `destination`, `passenger`, `guest`, `transport`, `hotel` |
| **Keputusan A1** | Di layar OM, *Edit Trip* memanggil `PUT dinas_header` dan *Add Route* memanggil `POST dinas_destination` (rute OM). App lama memanggil rute pemohon `dinas_request/header`/`destination`, sehingga OM yang bukan pemohon akan ditolak server. |
| **A9** | Kartu baris memakai satu desain (kartu OM) di kedua layar. Sub-tab kartu pemohon (Booking/Rooms/Issue) app lama tidak dibuat. |
| Trip kandidat di `101` (#11) | Pembuat trip (`created_by` = user HRIS) di menu Business Trip Request mendapat tombol **Accept/Reject** penawaran dan **Reschedule** (hak `ess.confirm` / `ess.reschedule`). Edit/cancel/refund/finish tetap tidak tampil. Teks "Waiting for the candidate … portal" diganti "Waiting for the requester …". Tracker "Candidate accepts" → "Requester accepts". Reschedule di layar OM memakai hak pemohon untuk semua trip. |
| File tiket (#14) | Tabel tiket: bila `passenger.file_path` tidak ada di `ticket_files`, tampil "Current ticket" (`file_path`) + `ticket_files` lama berakhiran "(earlier)". Tanpa perubahan API. |
| Kartu perubahan (#15) | `pending_change.requested_values.passengers` (id penumpang) dibandingkan dengan `passengers[].id_passenger` baris yang aktif; nilai lain dibandingkan tanpa detik `:00`. Tanpa perubahan API. |
| Muat ulang detail (#12) | Event `hashchange` menandai detail semua layar `stale`; saat layar dibuka lagi, `btDetail` memuat ulang diam-diam. |
| Status "booked" | `booking_at` terisi. Bukan `id_current_booking_round`, karena round sudah ada sejak kamar/GL dibuat. |
| `recForm` (`84`) `t:'file'` + `multi:n` | Banyak file, ditambahkan ke pilihan sebelumnya. Validasi ekstensi (`ext`), `maxMb` (default 5) per file, maksimal `n` file; tombol × per file (`ACT.pffrm`). Nilai yang diterima `go()` = array `File`. |
| Batas upload | `serve-hris` body maksimal 16 MB (PHP `post_max_size=17M`). Klien membatasi 5 MB per file; total sekitar 11 MB setelah base64. |
| `56-hris-new.js` `BTON` | + `ess_dinas_reservation`, `ess_transport_accommodation` (menu tampil; sebelumnya disembunyikan oleh `OFF`). |
| Build | `scripts/build-hris-server.mjs`: + `100-hris-bt-trip.js`, `101-hris-bt-detail.js` setelah `99`. |

### F. Hanya lokal (bukan untuk production)

| Item | Isi |
|---|---|
| Fungsi `ess_transaction.generate_id_dinas_new` / `generate_id_medical` | Dibuat ulang dengan DEFINER `root@localhost`, karena `root@127.0.0.1` tidak ada di lokal. Isinya sama. Cadangan ada di `.local/fn-*.bak.txt`, skrip di `tools/fix-definer.sh`. |
| MariaDB lokal | `character_set_collations=utf8mb4=utf8mb4_general_ci` (`/opt/homebrew/etc/my.cnf.d/hris-local-collation.cnf`) |
| Slot OM 577 untuk NIK admin | `tools/om-dummy.php` (`--undo` untuk menghapus) |
| Password uji akun ESS dummy (ARIEF, FITRI) | Direset di lokal. File ada di `.local/ess-test-password.txt` (0600). |
| `trn_dinas_gl_counter` | Baris `hotel_gl` diisi (D1) |
| Kandidat dummy CAND2026120003 + keluarga "Sari Istri Dummy" (HB04) | `recruitment-parity/tools/candidate-trip-dummy.sql` (baris DELETE untuk undo ada di file) |
| Golden Ticket FITRI | Dibuat lalu dihapus lagi lewat API HRIS (E1) |

---

## Detail perbaikan (Sebelum → Sesudah)

### 11. Trip kandidat wajib dikonfirmasi pembuat trip (keputusan pengguna 09-12-2026)
- **Sebelum (sama dengan app lama, api-hris `eeb1d64f`):** A membuat trip kandidat, OM booking, penawaran langsung `confirmed` atas nama OM, lalu OM bisa langsung issue. Reschedule trip kandidat juga langsung `issuing`. Pembuat trip tidak bisa menjawab (`offer_confirm_requester_or_employee_only`). Endpoint `confirm_dinas_candidate_offer` (OM mencatat jawaban kandidat dengan catatan) ada, tetapi tidak dipakai UI.
- **Sesudah (sama dengan trip karyawan):** OM booking, lalu status "Waiting for requester" (`pending`, `can_issue=false`). A menerima atau menolak di menu Business Trip Request. Kalau ditolak, OM "Book again" dengan penawaran baru. Setelah diterima, OM issue. Penawaran jadwal baru (reschedule) juga menunggu A. `confirm_dinas_candidate_offer` ditolak.
- **Untuk tim:** ini membatalkan keputusan commit Ryuivan `eeb1d64f` di api-hris. Perlu dikabarkan agar api-hris/app lama tidak berbeda arah.

### 14. File tiket pengganti setelah reschedule
- **Sebelum:** issue replacement menyimpan file baru hanya di `file_path` penumpang (tanpa baris `trn_dinas_file`), sehingga tabel tiket hanya menampilkan file tiket lama.
- **Sesudah:** bila `file_path` tidak ada di `ticket_files`, tabel menampilkan "Current ticket" (file baru) lalu file lama dengan akhiran "(earlier)". Tanpa perubahan backend.

### 15. Kartu "Change requested"
- **Sebelum:** FITRI hanya mengubah jam mobil sewa, tetapi kartu OM juga menulis "Passengers changed" (karena `original_values` tidak membawa daftar penumpang).
- **Sesudah:** sama dengan app lama (`ModelDinasRowChange.changes`): penumpang yang diminta dibandingkan dengan penumpang baris sekarang; kartu hanya menulis "Departure: 06 Jan 2027 09:00 → 10:30" dan "Note: …".

### 12–13. Detail lama saat pindah layar; label penumpang kandidat
- **Sebelum:** setelah pemohon menolak di Business Trip Request, layar A&T masih menampilkan "Waiting for requester" sampai tombol refresh diklik. Penumpang kandidat tertulis "TRIP KANDIDAT DUMMY (guest)".
- **Sesudah:** detail dimuat ulang otomatis saat layar dibuka lagi. Label menjadi "(candidate)".

### 5. Lihat file booking/tiket error (`CorsAuth`)
- **Sebelum:** klik file booking atau tiket menghasilkan 502. Log: "Call to undefined method BinaryFileResponse::withHeaders()". Kode ini sudah ada sejak snapshot awal (`8158634`).
- **Sesudah:** `GET dinas_file?type=booked_hotel|issued_transport&id=…` → 200 `application/pdf`.

### 6. Hotel "Waiting for requester" setelah Create rooms
- **Sebelum:** Create rooms membuat booking round (untuk GL). Detail menganggap baris sudah dibooking, sehingga tombol Book hilang dan baris menunggu pemohon.
- **Sesudah:** status booked dihitung dari `booking_at`. Setelah kamar bertipe dan GL dibuat, langkah berikutnya "Book the hotel".

### 7–9. Tampilan detail
- **Sebelum:**
  - tracker langkah dan seksi Rooms terdorong ke kolom kanan yang sempit
  - nomor rute tertimpa teks tracker
  - label file "Booking files · -"
- **Sesudah:**
  - kelas diberi prefix khusus
  - di layar ≤1100 px, tombol baris turun ke bawah teks, kartu antrean ringkas (tanpa subjudul), dan timeline lebih ramping
  - label file tanpa tanggal bila server tidak mengirim tanggal

### D1. GL hotel
- **Sebelum:** `generate_gl_dinas_hotel` → "Hotel GL counter has not been initialized" (`gl_counter_missing`), sehingga booking hotel tidak bisa dimulai.
- **Sesudah (data lokal):** `INSERT trn_dinas_gl_counter (nama='hotel_gl', last_value=0)`. GL pertama: `1/O01-OM/XII/2026`. Untuk production, pastikan baris ini ada; jangan di-reset, karena counter global tidak pernah kembali ke awal.

---

## Matriks pengujian (E2E 09-12-2026, trip **DNS/2026/12/00001**)

ARIEF, Regional, Padang Sidempuan → Medan, round trip 21–24 Des 2026, tiket GA AEG→KNO + hotel Swiss-Belinn Medan.

| # | Langkah | Oleh / lewat | Hasil |
|---|---|---|---|
| 1 | Trip dibuat dan di-approve atasan | ESS API (ARIEF, FITRI) | ✅ Approved |
| 2 | A&T: list, kartu antrean (To book 1), chip "Book transport/Book hotel", pilih trip | UI OM | ✅ |
| 3 | Detail: header, to-do (Book the flight / Create the rooms before booking), timeline rute, kartu baris, tracker | UI OM | ✅ |
| 4 | Create rooms → Edit Room 1 (Room Type Standard) → GL otomatis | UI OM | ✅ (setelah D1). GL `1/O01-OM/XII/2026` |
| 5 | Book flight: Airline GA, Travel Agent Traveloka, Flight GA 185, Order date, 1 PDF | UI OM | ✅ Waiting for requester; file tampil |
| 6 | Book hotel: Order date wajib, 1 PDF | UI OM | ✅ |
| 7 | ARIEF accept tiket | ESS API `dinas_request/transport/confirm` | ✅ HRIS: Ready to issue, kartu To issue 1 |
| 8 | ARIEF reject hotel ("Mohon kamar non-smoking lantai atas") | ESS API | ✅ HRIS: to-do "Book the hotel again" + alasan; kartu Book again 1 |
| 9 | Book again hotel: catatan alasan, "Swiss-Belinn … stays accepted" untuk tiket, file tambahan | UI OM | ✅ `replace_dinas_hotel_offer`, offer_version 2 |
| 10 | ARIEF accept hotel (offer_version 2) | ESS API | ✅ |
| 11 | Issue ticket: validasi kosong (4 pesan app lama) → isi no. tiket, harga "1.850.000", CC CLP, Economy, PDF | UI OM | ✅ Issued, Rp 1.850.000 |
| 12 | Issue booking hotel: SBM-778812, Rp 2.400.000, CC FPS | UI OM | ✅ Issued |
| 13 | Lihat file booking + tiket | UI OM (`dinas_file`) | ✅ setelah perbaikan #5 |
| 14 | Realization: tiket (COA 750.10.10001, catatan) dan hotel (laundry 150.000, 3 malam = Company Charge) | UI OM | ✅ "Realisation saved"; tab Realised berisi 2 baris |
| 15 | Tracker baris: Book ✓ Requester accepts ✓ Issue ✓ Realised ✓ | UI | ✅ |
| 16 | Purchase Report: Tiket 1 (Rp 1.850.000); Hotel 1 (Rp 2.550.000, GL, Company Charge) | UI | ✅ |
| 17 | Dashboard: Spend (issued) Rp 4.400.000 = tiket 1.850.000 + hotel 2.550.000; antrean OM 0 | UI | ✅ |
| 18 | Business Trip Request: detail mode pemohon (Booking progress "1 Issued", tab Trip/Passengers/Transport & Hotel) | UI | ✅ (admin bukan pemohon, jadi aksi pemohon tidak tampil, sesuai aturan) |
| 19 | Tampilan layar sempit (~800 px) | UI | ✅ |
| 20 | Backend `BusinessTripTest` | PHPUnit | ✅ 4 OK |

### Trip kandidat (#11): **DNS/2026/12/00002**

Kandidat dummy CAND2026120003 "TRIP KANDIDAT DUMMY" (MCU fit, dari `recruitment-parity/tools/candidate-trip-dummy.sql`). Pembuat trip = `uatadmin` (juga OM). Penerbangan GA AEG→KNO 28-12-2026 + hotel Swiss-Belinn 28–30 Des.

| # | Langkah | Oleh / lewat | Hasil |
|---|---|---|---|
| K1 | Buat trip kandidat `POST dinas_candidate` | API HRIS (wizard 102 belum ada) | ✅ Approved by OM |
| K2 | OM Book flight (GA 187) | UI A&T | ✅ `pending`, "Waiting for requester", `can_issue=false` (sebelumnya langsung `confirmed`) |
| K3 | OM memanggil `confirm_dinas_candidate_offer` | API | ✅ Ditolak: "A candidate trip is confirmed by its requester in Business Trip Request" |
| K4 | Pembuat trip di Business Trip Request: tombol Reject/Accept tampil | UI | ✅ |
| K5 | Reject dengan alasan "Jam terlalu pagi, minta penerbangan siang" | UI | ✅ "Rejected · book again", alasan tampil di A&T |
| K6 | OM Book again (GA 191, offer_version 2) | UI A&T | ✅ Waiting for requester |
| K7 | Pembuat trip Accept | UI | ✅ Ready to issue; penumpang "(candidate)" |
| K8 | OM Issue ticket 126-2400000002, Rp 1.450.000 | UI A&T | ✅ Issued |
| K9 | Pindah layar A&T ↔ Request tanpa refresh | UI | ✅ data terbaru (#12) |
| K12 | Hotel: Edit Room (Standard) → GL `2/O01-OM/XII/2026` → Book hotel | UI A&T | ✅ `pending`, `can_issue=false` |
| K13 | Pembuat trip Accept hotel | UI Request | ✅ Ready to issue |
| K14 | OM Issue booking SBM-KAND-01, Rp 1.600.000 | UI A&T | ✅ Issued |
| K15 | Pembuat trip mengajukan Reschedule tiket: berangkat 29-12-2026 13:00 + alasan | UI Request (menu ⋯ → Reschedule Transport) | ✅ Request `waiting_om` (trip kandidat tanpa approval atasan, aturan lama tetap) |
| K16 | OM Process: jadwal baru Available, biaya reschedule Rp 250.000 | UI A&T | ✅ status `booking` |
| K17 | OM Book new schedule (GA 193 + file) | UI A&T | ✅ **`waiting_confirmation`, `can_issue=false`** (sebelum perubahan: langsung `issuing`) |
| K18 | Pembuat trip Accept jadwal baru | UI Request | ✅ `issuing`, `confirmed_by` = pembuat trip |
| K19 | OM Issue replacement 126-2400000003 | UI A&T | ✅ Rescheduled: 29 Des 13:00, GA 193, biaya reschedule Rp 250.000 |
| K10 | `DinasCandidateConfirmationTest` (3), `BusinessTripTest` (4) | PHPUnit | ✅ OK |
| K11 | Test Dinas lain | PHPUnit | Gagal yang sama persis sebelum dan sesudah perubahan (dicek dengan `git stash`): `DinasRouteContractTest` 3, `DinasBookingRoundTest` 23 error (FK `mst_biodata` di DB lokal), `DinasDestinationAdjustmentTest` 1, `DinasLocationsLookupTest` 1, `DinasPassportRuleTest` 2, `DinasRequesterKeyActionsTest` 1. Bukan regresi. |
| K20 | Reschedule hotel: validasi (alasan wajib, tanggal di dalam trip) → request 29–30 Des → OM Process (fee Rp 100.000) → Book | UI Request + A&T | ✅ |
| K21 | **Pembuat trip menolak jadwal reschedule hotel** ("Hotel penuh di lantai bawah, minta kamar lain") | UI Request | ✅ kembali `waiting_om`; OM Process lagi → Book again → Accept → Issue replacement SBM-KAND-02 |
| K22 | Realisasi tiket (COA 750.10.10001) dan hotel (laundry 50.000 → 1 malam Personal Charge) | UI A&T Realization | ✅ |
| K23 | Edit realisasi (laundry 75.000 + catatan) | UI | ✅ |
| K24 | Cancel realisasi (dialog "Send this line back…") → baris kembali ke To realise → direalisasi lagi | UI | ✅ |
| K25 | Fee reschedule/refund: validasi "Invalid price" → 275.000 / 0 / catatan | UI | ✅ |
| K26 | Re-Issue tiket: nomor berubah, file tetap | UI | ✅ |
| K27 | File tiket pengganti tampil setelah reschedule (#14) | UI | ✅ setelah perbaikan |
| K28 | Add Family: dialog, daftar dari keluarga kandidat (dummy "Sari Istri Dummy", HB04), validasi wajib | UI A&T (Trip details → Passengers) | ✅ dialog; simpan ditolak "This offer has issued passengers; cancel and rebook" (aturan app lama, lihat Observasi 8) |
| K29 | Cancel Trip kandidat: validasi alasan; trip dengan booking aktif ditolak "Please ask Office Management to cancel all booked or issued transport and hotels first" | UI A&T | ✅ |
| K30 | Close Trip kandidat sebelum tanggal mulai | UI | ✅ tombol nonaktif + tooltip |

### Aksi trip karyawan lain: **DNS/2026/12/00003** (FITRI, dibuat lewat API ESS, Golden Ticket → langsung Approved)

| # | Langkah | Lewat | Hasil |
|---|---|---|---|
| E1 | Golden Ticket FITRI dibuat (agar trip langsung Approved tanpa atasan), lalu dihapus lagi setelah trip dibuat | API HRIS `dinas_golden_ticket` | ✅ chip "Approved (Golden ticket)" |
| E2 | Aturan app lama: ARIEF tidak bisa membuat trip baru selama DNS/2026/12/00001 belum selesai; Finish sebelum tanggal mulai ditolak "Perjalanan dinas belum dimulai" | API ESS | ✅ ditolak sesuai aturan |
| E3 | OM Edit Trip sebelum booking (deskripsi) | UI A&T | ✅ |
| E4 | OM Edit Transport (taksi 11:00 → 12:00 + catatan) | UI | ✅ |
| E5 | OM Cancel Transport: validasi alasan → "Pemohon pakai mobil kantor" | UI | ✅ status Canceled, tetap tampil sebagai riwayat |
| E6 | + Add Transport (Rental car 06-01 09:00) | UI | ✅ |
| E7 | Edit paspor penumpang karyawan (X1234567, 31-12-2030) | UI | ✅ |
| E8 | Add Route: validasi tujuan wajib; rute tanpa tanggal kembali pada trip Round ditolak "return date is required for a round trip"; Edit Route disimpan | UI + API | ✅ |
| E9 | Create rooms → Edit Room → GL `3/O01-OM/XII/2026` → Book flight/rental/hotel | UI | ✅ |
| E10 | FITRI accept 3 penawaran | API ESS | ✅ |
| E11 | **Permintaan perubahan pemohon** (jam rental 09:00 → 10:30): kartu "Change requested" di OM (#15) | API ESS + UI | ✅ |
| E12 | **OM Decline** perubahan dengan alasan | UI | ✅ perubahan ditutup, jam tetap 09:00, pemohon menerima penawaran lagi |
| E13 | Pemohon Withdraw perubahan (validasi `offer_version`, alasan wajib) | API ESS | ✅ |
| E14 | OM **Publish new offer** untuk perubahan → FITRI accept versi 4 | UI + API ESS | ✅ jam 10:30 |
| E15 | Issue tiket, rental, hotel | UI | ✅ Issued |
| E16 | OM **Request Supplier Cancellation** rental → **Reject** ("Vendor tidak menerima pembatalan H-28") | UI | ✅ tetap Issued |
| E17 | Pemohon Request Refund hotel → OM **Complete** tanpa opsi refund | API ESS + UI | ✅ status Refund |
| E18 | Pemohon Request Refund rental → OM Complete (Money, CC CLP, fee 50.000, file) | API ESS + UI | ✅ Refund |
| E19 | Pemohon Request Refund tiket → OM Complete (Money, CC CLP, refund fee "1.150.000", PDF) | API ESS + UI | ✅ `harga_refund`/`biaya_refund` tersimpan, file `dinas_cancellation_file/…` |
| E20 | Export Excel Purchase Report (unduhan dicegat di browser, tidak disimpan) | UI | ✅ xlsx valid, 2 sheet "Tiket" + "Hotel", nama "Laporan Pembelian Tiket 2026-12-01 sd 2026-12-31_09-12-2026.xlsx" |
| E21 | Pemohon membatalkan trip (`dinas_request/cancel`) | API ESS | ⚠️ ditolak "Tetapkan atasan yang berbeda untuk pemohon…": FITRI tidak punya atasan di data lokal (aturan app lama). Alur persetujuan pembatalan belum dites. |

Belum dites untuk trip kandidat: pembuat trip yang bukan OM (hanya ada satu akun login HRIS lokal; aturan bahwa OM yang bukan pembuat trip tidak boleh menjawab dicek di unit test), Add Family yang berhasil disimpan (butuh trip kandidat tanpa tiket issued), Cancel Trip yang berhasil, Close Trip setelah tanggal mulai.

**Belum dites:**
- Sudah dites (K20–K30, E1–E21): pembatalan supplier, reschedule, fee, tolak/terima perubahan pemohon, Edit Trip/Route/Transport/Passenger, Add Family (dialog), Cancel row, Cancel/Close trip kandidat (validasi), Re-Issue, Cancel realisation, Export Excel.
- Masih belum: Add Guest (butuh trip `employee_travels=0`), Cancel Route, Reschedule Approvals dan persetujuan pembatalan trip oleh atasan (butuh pemohon yang punya atasan + login atasan di HRIS), Finish/Close Trip setelah tanggal mulai (tanggal trip uji masih di depan).
- Aksi pemohon dari HRIS untuk trip karyawan: butuh trip yang dibuat oleh user HRIS (wizard 102 belum ada).

## Observasi / menunggu keputusan pengguna
1. **Wizard Create (spec C):** aturan create di hris-backend tertinggal dari api-hris `72a54e7a` (domestic_area National/Regional, `return_date` per tujuan multi trip, kota internasional, `GET kota?area=`). Apakah di-port?
2. ~~Spec B A2~~ **Selesai (keputusan pengguna 09-12):** reschedule trip kandidat diajukan pembuat trip dari menu Business Trip Request, seperti trip karyawan (#11).
3. ~~Spec B A7~~ **Selesai (keputusan pengguna 09-12):** trip kandidat dikonfirmasi pembuat trip, bukan OM, dan tidak terkait portal kandidat. `confirm_dinas_candidate_offer` ditutup (#11).
4. Data lokal tidak punya kota `is_kota_besar=1`, sehingga trip Domestic National selalu ditolak. Uji memakai Regional.
5. Production: pastikan `trn_dinas_gl_counter` berisi `hotel_gl` (D1).
6. Badge jumlah di tab Ticket/Hotel Realization dihitung saat layar dibuka dan saat Refresh, sama seperti controller lama (`total` dari `dinas_realization`). Item yang baru di-issue baru masuk hitungan setelah Refresh. Ini bukan bug.
7. **Edit Trip ditolak setelah ada tiket issued** ("This offer has issued passengers; cancel and rebook"): `offer_signature` memasukkan field header trip. Sama dengan api-hris, jadi ini aturan app lama. Tidak diubah.
8. **Add Family / tambah penumpang ditolak setelah ada tiket issued** dengan pesan yang sama (aturan yang sama dengan #7). Tidak diubah.
9. Tab Realization menulis kandidat sebagai "(guest)", karena API `dinas_realization` hanya mengirim `passenger_type`. Perlu tambahan field di API bila ingin "(candidate)"; belum diubah.
10. Menu "Edit Transport/Hotel" tetap tampil untuk baris yang sudah issued (sama dengan app lama, `access.edit`); server yang menentukan boleh tidaknya.

---

## Lanjutan 10-12-2026: E2E detail mobile ESS → HRIS (trip **DNS/2026/12/00004**)

Pemohon adalah TEGUH (9959542361), karyawan shipping SS09, di **mobile ESS** (simulator iPhone 17). Atasannya EKO (9969863458). OM adalah **om.uji** (FAJAR GUNAWAN DUMMY 9903103121) di **HRIS**. Skema DB tidak berubah.

### Matriks

| # | Langkah | Hasil |
|---|---|---|
| B1 | Mobile: New trip · Myself, form kosong → Next | Validasi "Enter the purpose" muncul ✅ |
| B2–B4 | Mobile: Regional Sumatera Utara, round trip Padang Sidempuan ⇄ Medan 15–18 Des, Garuda AEG→KNO 08:00, hotel Swiss-Belinn 1 kamar 3 malam → Confirm & submit | DNS/2026/12/00004 Pending Superior; approver otomatis EKO ✅ |
| B5 | EKO approve | Approved ✅ |
| B6 | HRIS A&T sebagai om.uji tanpa posisi OM | Read-only "View only… need an active Office Management position" (aturan app lama) ✅ |
| B7 | Slot OM dummy untuk FAJAR (D7) | To-do Book flight + Create rooms ✅ |
| B8–B9 | Book flight: tanpa file → ditolak; GA-180 + file | Menunggu pemohon ✅ |
| B10 | Create rooms → Edit room → Book hotel | GL 4/J05-OM/XII/2026 ✅ |
| B11–B12 | Mobile: Bookings to check → Open booking file → Confirm all | Berhasil setelah BT-1 ✅ |
| B13–B14 | HRIS: Issue ticket (2.150.000) dan Issue booking hotel (1.650.000) | Issued ✅ |
| B15 | Mobile: tab Transport/Hotel | Issued, no. tiket/booking, GL, harga; e-ticket terbuka ✅ |
| B16 | HRIS Realization tiket (COA otomatis) dan hotel (harga final 1,7 jt + laundry 85 rb) | Realisation saved ✅ |
| B17–B18 | Purchase Report + Dashboard | Baris TEGUH tampil; spend bulan ini terisi ✅ |
| B19 | Mobile: Reschedule tiket 08:00 → 09:00 + alasan | `waiting_superior` ✅ |
| B20 | EKO approve reschedule (`PATCH dinas_request/reschedule/decision`) | `waiting_om` ✅ |
| B21 | HRIS: KPI Reschedule = 1 → Process (Available, fee Rp 300.000) | "Reschedule processed" ✅ (setelah BT-3) |
| B22 | HRIS: Book new schedule GA-182 + file | Dialog menampilkan jadwal lama → baru (BT-4); "Reschedule offer booked" ✅ |
| B23 | Mobile: "Booking awaiting your approval" (09:00, fee 300rb) → Confirm | Booking confirmed ✅ |
| B24 | HRIS: Issue replacement (126-7788990012, Rp 1.450.000) | Mobile: kartu "Rescheduled", GA-182 09:00, tiket + file, fee Rp 300.000 ✅ |

### Perbaikan (Sebelum → Sesudah)

| # | Lokasi | Sebelum | Sesudah |
|---|---|---|---|
| BT-1 | Konfigurasi api-employee-self-service | Mobile menampilkan "This file is no longer on the server" untuk file booking/tiket dari HRIS. Penyebabnya, `HRIS_STORAGE_PATH` menunjuk ke `hris-backend/storage/app` (dari `tools/ess-local-env.php`), padahal HRIS menyimpan file di `hris-backend/storage`. | Skrip dan `.env` lokal menunjuk ke `hris-backend/storage` (nilai dikutip karena path berspasi). **Production: `HRIS_STORAGE_PATH` api-ess harus menunjuk ke storage hris-backend (atau storage bersama).** |
| BT-2 | FE `101` dialog Issue hotel | "Upload the ticket file", "Ticket file", "Ticket price" | "booking file" / "Booking price"; tiket tetap "Ticket" |
| BT-3 | FE `100` list Request/A&T | Kartu KPI dan daftar tidak dimuat ulang saat menu dibuka lagi; reschedule yang baru disetujui atasan tetap "0 Reschedule" sampai tombol Refresh diklik. | Daftar dan KPI dimuat ulang diam-diam setiap layar dibuka lagi (`hashchange`). Tab Realization tidak ikut dimuat ulang. |
| BT-4 | FE `101` dialog "Book the new schedule" | Kotak "Requested by the traveller" menampilkan jadwal **lama**. | Kotak menampilkan lama → baru (`after_issue_request.new_dates`), Return, dan alasan reschedule. |

### Perubahan field & kontrak data (tambahan 10-12)
- `PATCH dinas_request/reschedule/decision` wajib membawa `id_round` (putaran booking saat ini). Tanpa `id_round` hasilnya `booking_round_stale`. HRIS `100` (`rsaDecide`) sudah mengirim `{id, id_round, approve, reason}`.
- FE `101` membaca `after_issue_request.new_dates` (`departure_at`/`return_at` atau `check_in`/`check_out`) dan `reason`. Bila ada, `requested_values` dipakai sebagai cadangan.
- Tidak ada perubahan backend HRIS untuk bagian ini.

### Data lokal
- D7 `recruitment-parity/tools/om-dummy.php 9903103121`: slot OM Officer (uji) 578 / trn_posisi 36489 untuk FAJAR. Undo: `--undo`. Skrip diperbaiki: slot milik NIK itu sendiri diambil lebih dulu, sehingga undo tidak menyentuh slot uatadmin 577.

### Observasi
- Realization menampilkan satu baris tiket untuk round trip, sedangkan mobile menampilkan dua kartu (pergi dan pulang) dengan nomor tiket yang sama. Ini sama dengan data app lama.
- Dropdown "All companies" di Dashboard melebar keluar kartu pada panel sempit (kosmetik).
- Mobile: layar detail trip yang sedang terbuka tidak memuat ulang setelah OM bertindak; detail baru terlihat setelah keluar lalu masuk lagi. Repo mobile tidak diubah.
- Belum diuji: Add Guest, Cancel Route, Finish/Close setelah tanggal mulai.

## Lanjutan 10-12-2026 (siang): keputusan pengguna

| # | Perubahan | Repo |
|---|---|---|
| BT-5 | Trip kandidat dikonfirmasi pembuat trip, disamakan ke **api-employee-self-service** (file "Keep in sync") | hris-ess-recruitment |
| BT-6 | Login mobile dengan `notification_id` tidak lagi menghasilkan token tidak valid | api-users-new |
| BT-7 | Mobile ESS naik versi **1.0.2+11** | mobile-employee-self-service-ai |

### Perbaikan (Sebelum → Sesudah)
- **BT-5** Sebelum: hris-backend sudah memakai aturan baru (09-12), tetapi api-ess masih aturan lama (OM mengonfirmasi trip kandidat saat booking). Sesudah: `DinasBookingRoundService` (`confirm_for_candidate` dihapus, `may_confirm` = pembuat trip), `DinasBookingService`, `DinasRescheduleService`, `DinasTripFormatter` sama dengan hris-backend `b0d85b4`. Unit test `DinasCandidateConfirmationTest` disalin; `DinasConfirmersTest` disesuaikan (kandidat dikonfirmasi pembuat trip).
- **BT-6** Sebelum: `LoginController` api-users-new memakai `Crypt::encryptString(notification_id)` sebagai token bila app mobile mengirim `notification_id`. Hasil enkripsi > 100 karakter, sedangkan kolom `hr_master_2026.personal_access_token.token` varchar(100), sehingga token terpotong dan semua request berikutnya "Token Invalid". Sesudah: token selalu `Str::random(60)`. ID perangkat tetap tersimpan di `personal_access_token_details` lewat api-ess (tidak ada yang membaca token terenkripsi itu). **Skema tidak diubah**; diperbaiki di kode.
- **BT-7** `pubspec.yaml` 1.0.2+11, `environment.dart` `appVersion` 1.0.2. `flutter analyze` bersih.

### Perubahan field & kontrak data (untuk developer / AI)
- api-users-new `POST api/login`: isi token tidak lagi turunan `notification_id`; respons dan bentuk `remember_token` (`id|Crypt(token)`) sama.
- api-ess: sama dengan hris-backend `b0d85b4` (lihat #11–13). `confirm(..., $candidate)` tidak lagi punya parameter `$candidate`.

### Test
- Login TEGUH lewat api-users-new dengan `notification_id` 162 karakter → OK, lalu `GET dinas_request` api-ess dengan token itu → OK.
- api-ess `tests/Unit`: 120 OK, 2 gagal `DinasConfigurationSqlTest` (sudah gagal sebelum perubahan).

Skema DB: **tidak berubah**.

## Lanjutan 10-12-2026 (sore): wizard Create trip (employee, guest, candidate)

Spec: `recruitment-parity/specs/spec-bt-C-create.md`. Aturan create **diambil dari api-hris `72a54e7a`** (`~/api-laravel/api-hris`, hanya dibaca), atas persetujuan pengguna 10-12-2026.

| # | Perubahan | Repo |
|---|---|---|
| BT-8 | Wizard Create trip: employee, guest, candidate (`105-hris-bt-create.js`) | frontend |
| BT-9 | Aturan create api-hris: `domestic_area` (National/Regional), kota International harus kota besar, lokasi transport opsional untuk pemohon, `return_date` per tujuan multi trip, tiket pulang ≤ return date, hotel satu provinsi | backend |
| BT-10 | Hak per jenis trip (`create` / `create_for_all` / `create_guest`) + batas Dinas Special Access | backend |
| BT-11 | `GET kota?area=national|regional|international&kode_provinsi=` dan `GET provinsi` terbuka untuk wizard | backend |

### Perbaikan (Sebelum → Sesudah)
- **BT-8** Sebelum: tombol **Create** di Business Trip Request tidak melakukan apa-apa (`window.btCreate` belum ada). Sesudah: panel kanan "New business trip" → pilih jenis (hanya jenis yang diizinkan; satu jenis langsung ke wizard) → langkah Trip / Transport / Hotel / Review (employee & guest) atau Candidate & family / Travel / Review (kandidat). Teks, validasi, dan payload mengikuti spec §1–§3. Setelah sukses: toast "Business trip created", list dimuat ulang, dan trip baru terbuka di panel detail.
- **BT-9** Sebelum (hris-backend): `domestic_area` tidak disimpan; tiket pesawat tanpa bandara ditolak ("origin and destination location are required"); multi trip dengan End date ditolak ("return date is only for a round trip"); tiket pulang harus tepat di hari return date; hotel hanya di kota tujuan. Sesudah: `DinasRuleService` = salinan api-hris (C2 `check_domestic_area`, C3 `check_international_cities`, lokasi opsional kecuali OM, `return_date` multi trip + cek "previous end date", `return_at` ≤ return date, E4 hotel satu provinsi).
- **BT-10** Sebelum: `POST trn_dinas` hanya kunci `create`, semua karyawan aktif bisa dipilih. Sesudah: kunci `create`, `create_for_all`, `create_guest` (salah satu); guest butuh `create_guest` ("You are not allowed to create a guest trip"), employee butuh `create`/`create_for_all` ("You are not allowed to create an employee trip"); tanpa `create_for_all` hanya diri sendiri + Dinas Special Access (`GET dinas_employees` juga disaring).
- **BT-11** Sebelum: `GET provinsi` ditolak proxy Business Trip (404) dan `GET kota` mengabaikan `area` → Regional tidak bisa dipakai, pemilih kota tidak tersaring. Sesudah: `area` didukung (`is_kota_besar` / `tampil_regional`), `GET provinsi` masuk `LOOKUP` proxy.

### Perubahan field & kontrak data (untuk developer / AI)
Backend hris-backend (belum di-commit):
- `app/Services/DinasRuleService.php`: **salinan utuh api-hris `72a54e7a`** (konstanta `NATIONAL`/`REGIONAL`; `check()` menambah `check_domestic_area` dan, saat create, `check_international_cities`; `kota()` mengembalikan `k.*` + `kode_negara`). api-employee-self-service sudah identik (file "Keep in sync"), tidak diubah.
- `app/Http/Controllers/DinasOMCreateController.php`: salinan api-hris (`HEADER` + `domestic_area`; `CREATE_KEY`, `CREATE_FOR_ALL_KEY`, `CREATE_GUEST_KEY`; `creatable_niks()`; cek per jenis di `create_dinas`). **Beda dengan api-hris:** baris `requireDataScope()` dihapus (hris-backend tidak punya `DataScopeGate`), sama seperti Dashboard/Medical.
- `app/Services/AccessKeyService.php` **(baru)**: salinan api-hris (`keys`, `holds_any`, `holders`) + jalur HRIS: bila request internal HRIS (`hris_internal_nik` = NIK), `holds_any` membaca atribut `hris_internal_keys`.
- `app/Http/Controllers/Hris/LegacyModuleController.php`: sub-request diberi atribut `hris_internal_keys` = kunci lama yang dipegang user lewat tombol User Group (`LegacyModuleAccess::keys`). Berlaku juga untuk Medical (tidak ada route Medical yang memakai `holds_any`).
- `app/Http/Controllers/HrMasterController.php::get_kota`: param `area` (`national`/`international` → `aktif=1` + `is_kota_besar=1`; `regional` → `aktif=1` + `tampil_regional=1`; `national`/`regional` juga `domestic`). Bagian `with_kecamatan` api-hris **tidak** disalin (bukan untuk Business Trip).
- `app/Http/Controllers/Hris/BusinessTripController.php`: `LOOKUP` + `GET provinsi`.
- `config/access_routes.php`: `GET kota` + `create`, `create_for_all`, `create_guest`, `om_dinas_reservation.create`, `ess_transport_accommodation.book|edit`; `GET provinsi` + `create`, `create_for_all`, `create_guest`; `POST trn_dinas` = `[create, create_for_all, create_guest]`; `GET dinas_types|dinas_locations|dinas_operators|dinas_hotels|dinas_companies|dinas_employees` + `create_guest`.
- `lang/{en,id}/domain.php`: 8 kunci `dinas_*` baru dari api-hris (area National/Regional/International, "previous end date").
- Peta hak HRIS tidak berubah: `BusinessTripAccess::ACTIONS` sudah memetakan ketiga kunci create ke tombol **Add** menu `/ess_dinas_reservation` dan `om_dinas_reservation.create` ke **Add** `/ess_transport_accommodation`. Akibatnya user dengan Add = `create_for_all` (semua karyawan aktif); pembatasan Special Access hanya berlaku untuk pemanggil ESS/API langsung (ambiguitas #1 spec, rekomendasi dipakai).

Frontend (belum di-commit):
- `prototype/server/105-hris-bt-create.js` **(baru)**, didaftarkan di `scripts/build-hris-server.mjs`. Mengisi `window.btCreate` (dipanggil tombol Create di `100`). Komentar `100` diperbarui (wizard di 105, bukan 102).
- Payload `POST trn_dinas` sesuai spec §2.5: `domestic_area` hanya Domestic; `employee` hanya employee trip; `guests[]` dengan `ref` `guest_N`; `return_date` per tujuan untuk round dan tujuan multi yang bukan kembali ke kota asal; transport `kode_operator_requested` / `operator_requested_text`, lokasi atau teks (`origin_location`/`origin_text`, opsional untuk tipe berlokasi), `is_extra:1`, rental `return_at` = dropoff, bus PP = baris tambahan kedua; hotel `kode_hotel` atau `hotel_lainnya`, `breakfast_requested` hanya bila dipilih.
- Payload `POST dinas_candidate` sesuai spec §3.4, dengan dua keputusan ambiguitas: hotel kandidat lewat `GET dinas_hotels?kode_kota=&kode_candidate=` (bukan `ess_hotel`, #4) dan **paspor keluarga** (`family[].passport_number|passport_expiry`) bisa diisi bila trip International (#6). Lokasi transport kandidat tetap wajib di form (#5, apa adanya).
- Lookup yang dipakai: `dinas_types`, `dinas_employees?text=`, `dinas_companies?text=`, `provinsi?page=1&limit=100&text=` (hanya `INA`), `kota?area=&kode_provinsi=&text=&limit=50` (kandidat: `kota?page=1&limit=30&aktif=1&text=`), `dinas_operators?kode_transport_type=`, `dinas_locations?kode_kota=&kode_location_type=&text=&limit=50`, `dinas_hotels?kode_kota=&nik=`, `dinas_candidates?text=`, `dinas_candidate_family?kode=`.

### Matriks pengujian (E2E di panel browser, user `om.uji`, 10-12-2026)

| # | Skenario | Hasil |
|---|---|---|
| W1 | Create → pilih jenis (Employee/Guest/Candidate, alur chip) | OK |
| W2 | Next tanpa isian → toast "Not complete yet / Choose who travels" | OK |
| W3 | Employee round, Regional SUMUT, PAD → Medan, pesawat GA **tanpa bandara asal** (opsional) + bandara tujuan KNO, rental tambahan (dropoff), hotel partner Swiss-Belinn Medan 2 kamar + sarapan → **DNS/2026/12/00005** | OK; DB: `domestic_area=REGIONAL`, `origin_location NULL`, rental `return_at`, `HT047` 2 kamar, status Waiting Leader, approver = atasan FAJAR |
| W4 | Guest: dialog tamu (validasi Name/KTP/Phone wajib), 2 tamu, "Pick the company that pays…", single trip + estimasi pulang, bus (validasi "Fill in from and to"), tamu per tiket, hotel lain + smoking → **DNS/2026/12/00006** | OK |
| W5 | Multi trip DINDA: Medan → PAD → Huta Padang → Medan, End date per tujuan; validasi "The start date must not be before the end date of the previous destination" dan "A multi trip must end back at Medan"; tujuan pulang tanpa End date; pesawat + 2 bus; 2 hotel (tanggal otomatis per tujuan) → **DNS/2026/12/00007** | OK (sebelum port ditolak server) |
| W6 | Kandidat CAND2026120003 (sudah punya trip → pill "Candidate already has dinas …", hanya "Family only"); validasi family-only, "The family needs an intercity transport"; panel baris transport (Origin/Destination wajib, KNO → AEG, GA) + hotel lain → **DNS/2026/12/00008** | OK, langsung **Approved** |
| W7 | Setelah submit: list dimuat ulang dan detail trip baru terbuka | OK (4 trip) |
| W8 | Mobile/API ESS: `GET dinas_request` DINDA → 00007, TEGUH → 00006 (Pending Superior); atasan `PATCH dinas_request/approve` (FITRI → 00007, EKO → 00006) | OK, keduanya Approved |
| W9 | Server: Regional dengan kota dua provinsi → "A Regional trip stays inside one province…"; National dengan kota non kota besar → "Medan is not on the National list…"; tanpa Add → 403 | OK (`BusinessTripTest`) |

Belum diuji (tidak ada data lokal): trip International (tidak ada kota `is_kota_besar=1`, jadi kartu paspor dan "Guest passports" hanya dicek lewat kode), dialog "All cities are in <provinsi>" (pemilih National kosong), kandidat "Candidate + family" (tidak ada kandidat lain yang lolos MCU dan belum punya trip).

### Test
- `tests/Feature/Hris/BusinessTripTest.php`: 5 OK (baru: `test_the_create_rules_and_lookups_from_api_hris`, dijalankan di proses terpisah karena dalam satu proses PHPUnit koneksi ESS kehilangan baris yang disimpan dalam transaksi create setelah test lain; request nyata tidak terpengaruh). `MedicalEssTest` 2 OK.
- Test lama yang memakai aturan lama disesuaikan ke api-hris: `DinasLocationCityLinkTest` (lokasi kereta tambahan opsional untuk pemohon, wajib untuk OM; 15 OK), `DinasTransportAdjustmentsTest` (9 OK), `DinasOmGoldenTicketTest` (mock `AccessKeyService`, 1 OK). Ketiga file ini identik di api-hris, jadi di api-hris juga masih menguji aturan lama.
- Sudah gagal sebelum perubahan (sama di baseline HEAD): `DinasBookingRoundTest` (23 error), `DinasDestinationAdjustmentTest`, `DinasLocationsLookupTest` (1 error), `DinasPassportRuleTest` (2), `DinasRequesterKeyActionsTest` (1), `DinasEmployeeReadTest` (tidak selesai).

### Data / alat lokal
- `recruitment-parity/tools/hris-user.py`: grup UJI-OM mendapat **Add** di `/ess_dinas_reservation` (agar om.uji bisa membuat trip employee/guest); sudah di-sync.
- `recruitment-parity/tools/hris-api.sh`: variabel `HRIS_SETC=<file>` untuk login lain (mis. `.local/setc-om.uji.js`).
- Trip uji: DNS/2026/12/00005 (FAJAR, Waiting Leader), 00006 (guest, Approved), 00007 (multi DINDA, Approved), 00008 (keluarga kandidat, Approved).

### Observasi
- Karena tiga kunci create sama-sama tombol Add, user HRIS dengan Add selalu bisa memilih semua karyawan aktif. Bila perlu dibedakan (mis. hanya diri sendiri + Special Access), butuh tombol/hak terpisah di User Group (keputusan pengguna).
- Wizard menulis "No superior: the trip will be refused" walau karyawan punya Golden Ticket (sama dengan app lama, ambiguitas #7).

Skema DB: **tidak berubah** (kolom `trn_dinas_new.domestic_area`, `mst_kota.is_kota_besar`, `mst_kota.tampil_regional` sudah ada di DB lokal). Tidak perlu migrate/SQL.

## Lanjutan 10-12-2026 (malam): International dan kandidat + keluarga (data dummy lokal)

Data dummy lokal (izin pengguna, bukan perubahan skema): `recruitment-parity/tools/bt-dummy-intl-kandidat.sql` (ada bagian UNDO).
- `hr_master_2026.mst_kota.is_kota_besar = 1` untuk MEDAN, JAKA, SIN, KLUMPUR (sebelumnya semua kota lokal 0).
- Kandidat CAND2026120005 "KELUARGA KANDIDAT DUMMY" (salinan CAND2026120003, MCU fit, belum punya trip) + istri Rina + anak Dika.

Diuji di UI HRIS (panel browser, user `om.uji`):

| # | Skenario | Hasil |
|---|---|---|
| I1 | Wizard employee, International: pemilih kota hanya 4 kota besar | OK |
| I2 | Langkah Transport: kartu "Passport · <nama>" muncul (International flight) | OK |
| I3 | Next tanpa jam pulang → "Pick the return time"; paspor habis 12-01-2027 (trip s.d. 14-01) → "This passport expires before the trip ends" | OK |
| I4 | Hotel partner Singapura kosong ("Nothing found"): satu-satunya hotel (Marina Bay Sands) di atas batas bintang level GILANG → pakai Other hotel | OK (aturan level) |
| I5 | Submit → **DNS/2026/12/00009** (GILANG WIJAYA DUMMY, Medan → Singapore, International, Waiting Leader); tab Passengers: paspor X1234567 exp. 31 May 2030 | OK |
| I6 | Atasan TEGUH approve (API ESS `PATCH dinas_request/approve`) → tampil di Accommodation & Transport, kartu Book flight KNO → SIN, dialog booking | OK (booking sama dengan trip domestik yang sudah diuji E2E) |
| K1 | Wizard kandidat: CAND2026120005 "Can travel", mode **Candidate + family**, centang istri + anak | OK |
| K2 | International: kolom paspor kandidat + per anggota keluarga; Next tanpa paspor kandidat → "Passport number is required for an international trip" | OK |
| K3 | Travel: pesawat KNO → KUL 20-01-2027 untuk 3 penumpang; Review → Submit → **DNS/2026/12/00010** Approved by OM (otomatis); tab Passengers: Candidate + 2 Family dengan paspor | OK |
| K4 | Kartu daftar trip kandidat tertulis "3 guests" | Diperbaiki (BT-12) |

- **BT-12** Sebelum: kartu daftar Business Trip Request/A&T untuk trip kandidat menulis "N guest(s)", padahal penumpangnya kandidat dan keluarga. Sesudah: FE `100-hris-bt-trip.js` menulis "N traveller(s)" bila trip punya `kode_candidate`; trip tamu tetap "guest(s)". Tanpa perubahan API.
- Observasi (tidak diubah): Review wizard employee tidak menampilkan paspor yang diisi; pemilih kota trip kandidat International menampilkan semua kota (bukan hanya kota besar); trip tetap tersimpan, jadi aturan kota besar International tidak berlaku untuk trip kandidat. Belum dibandingkan dengan app lama.
- Masih belum diuji: dialog "All cities are in <provinsi>" (butuh semua kota besar dalam satu provinsi).

Skema DB: **tidak berubah**.


## Lanjutan 11-12-2026: final test berurutan (mobile → atasan → OM HRIS)

Trip uji **DNS/2026/12/00012** (FITRI di mobile, simulator iPhone 17 → atasan DINDA → `om.uji` di HRIS): submit → approve → book tiket (bandara "Any") + hotel 2 kamar → FITRI tolak 1 booking → Book again → Confirm all → issue tiket + hotel → mobile Issued → realisasi → Purchase Report + Dashboard. Detail per langkah: `TEMUAN-FINAL-TEST-10-12-2026.md` (root) baris E23–E35.

### Perbaikan (Sebelum → Sesudah)

| # | Sebelum | Sesudah |
|---|---|---|
| E24 | A&T HRIS: flight dengan bandara "Any" tampil "Airplane · - → -" | Kota leg + "(any)", mis. "Padang Sidempuan (any) → Medan (any)" |
| E25 | Pemohon boleh memilih bandara "Any", OM bisa Book tanpa bandara; sesudah itu **setiap** edit OM pada trip (hapus kamar, dll.) ditolak "Destination 1 Airplane: origin and destination location are required" | Form Book / Book again meminta bandara/stasiun/pelabuhan yang masih kosong (dipilih dari master sesuai kota leg); server menolak Book tanpa itu dan hanya memeriksa baris yang dibooking |
| E26 | Mobile sheet "Reject this booking?" subjudul "Citilink · - → -" | Kota leg, sama dengan kartu booking |
| E27 | Tombol ikon nonaktif (hapus kamar terakhir) tampak aktif | Pudar + kursor not-allowed |
| E29 | Mobile detail trip tidak bisa ditarik untuk memuat ulang; status tetap "Not issued yet" setelah OM issue | Tarik ke bawah memuat ulang detail |
| E30 | Realise/Edit realisation menolak "1.300.000" ("Use digits only"), padahal Issue menerimanya | Titik/koma ribuan diterima, dikirim digit saja; selain angka → "Invalid price" |
| E34 | Mobile berbahasa Indonesia: badge "Trip Approved", "Thu 24 Dec", "Domestic", "Round trip", "3 days · 2 nights" tetap Inggris | Diterjemahkan: "Perjalanan disetujui", "Kam 24 Des", "Domestik", "Pulang pergi", "3 hari · 2 malam" |

### Perubahan field & kontrak data (untuk developer / AI)

- **API `PATCH book_dinas_transport`** (`DinasOMController::book_row`) dan **`PATCH replace_dinas_transport_offer`** (`DinasLifecycleController::replace_offer`, Book again) menerima field opsional baru `origin_location` dan `destination_location` (kode `mst_transport_location`). Hanya mengisi kolom yang masih kosong di `trn_dinas_transport` (yang sudah terisi tetap diubah lewat Edit). Bila tipe transport memakai lokasi (pesawat/kereta/kapal) dan sesudahnya salah satu masih kosong, atau lokasi tidak sesuai tipe/kota leg → ditolak dengan pesan aturan E1 yang sama seperti edit OM.
- **Service baru:** `DinasBookingService::fill_booking_locations(TrnDinasTransportModel $row, array $input)`; `DinasRuleService::booking_location_refusal($row)` (aturan E1 untuk satu baris, OM = wajib) dan `location_refusal(...)` privat (dipakai juga oleh `check()`; isi aturan tidak berubah, hanya dipindah).
- **FE `101-hris-bt-detail.js`:** `LEGCITY` / `anyCity` (label kota leg untuk bandara kosong); dialog Book dan Book again menampilkan pemilih Origin/Destination location bila baris belum punya lokasi, dikirim sebagai `origin_location` / `destination_location`.
- **FE `100-hris-bt-trip.js`:** form Realise/Edit realisation: `harga` dan `biaya_laundry` divalidasi `/^[\d.,\s]*\d[\d.,\s]*$/`, dikirim `String(v).replace(/[^\d]/g,'')` (body API tetap angka saja). CSS `.bt-ib:disabled`.
- **Mobile ESS:** `DinasBookingCheck.transport(row, fromCity:, toCity:)` (nama kota leg untuk teks booking); `ScreenTripDinasDetail` `onRefresh: c.load`; `tripBadgeText` menerjemahkan badge server (kunci = teks Inggris); `Format.nights(n)` / `Format.days(n)` baru (`helper/format.dart`); `DateFormat` trip menjadi getter agar ikut bahasa aktif; terjemahan baru `Trip Approved`, `@value days`, `HR books it and sends the e-Voucher for you to confirm.`. Test `trip_booking_check_test` disesuaikan (nama booking memakai kota leg).
- Skema DB **tidak berubah**.

### Test

- Backend: `BusinessTripTest` 5 OK; `DinasBookedChangeTest`, `DinasBusinessTripFixesTest`, `DinasCandidate*`, `DinasConfigurationTest`, dll. OK. `DinasBookingRoundTest` (23 error) dan `DinasDestinationAdjustmentTest` (1 error, tabel SQLite `trn_dinas_hotel` tidak ada) **sudah gagal di HEAD sebelum perubahan ini** (dicek dengan mengembalikan 4 file sementara). Belum ada test otomatis khusus `fill_booking_locations`; diverifikasi E2E di UI.
- Mobile: `flutter analyze` bersih, `flutter test` 229 OK (5 skip).

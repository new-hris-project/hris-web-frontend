# QA UAT OM: Business Trip, Accommodation & Transport (15-12-2026)

Sumber: daftar perbaikan dari UAT Office Management (OM). Skema database **tidak berubah**.

## Ringkasan

| No | Permintaan | Status |
|---|---|---|
| 1 | Airport muncul dua kali, cukup sekali | Selesai |
| 2 | Nama airport cukup kode | Selesai (kartu, daftar, realisasi); pemilih bandara OM tetap nama lengkap |
| 3 | Jadwal di baris kedua; Pick up / Drop off | Selesai; label Pick up / Drop off hanya Rental Car |
| 4 | Flight Number dihapus dari form Book | Selesai; nomor lama tetap tampil |
| 5 | Rental Car tanpa Book, langsung Issue | Selesai, termasuk reschedule |
| 6 | Rental Car tanpa Travel Agent dan Booking file | Selesai |

## Sebelum → Sesudah

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Judul kartu pesawat | "Airplane · Soekarno-Hatta → Kualanamu", lalu baris Airport dengan rute yang sama | "Airplane", rute hanya di baris Airport: `CGK → KNO` |
| Jadwal | Satu baris dengan airport | Baris kedua; Rental: Pick up / Drop off, lainnya Departure / Return |
| Form Book pesawat | Ada Flight Number | Tidak ada |
| Alur Rental Car | Book → karyawan accept → Issue | Atasan setuju → Issue; karyawan mendapat notifikasi "Transport issued" |
| Form Issue Rental | Travel Agent, nomor dan file wajib | Provider, harga, Payment Method wajib; nomor dan file opsional; tanpa Travel Agent |
| Reschedule Rental | Process → Book new schedule → accept → Issue replacement | Process → Issue replacement |
| Chip daftar trip | "Book transport (2)" ikut menghitung rental | "Book transport" + "Issue transport" dihitung terpisah |
| Subjudul Issue Replacement | Jadwal lama | Jadwal baru |
| Mobile, form Reschedule Rental | "New departure / return date", catatan "ticket" | "New pickup / dropoff date", catatan rental |
| Mobile, jam pulang saat reschedule (semua transport pulang-pergi) | **Bug:** jam berangkat ikut terkirim sebagai jam pulang (08:00 menjadi 10:00) | Isian "New return time" / "New dropoff time" sendiri; isian awal = jam sekarang |

Transport lain (Taxi, Bus, Train, Ship) dan hotel tidak berubah.

## Uji langsung di layar (DNS/2026/12/00028, EKO, Jakarta ⇄ Medan 28–30 Des)

| # | Langkah | Hasil |
|---|---|---|
| U1 | Pengajuan dari mobile ESS: pesawat pulang-pergi + rental | OK |
| U2 | FITRI menyetujui (lewat API ESS, bukan layar) | OK |
| U3 | HRIS: kartu Airplane, Rental, dan chip daftar | OK |
| U4 | Issue rental tanpa nomor dan file | OK (setelah fix nomor kosong, lihat bawah) |
| U5 | Validasi Issue rental | Hanya Provider, harga, Payment Method |
| U6 | Book pesawat tanpa Flight Number → confirm mobile → Issue tiket | OK; nomor dan file tiket tetap wajib |
| U7 | Notifikasi mobile | Rental: "Transport issued, No action needed"; pesawat: "Confirm or reject the offer" |
| U8 | Reschedule rental ke 30 Des → atasan setuju (API) → Process (fee 50.000) → Issue replacement | OK, tanpa Book dan accept |
| U9 | Reschedule kedua, dropoff 09:00 (form mobile baru) | Terkirim 09:00, tampil di HRIS |
| U10 | Realisasi dua baris sekaligus | OK |
| U11 | Purchase Report | CGK - KNO 2.100.000 dan TRAC 900.000 tampil |
| U12 | Dashboard | Terbuka; antrean Ready to issue 0, tanpa error |

Bug yang ditemukan saat uji: Issue tanpa nomor ditolak "must be scalar values", karena Laravel mengubah isian kosong menjadi null. Sudah diperbaiki.

## Test otomatis

| Test | Hasil |
|---|---|
| hris-backend `DinasRentalDirectIssueTest` (baru) | 5 OK |
| hris-backend `Hris/BusinessTripTest` | 8 OK |
| hris-backend semua `Dinas*Test` | Sama dengan sebelum perubahan (4 error `DinasOmQueueTest` sudah ada sebelumnya) |
| api-employee-self-service, seluruh suite | 733 test, 0 gagal, 3 skip |
| Mobile `flutter analyze` / `flutter test` | Bersih / 232 OK, 5 skip |

## Perubahan field & kontrak data (untuk developer / AI)

- `PATCH issued_dinas_transport_passenger`, khusus `kode_transport_type = RENTAL`: field baru `kode_operator` (provider dari master; `operator_text` untuk isian bebas). `nomor_tiket` dan `files` opsional. Transport lain tetap wajib.
- Pesan sukses Issue rental: "Rental car issued successfully".
- `PATCH` book transport untuk RENTAL ditolak dengan kode `rental_has_no_book_step` (`domain.dinas_rental_has_no_book_step`, en/id).
- Rental yang belum di-issue: antrean OM `ready_to_issue`, state ringkasan `accepted_awaiting_issue`, capability issue aktif tanpa booking atau konfirmasi.
- Reschedule rental: sesudah `process_dinas_reschedule` `available=1`, status langsung `issuing` (melewati `booking` dan `waiting_confirmation`).
- `POST dinas_request/transport/reschedule`: kontrak sama. `return_at` dari mobile kini berisi jam pulang yang sebenarnya.
- Frontend `recForm`: opsi field baru `lf: v => label` (label dinamis).
- Kode server yang sama ada di dua repo: `DinasBookingService`, `DinasBookingRoundService`, `DinasRescheduleService`, `DinasListQueryService`, `DinasTripFormatter`, `DinasNotificationService`. Ubah keduanya bersama.

## Data

Rental trip DNS/2026/12/00027 yang sudah di-Book dibuang atas permintaan pengguna. Cadangan dan `restore.sql`: `recruitment-parity/.local/buang-rental-00027-15-12/` (lokal).

## Observasi (tidak diubah)

- Reschedule kedua menimpa fee reschedule sebelumnya (50.000 menjadi 0), bukan menjumlahkan. Berlaku untuk semua transport dan hotel, dan sudah begitu sebelum perubahan ini. Nilainya bisa dikoreksi lewat menu Fees.
- Judul kartu Rental masih memuat tempat yang sama dengan baris From - To.

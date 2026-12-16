# QA Business Trip: hotel kerja sama (Guarantee Letter) dan hotel voucher, 15-12-2026

Permintaan UAT Office Management, disetujui pengguna. Trip uji: **DNS/2026/12/00029** (ANISA, J05), hotel 1 dari master (HT047 Swiss-Belinn Medan), hotel 2 diketik bebas ("Hotel Uji Voucher Medan").

## Ringkasan

| # | Hal | Sebelum | Sesudah |
|---|---|---|---|
| 1 | Order date | diisi OM di form Book | otomatis = tanggal tombol ditekan (kirim GL atau Book hotel) |
| 2 | Hotel kerja sama (hotel dari master) | Book, pemohon konfirmasi, lalu Issue | OM menekan **Preview / Send GL**; begitu GL terkirim hotel langsung Issued, tanpa konfirmasi pemohon |
| 3 | Harga hotel kerja sama | wajib saat Issue | diisi belakangan dari invoice (**Enter price**), bisa diubah (**Edit price**) sampai direalisasi; Realisasi ditolak selama harga kosong |
| 4 | Guarantee Letter | nomor GL saja, surat dibuat di luar sistem | PDF dibuat sistem sesuai sheet GL (kop + logo perusahaan), bisa di-preview, dikirim ke email hotel, dikirim ulang (Revisi n) |
| 5 | Hotel bukan kerja sama | unggah "Booking file" | unggah **Voucher** saat Book; konfirmasi pemohon dan Issue tetap ada; tidak lagi mendapat nomor GL |
| 6 | Reschedule hotel kerja sama | penawaran baru + konfirmasi | setelah OM menjawab Available, GL tanggal baru dikirim (nomor sama, Revisi n), tanpa konfirmasi; harga diisi lagi |
| 7 | Mobile ESS | file hotel berlabel "Booking" | "Guarantee Letter" (versi terakhir) atau "Voucher"; "Issued booking: Not issued yet" tidak tampil untuk hotel kerja sama |
| 8 | Master Hotel | tanpa email | kolom Email (boleh lebih dari satu, pisahkan koma); level jabatan boleh kosong keduanya (server sudah membolehkan, form menolak) |
| 9 | Bug: kotak cari semua master BT/Medical/Time | tidak mencari (nama aksi `btq` dipakai dua layar) | `btmq`, mencari lagi |
| 10 | Bug: cari di master Hotel dan Transport Location | error server (query lintas database) | memakai `orWhereHrisHas` + `pluck` |

Penanda tangan GL = user yang login. Tanda tangan diunggah sekali lalu diingat; bisa diganti kapan saja.

## Hasil uji

| Uji | Hasil |
|---|---|
| Master Hotel: email salah ditolak, email benar tersimpan; cari nama, kota, kode | OK |
| Preview GL: PDF bertanda PREVIEW, tidak mengubah trip | OK |
| Kirim tanpa tanda tangan ditolak; dengan tanda tangan terkirim | OK. Di uji ini email hanya ditulis ke log, tidak dikirim keluar |
| Email: pengirim nama perusahaan, balasan ke email OM, lampiran PDF | OK (dibaca dari log) |
| Setelah kirim: Issued, order date terisi, harga "After invoice", pemohon mendapat notifikasi | OK |
| Realisasi tanpa harga ditolak; Book/Issue biasa untuk hotel kerja sama ditolak | OK |
| Harga 850.000 lalu diubah 900.000; ubah sesudah realisasi ditolak | OK |
| Kirim ulang GL = Revisi 1 | OK |
| Voucher: tanpa file ditolak, Book, ANISA terima, Issue + harga | OK |
| Reschedule 21 → 20 April: atasan setuju, OM Available, GL Revisi 2 tanggal baru, harga diisi lagi | OK |
| Realisasi dua hotel, Purchase Report (nomor GL, laundry, harga) | OK |
| Mobile ESS iPhone 17: buka Guarantee Letter, Voucher, dan tiket pesawat (trip 00024) | OK |

Test otomatis: hris-backend `DinasPartnerHotelTest` 4 OK (baru), `BusinessTripTest` 8 OK; semua test Dinas lain hasilnya sama dengan kode sebelum perubahan. api-ess 736 test tanpa kegagalan. Mobile: analyze bersih, 232 test OK.

## Perubahan field & kontrak data (untuk developer / AI)

- **Skema DB: 1 kolom baru**, `ess_master_api.mst_hotel.email` varchar(255) NULL. SQL: `hris-ess-recruitment/api-employee-self-service/database/sql/2026_12_15_mst_hotel_email.sql`. **Wajib dijalankan sebelum kode ini dipakai.**
- Aturan hotel kerja sama: baris `trn_dinas_hotel` dengan `kode_hotel` terisi (`DinasBookingService::partner_hotel`).
- Endpoint baru (lewat proxy `hris-api/business-trip/`):
  - `GET dinas_hotel_gl?id=` : isi form GL
  - `POST dinas_hotel_gl_preview` `{id, laundry, no_hp, no_telp?, catatan?, ...}` → `{pdf: base64}`
  - `POST dinas_hotel_gl_send` : sama + `email`, tanda tangan; menerbitkan hotel
  - `PATCH dinas_hotel_price` `{id, id_round, kode_dinas_metode_pembayaran, nomor_booking?, prices:[{id, harga}]}`
- Detail trip, baris hotel: field baru `hotel_kerja_sama` (bool); `capabilities` + `can_send_gl`, `can_resend_gl`, `can_set_price`.
- `dinas_realization` (hotel) + `cover_laundry`. Purchase Report: `cover_laundry` diambil dari GL; tanpa GL tetap aturan lama (3 malam ke atas = perusahaan).
- `ess_hotel` GET/POST/PUT: field `email`.
- Kode penolakan baru: `partner_hotel_uses_gl`, `price_before_realisation`, `price_already_realised` dan lainnya di `lang/*/domain.php`.
- Nomor GL hanya dibuat untuk hotel kerja sama. Format dan penomoran tidak berubah.
- File GL: `booked_dinas_hotel_file/…` (sama dengan file booking). Tanda tangan: `dinas_gl_signature/<NIK>`.
- `Dinas*Service`, `DinasTripFormatter`, `lang/*/domain.php` tetap disamakan antara hris-backend dan api-ess.

## Yang harus disiapkan

- Email tiap hotel kerja sama di master Hotel.
- Letterhead (kop + logo) tiap perusahaan: Recruitment › Configuration › Letterhead & District. Di lokal baru B01 dan J05.
- `MAIL_*` di hris-backend (sudah dipakai email lain).

## Lanjutan 15-12-2026 (malam): voucher diunggah sekali

Keputusan pengguna: voucher setara dengan GL, jadi diunggah hanya di tahap Book. Di tahap Issue voucher hanya dilihat.

| Hal | Sebelum | Sesudah |
|---|---|---|
| Form Issue hotel | wajib unggah "Booking file" lagi | tanpa unggah; voucher dari Book tampil dan bisa dibuka; OM mengisi nomor booking, harga, metode pembayaran |
| Issue replacement (reschedule hotel voucher) | file booking baru wajib saat Issue | tanpa file; voucher baru diunggah saat Book tanggal baru |
| Mobile ESS | "Issued booking: Not issued yet" | baris itu tidak ada; file booking lama tetap tampil untuk trip lama |

Kontrak: `PATCH issued_dinas_hotel_passenger` tidak lagi menolak tanpa `files`/`file` (bila dikirim tetap disimpan). `DinasRescheduleService::stage_issue`: file hanya wajib untuk transport (hris-backend dan api-ess sama). Tiket pesawat dan transport lain tidak berubah. Skema DB tidak berubah.

Uji DNS/2026/12/00030 (NADIA, di layar HRIS): Book dengan voucher, pemohon terima, form Issue tanpa kolom unggah, voucher terbuka, Issue berhasil (VCR-00030, Rp 650.000). Issue replacement tanpa file diuji lewat test otomatis `DinasHotelRescheduleTest`, tidak di layar. Mobile: analyze dan test OK, tidak dibuka ulang di simulator.

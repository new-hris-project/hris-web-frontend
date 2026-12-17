# QA: Form Issue Rental Car (16-12-2026)

Hasil UAT Office Management di Business Trip > Accommodation & Transport. Skema database berubah: 7 kolom baru.

## Ringkasan

| No | Sebelum | Sesudah |
|---|---|---|
| 1 | Tidak ada data mobil dan driver | 5 isian baru, teks bebas, wajib: Car type, Car plate no., Driver name, Driver phone no., Rental email |
| 2 | Rental file (choose files) | Dihapus, diganti Notes (opsional, maksimal 500 karakter) |
| 3 | Rental price wajib | Opsional. Harga harus sudah ada sebelum realisasi |
| 4 | Kartu rental hanya menampilkan tabel penumpang | Data mobil, driver, dan catatan tampil di bawah nama penumpang |
| 5 | Daftar realisasi menampilkan harga kosong sebagai "-" | Label "Price pending"; realisasi massal ditolak sampai harga diisi |
| 6 | Tidak ada biaya tambahan | Aksi "Additional price" di menu titik tiga penumpang rental yang sudah di-issue; form hanya berisi harga. Kolom Additional Price di antara Price dan Status |
| 7 | Harga diketik sebagai angka polos (1500000) | Tampil sebagai "Rp 1.500.000" saat diketik, di semua isian harga Business Trip |

Form yang sama dipakai untuk Issue, Re-Issue, dan Issue replacement (reschedule). Re-Issue terisi data sebelumnya. Penumpang berikutnya di mobil yang sama terisi data penumpang pertama dan tetap bisa diubah. File rental lama masih bisa dibuka.

## Matriks uji

| Uji | Hasil |
|---|---|
| Submit form kosong | Ditolak di layar: Provider, 5 isian baru, dan Payment Method ditandai. Harga, nomor, dan catatan tidak |
| Simpan tanpa harga, trip uji DNS/2026/12/00028 | Berhasil, data tampil di kartu |
| Buka Re-Issue lagi | Semua isian terisi data tersimpan |
| Realisasi tanpa harga (API) | Ditolak |
| Realisasi dengan harga Rp 900.000 (API) | Berhasil |
| Detail trip di API ESS | Data mobil dan driver terkirim |
| Additional price Rp 75.000 di layar (trip 00028) | Tersimpan dan tampil di kolom baru |
| Ketik 1500000, sisipkan dan hapus angka di tengah, lalu simpan (trip 00028) | Format dan posisi kursor benar; tersimpan Rp 1.500.000 |
| Additional price untuk pesawat (API) | Ditolak |
| Purchase Report | Biaya rental = Price + Additional Price, total ikut |
| `BusinessTripTest` / tes Dinas api-ess | 8 OK / 309 tes tanpa gagal |
| `DinasRentalDirectIssueTest` | 6 OK (1 tes baru) |
| 45 file tes Dinas lain | Hasil sama dengan kode sebelum perubahan |

Belum dilihat di layar: Issue replacement sesudah reschedule dan label "Price pending".

## Mobile ESS menampilkan data mobil dan driver (16-12-2026)

Sebelum: pemohon tidak melihat data yang diisi OM. Sesudah: kartu rental di detail trip menampilkan Car type, Car plate no., Driver, Driver phone, Rental email, dan Rental notes sesudah OM issue. Isian kosong tidak tampil. Satu mobil untuk semua penumpang tampil sekali di kartu; mobil berbeda tampil di tiap penumpang. Additional price tampil di bawah Amount bila ada.

| Uji | Hasil |
|---|---|
| Trip tamu 2 orang DNS/2026/12/00040: ANISA ajukan dan RINA setujui (API ESS) | Berhasil, data rental masih kosong |
| OM issue rental penumpang 1 di layar HRIS | Berhasil, harga tampil Rp 900.000 |
| OM issue penumpang 2 tanpa harga | Data mobil terisi otomatis, berhasil |
| Detail trip 00040 di iPhone 17 (ANISA) | Data mobil tampil sekali untuk 2 penumpang |
| Detail trip 00039 di iPhone 17 (1 penumpang, hanya dilihat) | Data mobil tampil |
| `flutter test` / `flutter analyze` modul trip | 235 lolos, 5 dilewati / bersih |

Belum dilihat di layar: mobil berbeda per penumpang (hanya unit test), Additional price, dan teks bahasa Indonesia.

## Perubahan field & kontrak data (untuk developer / AI)

- Tabel `ess_transaction_api.trn_dinas_transport_passenger`, semua NULL: `rental_tipe_mobil` varchar(100), `rental_plat_nomor` varchar(30), `rental_nama_driver` varchar(100), `rental_hp_driver` varchar(50), `rental_email` varchar(100), `rental_catatan` varchar(500). SQL: `api-employee-self-service/database/sql/2026_12_16_rental_car_driver.sql`.
- `PATCH issued_dinas_transport_passenger` untuk `kode_transport_type` RENTAL: 5 field pertama wajib, `rental_catatan` opsional, `harga` boleh kosong (disimpan null). Format email tidak dicek. Transport lain tidak berubah.
- `trn_dinas_detail` (HRIS) dan `dinas_request/detail` (ESS): penumpang rental mendapat 6 field itu.
- Kolom `harga_tambahan` int NULL di tabel yang sama (SQL sama). Disimpan lewat `PATCH dinas_transport_passenger_fee` `{id, harga_tambahan}`: menggantikan nilai lama, '' mengosongkan, hanya RENTAL yang sudah di-issue. Keluar juga di `trn_dinas_detail`, `dinas_request/detail`, dan `GET dinas_realization`.
- `report_dinas_ticket`: `biaya` dan `total_biaya` = harga + harga_tambahan. `dashboard_dinas`: total biaya dan yang belum direalisasi ikut menghitungnya. Daftar realisasi punya kolom Additional. `harga_refund` tetap dihitung dari `harga` saja.
- `recForm` (84): opsi field baru `rp:1` untuk isian rupiah. Nilai di form tetap angka saja, jadi data yang dikirim ke API tidak berubah.
- Field ikut snapshot ronde booking (`DinasBookingRoundService::RENTAL_FIELDS`) dan dikosongkan saat Book again.
- `PATCH dinas_realization` menolak rental tanpa harga (`price_before_realisation`).
- Kode `Dinas*Service` di hris-backend dan api-ess diubah dengan logika yang sama.
- Mobile ESS: `DinasRowPassenger.rental` (`DinasRentalInfo`) membaca 6 field `rental_*` dan `harga_tambahan` dari `GET dinas_request/detail`. API dan skema tidak berubah.

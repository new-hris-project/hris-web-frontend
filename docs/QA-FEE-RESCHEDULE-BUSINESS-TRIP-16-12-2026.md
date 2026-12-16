# QA Fee Reschedule Business Trip (16-12-2026)

## Ringkasan

| Item | Hasil |
|---|---|
| Masalah | Reschedule kedua menimpa fee reschedule pertama di penumpang |
| Keputusan pengguna | Fee dijumlahkan |
| Berlaku untuk | Semua transport dan hotel, HRIS dan mobile ESS |
| Skema DB | Tidak berubah |

## Sebelum → Sesudah

| Kejadian | Fee diisi OM | Sebelum | Sesudah |
|---|---|---|---|
| Reschedule pertama | 50.000 | 50.000 | 50.000 |
| Reschedule kedua | 100.000 | 100.000 | **150.000** |
| Reschedule ketiga, tanpa fee | 0 | 0 | **150.000** |

- Fee bertambah saat semua tiket pengganti sudah di-issue, sama seperti sebelumnya. Reschedule yang ditolak atau Not available tidak menambah fee.
- Fee yang dikoreksi OM lewat menu **Reschedule / refund fees** menjadi dasar penjumlahan berikutnya.
- Teks di form Process Reschedule: "It is added to the reschedule fee of every passenger once all replacements are issued."

## Uji di layar (DNS/2026/12/00028, rental TRAC, user `om.uji`)

Pengajuan EKO dan persetujuan FITRI lewat API ESS; Process dan Issue replacement lewat layar HRIS.

| # | Langkah | Hasil |
|---|---|---|
| F1 | Fee awal penumpang | Rp 0 |
| F2 | Reschedule ke 11:00, fee 50.000, Issue replacement | Tersimpan 50.000 |
| F3 | Reschedule ke 12:00, fee 100.000, Issue replacement | Tampil **Resch. Rp 150.000** |
| F4 | Form Reschedule / Refund Fees | Terisi 150.000 |
| F5 | API ESS detail trip (sumber mobile) | 150.000 |
| F6 | Fee per pengajuan (`trn_dinas_reschedule_request`) | Tetap 50.000 dan 100.000 |

Belum diuji di layar: reschedule kedua untuk pesawat dan hotel (memakai fungsi yang sama; pesawat ada di test otomatis), dan tampilan di mobile ESS.

## Test otomatis

| Test | Hasil |
|---|---|
| `DinasRescheduleTest::test_reschedule_fees_of_one_ticket_add_up` (baru, HRIS dan api-ess) | OK |
| api-employee-self-service, semua test Dinas | 309 test, 0 gagal, 3 skip |
| hris-backend `DinasPartnerHotelTest`, `DinasRentalDirectIssueTest`, `Hris/BusinessTripTest` | 4, 5, dan 8 OK |
| hris-backend `DinasRescheduleTest`, `DinasHotelRescheduleTest` | 8 dan 1 error, sama dengan sebelum perubahan (database test tidak punya tabel `employees`) |

## Observasi

- Data lama tidak diubah. Fee yang sudah tertimpa sebelum perbaikan ini tidak dijumlahkan ulang; OM bisa mengoreksinya lewat menu Reschedule / refund fees.
- Dashboard menjumlahkan fee dari setiap pengajuan, jadi untuk data lama angkanya bisa lebih besar daripada detail trip.

## Perubahan field & kontrak data (untuk developer / AI)

- `trn_dinas_transport_passenger.biaya_reschedule` dan `trn_dinas_hotel_passenger.biaya_reschedule`: kini **total** fee semua reschedule tiket itu, sebelumnya fee reschedule terakhir. Nama, tipe, dan bentuk respons API sama.
- `trn_dinas_reschedule_request.biaya_reschedule`: tetap fee satu pengajuan.
- Kode: `DinasRescheduleService::apply_replacement` di hris-backend dan api-employee-self-service (harus tetap sama).

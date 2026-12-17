# QA format nomor Guarantee Letter (16-12-2026)

Format: `Nomor urut/Kode PT-OM/Bulan Romawi/Tahun`, contoh `22/J05-OM/XII/2026`.

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Kode PT | Inisial perusahaan; kode perusahaan bila inisial kosong | Selalu kode perusahaan pemohon (perusahaan di trip) |
| Bulan dan tahun | Tanggal nomor GL dibuat | Tanggal trip diajukan |
| Nomor di Preview GL | "(dibuat saat dikirim)" | "(nomor urut)/J05-OM/XII/2026", karena nomor urut baru diambil saat kamar disimpan atau GL dikirim |
| Nomor urut dan "OM" | Satu urutan untuk semua perusahaan, tidak pernah mulai dari 1 lagi | Tidak berubah |

Nomor yang sudah terbit (1 sampai 21) tidak diubah. GL revisi tetap memakai nomor yang sama.

## Hasil test

| Uji | Hasil |
|---|---|
| Trip diajukan 31-12-2026, GL dibuat 02-01-2027 | `22/J05-OM/XII/2026` |
| Trip diajukan 01-04-2027 | `23/J05-OM/IV/2027` |
| Data lokal, tanggal pengajuan diubah ke November (transaksi dibatalkan) | Nomor dan PDF `22/J05-OM/XI/2026`; nomor urut terakhir kembali 21 |
| Preview GL trip DNS/2026/12/00039 lewat server 3390 | OK |
| `DinasPartnerHotelTest` HRIS | 5 OK |
| `DinasRefusalCatalogTest`, `DinasRentalDirectIssueTest` HRIS | OK |
| api-ess `--filter Dinas` | 310 test, 0 gagal, 3 dilewati |
| `DinasHotelRescheduleTest`, `DinasBookingRoundTest` HRIS | 1 dan 5 error, sama dengan kode lama |

Belum diuji: Send to hotel sungguhan, karena mengirim email.

## Perubahan field & kontrak data (untuk developer / AI)

- Skema database, endpoint, dan nama field tidak berubah (`no_gl`, `no_gl_urut`).
- `DinasBookingService::gl_number($urut, $trip)` baru, di hris-backend dan api-ess (harus tetap sama). `roman_month()` dihapus.
- Pesan `dinas_company_initials_missing` diganti `dinas_gl_company_missing` (perusahaan trip tidak ada di master).
- `DinasGlService::letter()`: parameter `$no_gl` sekarang wajib teks.

# QA Cek Perjalanan Dinas saat Terminasi (13-12-2026)

Branch `full-api`. Ini menjawab poin "masih terbuka" dari rekan: Termination belum bisa mengecek perdin karena datanya ada di ESS, dan belum ada API untuk itu dari tim Evan.

## Ringkasan

| Hal | Isi |
|---|---|
| Aturan rekan (Re-UAT 13-12) | Catatan modul lain yang tanggalnya setelah tanggal efektif terminasi (cuti, izin, PCN, pelanggaran, lembur, klaim medical) menolak simpan. Business Trip sebelumnya dilewati. |
| Sekarang | Business Trip juga dicek, lewat API ESS (HRIS tidak membaca database ESS) |
| API baru | api-ess `POST hris/trip_rows`; klien HRIS `App\Services\Hris\EssTrips` |
| Kode rekan yang diubah | `TerminationModule::laterRecord()`: satu blok baru sesudah cek lembur, plus komentar |
| Skema DB | **Tidak berubah** |

## Sebelum → Sesudah

| # | Sebelum | Sesudah |
|---|---|---|
| 1 | Terminasi dengan tanggal efektif sebelum trip yang sedang/akan berjalan tetap bisa disimpan | Ditolak: "Business trip DNS/2026/12/00012 of 22-12-2026 to 24-12-2026 (Approved) is after the effective date 20-12-2026. Cancel that trip or close it with the actual return date in Business Trip, or choose a later effective date." |
| 2 | HRIS tidak punya jalan untuk menanyakan trip karyawan ke ESS | api-ess `POST hris/trip_rows` (X-Service-Key, tanpa X-Nik) |

## Aturan

- Trip yang dihitung: karyawan ikut berangkat, yaitu pemohon dengan `employee_travels = 1`, atau penumpang tipe `employee` yang tidak dibatalkan. Trip tamu/kandidat yang hanya dibuat karyawan itu tidak dihitung.
- Hari terakhir trip = `actual_return_date`, kalau kosong `end_date`, kalau kosong `start_date`. Trip menolak terminasi bila hari terakhirnya **setelah** tanggal efektif. Pulang tepat di tanggal efektif boleh.
- Status Canceled dan Rejected tidak dihitung. Pending Superior, Pending OM, Approved dan Finished dihitung. Contoh Finished: trip ditutup dengan tanggal pulang setelah tanggal efektif.
- ESS tidak bisa dihubungi atau menolak: simpan ditolak dengan pesan "The business trips of this employee could not be checked in ESS. Try again later." Data tidak dianggap bersih.
- Server tanpa ESS (`hris_bridge.ess_api_url` atau service key kosong, misalnya test rekan): trip tidak dicek.
- Trip alur lama (`trn_dinas`, pembuatannya sudah ditutup) tidak ikut dicek.

## Matriks test

| # | Skenario | Hasil |
|---|---|---|
| C1 | `POST hris/trip_rows` untuk TEGUH, FITRI, ARIEF, `after` 20-12-2026. Dibanding isi `trn_dinas_new`: 00012 (FITRI, 22–24 Des) dan 00023 (ARIEF, 12–14 Jan) ada. 00001/00003/00014 (Canceled), 00004 (selesai 18 Des) dan 00006 (trip tamu buatan TEGUH, `employee_travels` 0) tidak ada. | OK |
| C2 | `laterRecord` FITRI tanggal efektif 20-12-2026 | ditolak, pesan no. 1 |
| C3 | FITRI 24-12-2026 (hari terakhir trip) dan 28-12-2026 | lolos |
| C4 | URL ESS ke port mati | ditolak "could not be checked in ESS" |
| C5 | URL ESS kosong | lolos tanpa memanggil ESS |
| T1 | `TerminationReUatTest` (milik rekan, tidak diubah) | 5 OK |
| T2 | `TerminationTripCheckTest` baru (ESS dipalsukan `Http::fake`): tolak + isi permintaan (`nik`, `after`, `X-Service-Key`), lolos, ESS gagal / tanpa ESS | 3 OK |
| T3 | api-ess `HrisOnBehalfTest` (daftar rute `hris/*` + `trip_rows`) | 4 OK |

## Observasi

- C2–C5 dijalankan langsung lewat `laterRecord` (tinker), tidak lewat layar, supaya tidak membuat transaksi terminasi uji. Pesan tampil di field Effective Date, seperti catatan modul lain di `laterRecord`.
- Data lokal tidak punya trip dengan penumpang karyawan selain pemohon. Jalur penumpang hanya dicek di kode dan query.

## Perubahan field & kontrak data (untuk developer / AI)

- **api-ess** `POST /api/hris/trip_rows` (middleware `hrisOnBehalf:service`, header `X-Service-Key`, tanpa `X-Nik`). Jawaban JSON tidak terenkripsi.
  - Body: `{ "nik": ["<NIK>", …] (wajib, maks 20000), "after": "Y-m-d" (wajib) }`
  - Jawaban: `{ "success": true, "data": [ { "id", "nik", "start_date", "end_date" (null bila kosong), "last_day", "status" } ] }`
    - `status` ∈ Pending Superior | Pending OM | Approved | Finished
    - `nik` = karyawan yang diminta yang ikut di trip itu
    - urut `start_date`, lalu `id`
  - Controller `App\Http\Controllers\Hris\HrisTripController::rows`.
- **HRIS** `App\Services\Hris\EssTrips`:
  - `ready()`: ESS diset.
  - `after(array $niks, string $date): ?array`: baris di atas. `null` = ESS gagal.
- **HRIS** `TerminationModule::laterRecord()`: blok baru sesudah cek lembur (lihat Aturan).
- Tidak ada perubahan tabel, kolom, field config, atau mapping form.

# QA UAT Medical Claim (16-12-2026)

| # | Temuan UAT | Sebelum | Sesudah | Status |
|---|---|---|---|---|
| 1 | Medical Process: tombol Approve jadi Verify | Tombol, konfirmasi, dan pesan memakai kata "Approve" | "Verify Rp …", dialog "Verify Medical", pesan "Medical claim verified" | Selesai, diuji di layar |
| 2 | Diagnosis / remarks hanya untuk Rawat Jalan dan Rawat Inap | Wajib untuk semua jenis klaim | Frame, Lens, Persalinan Normal, dan Persalinan Caesar tidak menampilkan dan tidak mewajibkan diagnosis (HRIS dan mobile ESS) | Selesai, diuji di layar |
| 3 | Hapus "Pemasangan Gigi Palsu" dari biaya Rawat Jalan | Ada di master Expense (EXP013) | Dihapus dari master, hilang dari HRIS dan mobile | Selesai di lokal; server lain menjalankan SQL di bawah |

## Yang tidak berubah

- Status klaim (Waiting OM, Approved, Rejected), notifikasi ke karyawan, dan nama hak "Approve" di User Group.
- Klaim lama yang sudah punya diagnosis tetap menampilkannya. Kalau kosong, baris Diagnosis di panel HRIS, mobile, dan PDF tidak ditampilkan.

## Perbaikan tambahan

API hapus master Expense tidak mengecek pemakaian di klaim, karena foreign key lintas database sudah dibuang di full-api. Sekarang expense yang dipakai klaim ditolak ("Expense is still used in trn_medical_detail"). Layar master Expense memang tidak punya tombol Delete.

## Matriks test

| Uji | Hasil |
|---|---|
| HRIS New claim (PUTRA), 6 jenis: isian diagnosis tampil | Rawat Jalan dan Rawat Inap saja |
| HRIS lanjut ke Review tanpa diagnosis | Rawat Jalan/Inap ditolak "Diagnosis is required"; 4 jenis lain lanjut |
| HRIS kirim klaim Lens tanpa diagnosis | Tersimpan (klaim uji PUTRA, menunggu atasan) |
| Mobile (iPhone 17, GILANG): Frame dan Rawat Jalan | Diagnosis hanya di Rawat Jalan; gigi palsu tidak ada di Expense detail |
| API ESS Rawat Jalan tanpa diagnosis, Rawat Inap berisi spasi | Ditolak |
| API ESS Rawat Jalan memakai EXP013 | Ditolak |
| API ESS Lens tanpa diagnosis (TEGUH, 2026/12/FL/000008) → atasan setuju → Verify di HRIS | Berhasil |
| Hapus EXP012 yang sudah dipakai klaim | Ditolak |
| SQL hapus dijalankan dua kali (MariaDB) | 1 baris, lalu 0 |
| api-ess test Medical | 25 lolos |
| HRIS `MedicalEssTest` | 2 lolos |
| Mobile `flutter test` / `flutter analyze` folder medical | 232 lolos, 5 dilewati / bersih |

Belum diuji: SQL di MySQL 8.4, dan kirim klaim sampai selesai dari layar mobile (pengiriman diuji lewat API yang sama).

## Perubahan field & kontrak data (untuk developer / AI)

- `GET get_medical_type` (api-ess) dan `GET ess_medical_type` (hris-backend): field baru `butuh_diagnosa` (bool) per jenis.
- Aturannya `MedicalTypeModel::needs_diagnosis()` = `kode_format` `RJ` atau `RI`. Kode di hris-backend dan api-ess harus tetap sama.
- `POST create_medical` (api-ess) dan `POST medical` (hris-backend): `diagnosa` wajib hanya bila `butuh_diagnosa`. Jenis lain menyimpan `''`.
- Mobile lama yang belum diperbarui tetap meminta diagnosis untuk semua jenis; nilainya tetap diterima.
- Skema database tidak berubah. Perubahan data: `api-employee-self-service/database/sql/2026_12_16_hapus_expense_gigi_palsu.sql`. Baris yang masih dipakai klaim atau template tidak dihapus dan ditampilkan di hasil SELECT.

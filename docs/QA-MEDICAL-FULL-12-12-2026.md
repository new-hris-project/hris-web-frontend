# QA Medical full case (full-api, 12-12-2026)

Permintaan user: uji modul Medical sampai klaim disetujui OM di HRIS.
- Klaim keluarga: karyawan laki-laki boleh untuk istri dan anak; karyawan perempuan tidak boleh untuk suami/keluarga.
- Setting template lain.
- OM bisa merevisi klaim.

Lingkungan: full-api lokal, yaitu HRIS :3390/:3389, api-ess :8211, dan login :8210.
- Pengajuan memakai API ESS mobile (`create_medical`, sama dengan yang dikirim app mobile).
- Persetujuan atasan memakai API MSS (`trn_approved` / `trn_rejected`).
- OM memakai layar HRIS Medical Process dengan user uji `om.uji` (panel kanan). Sisa approve OM lewat endpoint yang sama.

## Ringkasan

| Hal | Hasil |
|---|---|
| Aturan pasien (gender, tipe karyawan, anak: umur, menikah, jumlah; persalinan) | Benar setelah 3 perbaikan data keluarga (F1–F3) |
| Klaim → atasan → OM Revise → OM Approve/Reject | Berhasil; mobile melihat hasil revisi, nama pasien, dan approver |
| Saldo setelah approve/reject | Benar; klaim ditolak tidak memotong saldo |
| Setting template (8 variasi) | Benar setelah 4 perbaikan (F4–F7) |
| Bug yang diperbaiki | 7 (F1–F7), semuanya juga ada di kode lama kecuali F1–F3 (khusus full-api) |
| Skema DB | **Tidak berubah** |

## Perbaikan (Sebelum → Sesudah)

| # | Lokasi | Sebelum | Sesudah |
|---|---|---|---|
| F1 | api-ess `HrisCacheSync::details()` (salinan keluarga dari API v1) | Keluarga yang disimpan HRIS baru dengan relasi master (`Spouse`, `Child`) dibuang dari salinan ESS. Akibatnya istri/anak yang ditambah lewat HRIS tidak bisa diklaim di mobile. `nik_karyawan` selalu kosong, dan status nikah tersimpan sebagai nama ("Nikah") | Relasi dipetakan lewat master `family-relations` (`sys_rel`): Spouse → Suami/Istri menurut jenis kelamin anggota (atau kebalikan jenis kelamin karyawan), Child → Anak. `kode_status_pernikahan` = kode master; `nik_karyawan` diisi |
| F2 | hris-backend `Compat\TrnKeluargaModel` | `relasi` = kode mentah (`Spouse`, `Child`) dan status nikah = nama. Aturan template di HRIS (generate saldo, tampilan) tidak mengenali keluarga baru | Sama dengan F1: relasi lama (Istri/Suami/Anak/Ayah/Ibu) + kode status nikah |
| F3 | `TemplateMedicalDetailModel` (api-ess + hris-backend), aturan `anak_belum_menikah` | Status nikah kosong (belum diisi di HRIS) dianggap **menikah**, sehingga semua anak tanpa status ditolak | Kosong = tidak diketahui, tidak ditolak; hanya status menikah yang menolak |
| F4 | hris-backend `Compat\TrnKeluargaModel` id keluarga | id = `employee_details.id`, sedangkan salinan ESS memakai NIK×100+urutan. Klaim yang dibuat di mobile tampil **tanpa nama pasien** di HRIS, dan saldo per orang tidak cocok | id = NIK×100+urutan (sama dengan `HrisCacheSync::rid`), sehingga HRIS menampilkan "ANAK3 EKO DUMMY (Anak)" |
| F5 | api-ess `create_medical` | Klaim tanpa `hari` / `actual_biaya_kamar` (Rawat Jalan, Frame, Lens) gagal: "Terjadi kesalahan saat mengunggah pengobatan" (`Undefined array key "hari"`) | Kedua field opsional (null); Rawat Inap tetap wajib lewat aturan template |
| F6 | hris-backend `save_ess_medical_template` | "All employee types" (Family Claims For kosong) tersimpan sebagai **PMN** (`''` → null oleh `ConvertEmptyStringsToNull`, lalu `?? 'PMN'`) | Field dikirim kosong = semua tipe; PMN hanya bila field tidak dikirim |
| F7 | hris-backend `TemplateMedicalModel::regenerate_karyawan` | Menyimpan template yang sama 2–3 kali di hari yang sama gagal "Medical balance re-generated for 0 employee(s), N failed". Penyebabnya duplikat `uq_saldo_medical_lanjutan` (saldo diganti/ditutup kedua kali) atau `UQ_saldo_medical` (saldo yang sudah ditutup dibuka lagi dengan tanggal mulai sama). Saldo tidak ikut berubah | Baris riwayat yang sudah tercatat tidak ditulis ulang; baris pertama yang berisi data sebelum perubahan pertama dipertahankan, sehingga Unpost tetap kembali ke asal. Saldo tertutup dengan tanggal mulai sama dipakai ulang di tempat, dan pemakaian dari saldo leluhurnya tetap dipotong (dicek: 14.950.000, bukan kembali penuh 15.000.000) |

## Matriks test

### Aturan pasien dan kuitansi (template bawaan: klaim keluarga oleh laki-laki, keluarga hanya PMN, maks 3 anak, umur ≤ 23, anak belum menikah, kuitansi ≤ 14 hari)

| # | Kasus | Harapan | Hasil |
|---|---|---|---|
| P1 | EKO (L, PMN) Rawat Jalan untuk istri | OK | OK |
| P2 | EKO untuk ANAK1 (2010) | OK | OK |
| P3 | EKO untuk ANAK0 (umur 26) | Ditolak | "Anggota keluarga ini tidak memenuhi kriteria" |
| P4 | EKO untuk ANAK2 (menikah) | Ditolak | sama dengan P3 |
| P5 | EKO punya 5 anak terdaftar, `max_anak` 3 | Hanya 3 anak pertama yang memenuhi syarat | `family_ids` = istri, ANAK1, ANAK3, ANAK4 |
| P6 | EKO Persalinan untuk istri (anak ≥ 3) | Ditolak | "Persalinan ditanggung sampai anak ke-3 …" |
| P7 | EKO Persalinan untuk diri sendiri | Ditolak | "… karyawan laki-laki harus untuk istri" |
| P8 | FITRI (P) untuk suami / anak | Ditolak | "… hanya diajukan oleh karyawan laki-laki" |
| P9 | FITRI untuk diri sendiri | OK | OK |
| P10 | DINDA (P, kontrak) untuk suami | Ditolak | "… hanya untuk karyawan permanent" |
| P11 | Kuitansi 20-11 (> 14 hari) | Ditolak | "Usia kuitansi tidak boleh melebihi 14 hari" |
| P12 | Kuitansi masa depan | Ditolak | "Tanggal dokumen tidak boleh di masa depan" |
| P13 | Klaim ganda (tipe, pasien, tanggal sama) | Ditolak | "… sudah diajukan (No. 2026/12/RJ/000007)" |
| P14 | Frame kedua (1 per 36 bulan) | Ditolak | "Batas maksimum 1 klaim pada periode ini" |
| P15 | Frame untuk istri (self only) | Ditolak | "… tidak dapat diklaim untuk anggota keluarga ini" |
| P16 | Rawat Inap tanpa jumlah hari | Ditolak | "Jumlah hari wajib diisi" |
| P17 | Rawat Inap kamar Rp1.000.000/hari > batas Rp850.000 | Prorate 85% | 3.000.000 → 2.550.000 |
| P18 | Expense di luar tipe (EXP002 di Rawat Jalan) | Ditolak | "Biaya EXP002 tidak ditanggung …" |
| P19 | Pemohon menyetujui klaimnya sendiri di MSS | Ditolak | "Hanya atasan karyawan yang dapat memutuskan" |

### Alur atasan → OM (HRIS)

| # | Langkah | Hasil |
|---|---|---|
| A1 | FITRI (atasan EKO) / DINDA (atasan FITRI) approve di MSS | "Medical Berhasil Disetujui", status Waiting OM di HRIS |
| A2 | FITRI reject RJ/000011 dengan alasan | Rejected; tidak muncul di antrean OM |
| A3 | om.uji buka RI/000001: pasien "ANAK3 EKO DUMMY (Anak)", catatan prorate 85%, plafon per orang | Tampil (panel kanan) |
| A4 | Revise RI/000001: 3 hari, kamar Rp800.000 (≤ batas), Rp2.700.000, catatan baru | "Medical revised successfully"; tanpa prorate, kartu Rp2.700.000 |
| A5 | Approve RI/000001 (dialog konfirmasi) | Approved; "Approved this month" naik Rp2.700.000 |
| A6 | Revise RJ/000007: Dokter Umum 300.000 → 250.000 + baris baru Biaya Obat 75.000 | Total Rp325.000; detail tersimpan (2 baris, `updated_by` OM) |
| A7 | Approve RJ/000007 | Approved |
| A8 | Reject RJ/000010 tanpa alasan | "Reason is required" |
| A9 | Reject RJ/000010 dengan alasan | Rejected (KPI Rejected +1) |
| A10 | Mobile (EKO `get_trn_medical`) | Status "Approved by HR"; hari 3, kamar 800.000, klaim 2.700.000; approver atasan dan OM; nama pasien |
| A11 | Saldo EKO setelah approve | Rawat Jalan 10.000.000 − (100.000 + 250.000 + 325.000 + 150.000) = **9.175.000**; Rawat Inap 120.000.000 − 2.700.000 = **117.300.000**; Frame/Lens hilang dari pilihan karena kuota terpakai |

### Variasi setting template (disimpan lewat endpoint layar HRIS `POST ess_medical_template`, lalu dikembalikan)

| # | Setting | Hasil |
|---|---|---|
| S1 | MED-G Rawat Jalan `klaim_keluarga_oleh=semua` | FITRI boleh klaim untuk suami dan anak (OK) |
| S2 | Suami FITRI = karyawan aktif, `pasangan_karyawan=suami` | FITRI ditolak: "Klaim keluarga diajukan oleh suami, karena kedua pasangan merupakan karyawan" |
| S3 | `pasangan_karyawan=istri` | FITRI boleh lagi (OK); `masing_masing` juga boleh |
| S4 | MED-F `tipe_karyawan_keluarga` kosong (semua tipe) | Setelah F6, DINDA (kontrak) lolos aturan tipe; berikutnya ditolak aturan gender, sesuai setting |
| S5 | `min_masa_kerja_bulan=600` | Saldo MT001 ditutup; klaim kuitansi 12-12 ditolak "Saldo pengobatan belum dibuat"; kuitansi 11-12 tetap memakai saldo lama |
| S6 | Batas expense Dokter Umum Rp100.000 `per_claim` | Klaim 160.000 → 100.000 |
| S7 | `max_klaim=1` per 12 bulan | Klaim kedua ditolak "Batas maksimum 1 klaim …" |
| S8 | MED-E `mode_sharing=per_person` | Saldo per pasien yang memenuhi syarat (istri, ANAK1, ANAK3, ANAK4 masing-masing 10 jt; ANAK0/ANAK2 tidak); klaim ANAK1 9,6 jt dari saldonya sendiri |
| S9 | Simpan template berulang (tutup → buka → tutup) | Setelah F7 semua "re-generated", tanpa "failed" |

Semua template (MED-E, MED-F, MED-G) sudah dikembalikan ke setting semula; flag `nik_karyawan` suami FITRI dihapus lagi.

## Observasi (tidak diubah)

- **O1. Pindah pooled → per_person di tengah periode:** pemakaian lama dipotong hanya dari saldo karyawan, sedangkan saldo per anggota keluarga mulai penuh, sehingga total hak periode itu bertambah. Saat kembali ke pooled, saldo menjadi 0 karena pemakaian melebihi plafon. Logika ini sama dengan api-hris lama. **Keputusan pengguna 12-12-2026: dibiarkan (pilihan A)**; pergantian setting dianggap mulai baru.
- **O2.** Saldo yang ditutup karena karyawan tidak lagi memenuhi syarat (S5) tetap mencatat pemakaian klaim yang kuitansinya sesudah tanggal tutup. Perilaku lama, tidak diubah.
- **O3.** Untuk F7, bila saldo yang sama diganti oleh dua sumber berbeda (mis. PCN lalu edit template), baris riwayat pertama yang dipertahankan, sehingga Unpost sumber pertama mengembalikan ke data sebelum keduanya. Sebelumnya kasus ini gagal total.
- **O4.** `MedicalGoldenTicketTest` (api-ess) gagal 3 test **sebelum dan sesudah** perubahan ini (fixture memakai NIK yang tidak ada di salinan HRIS); bukan regresi.

## Hasil test otomatis

- hris-backend: `EssMedicalPullTest` 4 OK, `MedicalAndChangeTest` 3 OK, `MedicalEssTest` 2 OK, `LetterTemplateTest` 10 OK, `TemplateMedicalNationalityTest` 3 OK.
- api-ess `--filter=Medical`: 22 OK, 3 gagal = O4 (sudah gagal sebelumnya).

## Data uji (dummy)

- Keluarga dummy lewat Personal Data Change PDR/2026/0002 (EKO: ANAK0–ANAK4) dan PDR/2026/0003 (FITRI: suami, anak), diapprove dan diposting.
- `employees.manager_employee_id` EKO = FITRI (sebelumnya kosong, sehingga klaim EKO tidak punya atasan).
- `trn_medical` RJ/000004 `id_keluarga` 1627 → 996986345801 (klaim uji lama, mengikuti F4).
- Klaim uji: 2026/12/RJ/000006–000018, RI/000001, FL/000004–000005.

## Perubahan field & kontrak data (untuk developer / AI)

- **Id keluarga (HRIS Compat dan salinan ESS):** `trn_keluarga.id` = `employee_no × 100 + employee_details.sequence` (bila `employee_no` angka ≤ 15 digit, selain itu `CRC32(employee_no) × 100 + sequence`). Berlaku untuk `trn_medical.id_keluarga`, `trn_saldo_medical.id_keluarga`, dan semua tampilan pasien. Id lama `employee_details.id` tidak dipakai lagi. Klaim production lama yang menyimpan id `trn_keluarga` lama tetap perlu pemetaan sekali (usulan QA-FULL-API-MODUL-HRIS bagian 12.1).
- **`relasi` keluarga** (Compat + salinan ESS): selalu nilai lama `Istri` / `Suami` / `Anak` / `Ayah` / `Ibu`, dipetakan dari master `/family_relation` (`sys_rel`). `Spouse` → Istri bila anggota `jk` P, Suami bila L; tanpa `jk`, kebalikan jenis kelamin karyawan.
- **`kode_status_pernikahan` keluarga:** kode master `/status_pernikahan` (mis. MS004), dicocokkan dari kode atau nama; cadangan Single/Married/Widowed → MS001/MS004/MS002. Kosong = tidak diketahui (tidak dianggap menikah).
- **`nik_karyawan` keluarga** di salinan ESS sekarang diisi dari detail HRIS (dipakai aturan `pasangan_karyawan` dan `anak_tidak_bekerja`).
- **`create_medical`** (api-ess): `hari` dan `actual_biaya_kamar` opsional (null bila tidak dikirim).
- **`POST ess_medical_template`** (HRIS): `detail[].tipe_karyawan_keluarga` dikirim kosong/null = semua tipe (tersimpan NULL); field tidak dikirim = `PMN` (bawaan lama).
- **Re-generate saldo** (`trn_saldo_medical_lanjutan`): pasangan (`id_saldo_lama`, `id_saldo_baru`) yang sudah ada tidak ditulis ulang; saldo tertutup (`exp_date < start_date`) dengan `start_date` sama dipakai ulang di tempat.
- Tidak ada endpoint, kolom, atau tabel baru. **Skema DB tidak berubah.**

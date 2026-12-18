# QA lanjutan full test (17-12-2026)

Lanjutan dari `QA-FULL-TEST-17-12-2026.md`: test lama yang gagal, PTK Rule yang tidak berpengaruh, dan tiga keputusan pengguna.

Skema database: **tidak berubah**. Tidak ada file SQL. `.env` tidak berubah.

## 1. Ringkasan

| # | Bagian | Sebelum | Sesudah |
|---|---|---|---|
| L-1 | PTK Rule | Setting di HRIS tidak berpengaruh. Portal dan api-ess membaca tabel `mst_talent_request_rule` yang kosong, jadi semua perusahaan memakai bawaan 2 penyetuju / 2 tingkat / level E | Dibaca dari HRIS (API v1 `ptk-rules`) saat PTK dibuat |
| L-2 | Medical Process | Karyawan tidak diberi tahu saat OM menyetujui, menolak, atau mengoreksi klaim | Notifikasi ESS (kotak masuk, push, email) berisi nominal atau alasan |
| L-3 | Form C&B (hanya data lokal tim Evan, jangan diterapkan di database lain) | Makan masuk komponen Bantuan Transport, Transportasi masuk Bantuan Uang Makan, THR ke kode yang tidak ada (I57) | I27, I25, T01 |
| L-4 | Test Business Trip lama (hris-backend) | Gagal karena test masih memakai tabel dan aturan lama; fiturnya tidak rusak | Test disesuaikan, semua lolos |
| L-5 | 8 test contoh portal (`ExampleApiTest`) | Menguji `/api/example` yang tidak ada | Diganti `TokenApiTest` (token login, kunci HRIS, enkripsi) |
| L-6 | Data kandidat setelah dikirim ke HRIS | - | Dicek: mobile ESS tidak bisa mengubahnya. HRIS mengikuti alur yang ada |

## 2. Mengapa PTK Rule terlewat di full test

Layarnya menyimpan dan menampilkan data dengan benar, dan full test hanya memeriksa itu. Yang tidak diperiksa: apakah setting yang disimpan dipakai oleh portal dan ESS. Dulu LegacySync meneruskan data ini ke tabel lama; sejak LegacySync dimatikan tidak ada yang meneruskan.

Pemeriksaan tambahan: semua tabel setting yang kosong tetapi dibaca kode, koleksi master HRIS yang tidak punya pembaca, dan kolom setting yang tidak punya pembaca. Hanya PTK Rule yang terputus.

## 3. Hasil test

| Test | Hasil |
|---|---|
| PTK dari ESS (RINA, level D, J05) | Boleh mengajukan (dulu minimal level E). PTK2026120015 mendapat 2 penyetuju (EKO, FITRI) |
| Ubah Approvers Needed J05 2 -> 1 di layar | Portal dan api-ess langsung membaca 1; PTK2026120015 tetap 2. Sudah dikembalikan ke 2 |
| PTK2026120015 | Dibatalkan oleh EKO setelah selesai diuji |
| Slot 396 (Crewing) | Sebelum: hanya FITRI. Sesudah: EKO lalu FITRI |
| Klaim 2026/12/RJ/000032 di-Verify di layar | Kotak masuk TEGUH: "disetujui ..., dibayar Rp 75.000" |
| Klaim 000033 di-Revise 75.000 -> 60.000 | "dikoreksi ..., total menjadi Rp 60.000" |
| Klaim 000034 ditolak | "ditolak ...", "Alasan: Kwitansi tidak terbaca" |
| Generator C&B Proposal untuk CAND2026120018 | Transport = I25, Makan = I27, THR = T01. Proposal tidak disimpan (dibuat pengguna) |
| Suite api-ess | 751 test, 0 gagal, 3 dilewati |
| Suite portal | 148 test, 0 gagal |
| hris-backend: Dinas*, CheckAccess, Medical, Business Trip, Recruitment Portal | 0 gagal |

Isi notifikasi dibaca lewat API kotak masuk ESS. Push ke HP dan email tidak dilihat langsung.

## 4. Perubahan field & kontrak data (untuk developer / AI)

- **api-ess `POST hris/medical_decided`** (baru, `X-Service-Key`): `{id, event: approved|rejected|revised, by}`. Ditolak bila status klaim tidak sesuai `event`. Dipanggil hris-backend `App\Services\MedicalDecisionNotice` sesudah `approved_medical`, `rejected_medical`, `revise_medical`; gagal kirim hanya dicatat di log. Pasang api-ess sebelum atau bersamaan dengan hris-backend.
- **PTK Rule**: `App\Support\TalentRequestRule::forCompany()` di portal dan api-ess menggantikan `TalentRequestRuleModel` (dihapus). Sumber: v1 `masters-bundle?names=ptk-rules&codes=<perusahaan>`, field `approvers_needed`, `levels_above_requester`, `lowest_requester_group`. Tanpa aturan aktif = 2/2/E. Grup yang tidak dikenal (misalnya `MGR` lama) = E. HRIS tidak terjangkau = pembuatan PTK gagal, tidak memakai angka bawaan. PTK lama memakai `jumlah_approver` miliknya.
- **Komponen gaji Form C&B:** data rekan yang benar (keputusan pengguna 17-12-2026). Jangan menjalankan SQL komponen gaji apa pun dari tim Evan; file yang sempat ada di commit `48f071b` sudah dihapus.

## 5. Observasi (belum diubah)

- 90 perusahaan masih memakai Lowest Requester Group `MGR`, yang tidak ada di master. Dibaca sebagai E.
- Komponen I19 Tunjangan Jabatan dan I71 Tunjangan Pulsa, yang dipakai Form C&B, berstatus Inactive di master HRIS.
- Batas hari pinjam cuti (`ess_master_api.mst_setting_cuti.max_pinjam_cuti`) dipakai ESS, tetapi tidak ada layar HRIS untuk mengubahnya.
- Form Template: isian Profile Form dan Application Form di web-career ditulis di kode, jadi perubahan label/wajib di Form Template tidak tampil ke kandidat. Yang mengikuti template hanya baris Form C&B.

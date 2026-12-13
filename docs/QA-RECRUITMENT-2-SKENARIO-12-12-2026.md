# QA Recruitment: 2 skenario sampai New Employee (full-api, 12-12-2026)

Lingkungan: full-api lokal (HRIS 3390/3389, portal 8212, login kandidat 8125, web-career 3010, psikotes 8213/8132, api-ess 8211).
User uji: `hrrec.uji` (recruiter), `payroll.uji` (C&B/payroll, Pass Onboarding), `uatadmin` (VP HR, C&B Approval).

## Ringkasan

| # | Skenario | Kandidat | Hasil |
|---|---|---|---|
| A | Melamar lewat web-career → PKWTT (Probation) | CAND2026120009 · PELAMAR WEB SATU · PTK2026120007 | Lulus semua tahap, Pass Onboarding → **New Employee #949 Open** |
| B | Manual Input HRIS → akun ke email kandidat → isi web-career → PKWT | CAND2026120010 · KANDIDAT MANUAL DUA · PTK2026120008 | Lulus semua tahap, Pass Onboarding → **New Employee #948 Open** |

Perbaikan: 6 (portal 3, frontend 3). Skema DB: **tidak berubah**.

## File yang diunduh dan diperiksa (`hasil-uji-recruitment-12-12-2026/` (root hris remake, tidak di-commit))

Semua tombol Download / View CV / View file di tahap Profile, Documents (11 dokumen), MCU, Offering, Psychotest dan Onboarding dicoba. Semuanya berhasil, dan isi file sesuai data.

| File | Isi yang dicek |
|---|---|
| `Offering-Letter-CAND2026120009.pdf` / `…10.pdf` | posisi, gaji, tunjangan dari proposal C&B yang disetujui |
| `Surat-MCU-CAND2026120009.pdf` / `…10.pdf` | klinik, jadwal, penanda tangan |
| `Psikotes-CAND…xlsx`, `Report-CFIT-PAPI-CAND…pdf` | hasil bypass, laporan CFIT dan PAPI |
| `PKWT-CAND2026120010.pdf` | PKWT/J05/2026/0002, KTP …0001, alamat Jl. Uji Manual No. 2, 12-12-2026 s.d. 11-12-2027, gaji 5,6 jt, Prestasi 600 rb |
| `PKWTT-CAND2026120009.pdf` | PKWTT/J05/2026/0002, KTP …0009, alamat Kebon Jeruk, mulai 12-12-2026, Crewing/OFFICER,ASISTEN, atasan EKO, gaji 6,7 jt, Prestasi 800 rb |

## New Employee hasil Pass Onboarding (dicek lewat `GET hris-api/new-employees/{id}`)

| Bagian | #948 (B, PKWT) | #949 (A, PKWTT) |
|---|---|---|
| Status | Open | Open |
| Profil | MS004, AG005, lahir BDG, PoH JABAR, CON 12-12-2026 s.d. 11-12-2027 | MS001, AG003, lahir JAKBAR, PBT 12-12-2026 s.d. 11-03-2027 |
| Penempatan | J05 / OF01-03 / 770301040000000 / JD000786 / C3 | sama |
| Gaji | TGUJI I01 5,6 jt, I25, I27, I31 | TGUJI I01 6,7 jt, I25, I27, I31 |
| Bank | MANDIRI | BCA |
| Pajak | TK/0, UMUM, KPP 025.6-6050 | K/1, UMUM, KPP 025.6-6050 |
| BPJS Kes / TK | BK001 J05-0001 / ESTATE 12345678 | sama, + nomor KPJ |
| Last SPT | kosong (tidak ada data) | 30-11-2026, 30 jt / 900 rb |
| Keluarga | Spouse + Child (kes Yes) | Father (kes Yes) + Mother |
| Pendidikan, kartu identitas (KTP + KK), kontak darurat, pengalaman kerja | terisi | terisi |

## Perbaikan (Sebelum → Sesudah)

1. **Status nikah keluarga ke HRIS (portal).** Sebelum: pasangan dikirim dengan kode `SP001`, yang tidak ada di master HRIS, sehingga HRIS menolak bagian keluarga. Sesudah: `TrnCandidateFamilyModel::marriedCode()`/`maritalCode()` memakai kode master "Nikah", dan `HrisTransfer` mengirimkannya.
2. **Pihak kedua di surat PKWT/PKWTT (portal).** Sebelum: surat memakai NIK dan alamat dari profil kandidat, sedangkan HRIS menerima data KTP, jadi keduanya bisa berbeda. Sesudah: `OnboardingController::letterContent()` memakai data dokumen KTP yang sudah disetujui lebih dulu (NIK, nama, jenis kelamin, tempat dan tanggal lahir, agama, alamat KTP). Kalau dokumen tidak ada, surat memakai profil.
3. **Pass Onboarding diblok bila Confirmation Data belum lengkap (FE 94, permintaan pengguna).** Sebelum: tombol Pass langsung membuka dialog konfirmasi (server baru menolak setelah dikirim). Sesudah: `ACT.obpass` memuat `onboardings/{id}/hris-preview` dulu. Pass ditolak bila salah satu berlaku: cek HRIS tidak jalan, HRIS menolak satu bagian, ada data wajib yang kosong, ada `problem`, atau ada pemblokir. Panel Confirmation Data lalu terbuka di bagian yang bermasalah, dengan toast berisi alasannya. Diuji dengan 5 kasus (ditolak, kosong, cek tidak jalan, pemblokir, lengkap); hanya kasus lengkap yang membuka dialog Pass.
4. **Kolom tabel kandidat di Recruitment Process (FE 86).** Sebelum: kode kandidat menimpa kolom STEP, dan tombol "Open Onboarding" terpotong. Sesudah: sel grid memakai `min-width:0`, kolom Action selebar tombolnya, kode kandidat tampil di baris sendiri, dan avatar disembunyikan bila kartu sempit (container query).
5. **Daftar C&B Approval tidak diperbarui (FE 95).** Sebelum: daftar dan jumlah per tab tetap data lama saat menu dibuka lagi. Sesudah: daftar dimuat ulang sekali setiap kali menu dibuka lagi (pola BT-3), dan tidak dimuat ganda.
6. **Duplicate/ubah C&B setelah Offering Passed (portal).** Sebelum: `waitingGate` hanya mengunci selama offering masih Open, sehingga Duplicate tetap membuat versi baru setelah Offering Passed. Ini melanggar aturan pengguna bahwa versi yang sudah disetujui kandidat tidak boleh di-cancel atau di-duplicate. Sesudah: offering Passed juga mengunci, dengan pesan 409 "…the offering is passed, so the numbers cannot change any more." Diuji pada A (v3) dan B (v1): keduanya 409.

## Data uji yang dibetulkan (data saja)

- A: Formal Education ditolak HRIS karena institusi diketik "Lainnya". Diganti lewat CPDC › Edit Data menjadi I0102 Universitas Tarumanegara (sesuai pesan sistem).
- A: KTP dummy kebetulan sama dengan New Employee lain. `no_identitas` serta data dokumen KTP/NPWP diganti ke `3174015405960009`.

## Observasi (belum diubah, perlu keputusan)

1. Pemetaan Form C&B → komponen gaji tertukar: makan → I25 (Bantuan Transport), transport → I27 (Bantuan Uang Makan). Pemetaan ini ada di data `mst_recruitment_form_field.kode_komponen_gaji` dan sama dengan `main`.
2. A berstatus Belum Nikah, tetapi PTKP K/1 diambil dari proposal C&B.
3. Judul dialog hasil generate menampilkan "PKWTT Result", juga untuk PKWT.
4. Dialog upload KTP oleh HR tidak terisi dari profil (hanya tempat lahir).
5. Dokumen yang sudah Approved tidak bisa dikoreksi dari layar.
6. Pengalaman kerja yang masih berjalan dikirim dengan tanggal akhir = hari ini.
7. Surat PKWTT untuk karyawan Probation tidak menyebut masa percobaan.
8. Submit Cost tanpa dialog konfirmasi.
9. Temuan lain dari sesi yang sama: pemilih PTK di Manual Input menampilkan alias slot; Save Manual Input tanpa CV tidak memberi pesan; halaman step tidak memuat ulang; pilihan relasi keluarga berisi Atasan/Rekan kerja/Teman; nama file laporan MCU; teks upload HR; combobox web-career (mis. pencarian bank "BCA"); sapaan; "No image".

## Perubahan field & kontrak data (untuk developer / AI)

- Portal → HRIS, bagian keluarga: `kode_status_pernikahan` anggota keluarga = kode master status nikah HRIS untuk "Nikah" (`TrnCandidateFamilyModel::maritalCode()`), bukan `SP001`.
- Portal `GET onboardings/{id}/letter` (isi surat PKWT/PKWTT): `pihak_kedua.{nama, jenis_kelamin, tempat_lahir, tanggal_lahir, agama, alamat_ktp, no_ktp}` diambil dari data dokumen KTP yang disetujui. Kalau tidak ada, dari profil kandidat.
- `App\Support\HrisTransfer::documentData()` sekarang `public static` (dipakai `OnboardingController`).
- Portal `POST candidates/{kode}/cnb-proposals` (store), `…/{versi}/duplicate`, `…/{versi}/submit`: 409 juga ketika offering kandidat sudah Passed dengan versi yang disetujui kandidat.
- FE 94 `ACT.obpass`: memanggil `GET onboardings/{id}/hris-preview` sebelum dialog Pass, dan memakai field `hris_check.{ran,ok,message}`, `missing[]`, `problem`, serta pemblokir.
- Tidak ada perubahan tabel atau kolom, dan tidak perlu migrate/SQL.

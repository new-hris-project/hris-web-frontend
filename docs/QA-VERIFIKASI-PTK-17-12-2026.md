# QA Verifikasi PTK per lokasi (17-12-2026)

PTK dari lokasi tertentu kini diverifikasi dulu sebelum masuk ke OD. Siapa yang memverifikasi diatur per lokasi di HRIS, dan verifikasinya dilakukan di MSS mobile.

| | Alur |
|---|---|
| Sebelum | Pemohon → atasan approve (MSS) → OD verifikasi (HRIS) → recruiter |
| Sesudah, lokasi ada di setting | Pemohon → atasan approve (MSS) → **verifikasi (MSS)** → OD verifikasi (HRIS) → recruiter |
| Sesudah, lokasi tidak ada di setting | Sama seperti sebelumnya |

**Skema berubah:** 5 kolom baru di `talent_recruitment_api.trn_talent_request`. Tidak ada tabel baru.

## Aturan

1. Verifikasi dibuka setelah semua atasan yang dibutuhkan menyetujui. OD baru bisa memutuskan sesudahnya.
2. Satu lokasi boleh punya beberapa verifikator. Satu orang saja cukup.
3. Perlu atau tidaknya verifikasi ditetapkan saat PTK dibuat. Orangnya selalu mengikuti setting terbaru.
4. Atasan yang juga verifikator lokasi itu cukup approve satu kali.
5. Bila pemohon sendiri adalah verifikator lokasinya, PTK langsung ke OD setelah atasan.
6. Menolak wajib memberi alasan minimal 5 karakter, dan PTK selesai (Rejected).
7. PTK yang sudah ada sebelum perubahan ini tidak berubah.

## Layar

| Layar | Perubahan |
|---|---|
| HRIS, Recruitment > Configuration > **PTK Verification** (baru) | Daftar Location + Verified By. Isiannya hanya lokasi dan karyawan, satu baris per orang |
| HRIS, Employee Request (PTK) | Kartu dan chip Waiting verification, chip Rejected at Verification, keterangan di panel, langkah verifikasi di Approval dan di detail |
| HRIS, Recruitment Process | Label status baru |
| Mobile ESS, MSS Approvals | PTK yang menunggu verifikasi muncul untuk verifikator, dengan tombol Verify dan Reject |
| Mobile ESS, detail PTK | Langkah verifikasi di Approval tracker |

Notifikasi (aplikasi dan email): verifikator saat gilirannya; pemohon dan atasan saat diverifikasi atau ditolak. Alasan penolakan ikut tertulis.

## Perubahan field & kontrak data (untuk developer / AI)

### Kolom baru `talent_recruitment_api.trn_talent_request`

| Kolom | Tipe | Isi |
|---|---|---|
| `verified_required` | TINYINT(1) NOT NULL DEFAULT 0 | 1 = PTK butuh verifikasi |
| `verified_status` | VARCHAR(10) NULL | `verified`, `rejected`, atau kosong |
| `verified_at` | DATETIME NULL | Waktu keputusan |
| `verified_by` | VARCHAR(20) NULL | NIK yang memutuskan |
| `verified_catatan` | TEXT NULL | Alasan penolakan |

SQL: `hris-ess-recruitment/api-employee-self-service/database/sql/2026_12_17_ptk_verifikasi.sql` (aman dijalankan ulang).

### HRIS

- Koleksi master baru `/ptk_verification` di `master_records`: `kode_lokasi`, `nik`, dan status. Kunci unik: lokasi + NIK.
- API v1: koleksi `ptk-verifiers` di `masters/{nama}` dan `masters-bundle`. Yang berstatus Inactive diabaikan oleh aplikasi.
- Hak akses layar: menu `/ptk_verification` di User Group.

### api-employee-self-service

- `POST talent_request` mengisi `verified_required`.
- Respons PTK mendapat `verification` (`null` bila tidak butuh): `status` (`not_yet`, `waiting`, `verified`, `rejected`), `nama`, dan `verifiers`. Ada juga `can_verify`.
- `PUT talent_request/{kode}/approve` dan `/cancel` dipakai juga oleh verifikator. `catatan` wajib saat verifikator menolak.
- `state` tetap `pending` sampai PTK diverifikasi.

### api-portal-recruitment

- Status PTK baru: `waiting_verification` dan `rejected_verification`. Ringkasan mendapat `waiting_verification`.
- `od-verify` dan `od-reject` ditolak (`not_waiting_od`) selama verifikasi belum selesai.
- SLA dan dashboard menghitung tanggal approve dari waktu verifikasi bila ada.

Aturan `App\Support\TalentRequestVerifier` ada di api-ess dan portal. Ubah keduanya bersamaan.

## Uji di layar dan API

PTK uji memakai slot Crewing di Shipping Jakarta Office (OF01-03). Pemohon RINA, atasan EKO dan FITRI, verifikator NADIA. Kolom "Cara" membedakan yang dilihat di layar dan yang dicek lewat API.

| No | Kasus | Cara | Hasil |
|---|---|---|---|
| V1 | Tambah, cari, dan hapus verifikator di PTK Verification | Layar | OK |
| V2 | PTK2026120016: atasan approve, NADIA Verify, OD Verify | Layar | OK, status Approved dan siap diberi recruiter |
| V3 | PTK2026120017: NADIA Reject; alasan kosong dan 3 huruf ditolak | Layar | OK, alasan tampil di HRIS dan mobile |
| V4 | PTK2026120018: EKO atasan dan verifikator, approve terakhir | Layar | OK, satu kali approve langsung ke OD |
| V5 | PTK2026120019: sama, tetapi EKO approve lebih dulu | API | OK, terverifikasi atas nama EKO setelah FITRI approve |
| V6 | PTK2026120020: pemohon EKO adalah verifikator | API | OK, langsung ke OD |
| V7 | PTK2026120021: verifikator dinonaktifkan setelah PTK menunggu | Layar | OK, HRIS menulis "No verifier is set for this location" |
| V8 | PTK2026120022: lokasi tidak ada di setting | API | OK, tanpa verifikasi |
| V9 | Verifikator memutuskan sebelum atasan selesai, atau setelah diputuskan | API | Ditolak dengan pesan |
| V10 | Atasan membatalkan setelah semua atasan approve | API | Ditolak, "menunggu verifikasi" |
| V11 | OD Verify saat PTK masih menunggu verifikasi | API | Ditolak |
| V12 | Notifikasi Verified, Rejected, dan Verified by OD | Layar (akun EKO) | OK |
| V13 | Recruitment Process dan Dashboard | Layar | Terbuka, tanpa error |

Perbaikan selama pengujian:

- Nama verifikator kosong di daftar setting → diisi dari data karyawan, dan pencarian nama berfungsi.
- Waktu "Approved" di mobile memakai approve atasan terakhir → memakai waktu verifikasi.
- Detail PTK mobile: judul "Scope of work" → "Tasks and responsibilities", sama dengan nama isian di form. Bila kosong, tertulis "Not filled in." (sebelumnya bagian ini hilang). Data dan API tidak berubah.
- Dialog Approve mobile: satu kalimat belum berbahasa Indonesia → ditambahkan.
- Panel samping HRIS belum menampilkan langkah verifikasi → ditambahkan.

Belum diuji: simulator iPhone (mobile diuji dengan versi web dari kode yang sama), tampilan Bahasa Indonesia di layar mobile, dan MySQL 8.4.

## Test otomatis

| Aplikasi | Hasil |
|---|---|
| api-employee-self-service | 756 test, 0 gagal, 3 dilewati |
| api-portal-recruitment | 153 test, 0 gagal |
| hris-backend (Master, ApiVersionOne, JobLevelRange, JobProfile, RecruitmentPortal) | 0 gagal |
| Mobile | `flutter analyze` bersih; 243 test lolos, 5 dilewati |

## Data lokal

- 10 lokasi Jakarta yang aktif diisi dengan NADIA (9914084045) sebagai verifikator dummy.
- PTK2026120016, 00017, 00018, 00019, dan 00021 dikembalikan ke posisi menunggu verifikasi untuk dicoba pengguna, dengan isian lengkap. Riwayat keputusan lama tidak dihapus. PTK2026120020 dan 00022 ditutup.

## Pemasangan

1. Jalankan file SQL di `talent_recruitment_api`.
2. Pasang hris-backend, lalu api-ess dan portal, lalu frontend.
3. Beri hak menu PTK Verification di User Group, lalu isi lokasi Jakarta dengan NIK verifikator yang sebenarnya.
4. Mobile ESS perlu versi baru agar tombol Verify muncul.

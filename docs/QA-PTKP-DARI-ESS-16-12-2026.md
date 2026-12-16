# QA: pengajuan perubahan PTKP dari mobile ESS (16-12-2026)

| Hal | Hasil |
|---|---|
| Repo | `hris-ess-recruitment` (api-ess, mobile), `hris-backend`, `hris-web-frontend` |
| Skema database / `.env` | Tidak berubah |
| Menu baru | Mobile ESS › Semua layanan › Permintaan & pengajuan › **Perubahan PTKP** |
| Disetujui di | HRIS › Personnel Management › Status Changes › Personal Data Change (menu rekan) |

## Keputusan pengguna

1. Karyawan boleh mengajukan sendiri dari mobile.
2. Bukti wajib dilampirkan (1 sampai 3 foto, masing-masing maksimal 2 MB).
3. Pengajuan langsung ke HR, tanpa persetujuan atasan.
4. Perubahan data keluarga boleh ikut dikirim, tidak wajib.

## Aturan HRIS yang berlaku (dibuat rekan, tidak diubah)

- PTKP baru berlaku 1 Januari tahun berikutnya dan hanya bisa diubah sekali setahun.
- Selama pengajuan PTKP menunggu HR, pengajuan baru ditolak.
- Data karyawan baru berubah setelah HR menekan Approve lalu Post.

## Sebelum → Sesudah

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Mobile ESS | Tidak ada form PTKP | Menu Perubahan PTKP: PTKP sekarang, form, riwayat dan status |
| API v1 `personal-data-changes` | Tidak menerima file | Menerima `attachments`; file disimpan terenkripsi seperti dokumen karyawan |
| Personal Data Change, lampiran | Hanya teks | Nama file bisa diklik untuk membuka file |
| Personal Data Change, kolom Changes dan Reason | Terpotong satu baris | Turun baris, terbaca utuh |
| Hak membuka lampiran | Wajib punya menu Personal Data Center | Lampiran pengajuan juga bisa dibuka oleh yang punya menu Personal Data Change; data scope tetap berlaku |
| Daftar Personal Data Center (bug dari `203-hris-wage-type-reports.js`) | Selalu kosong, tertulis "undefined" | Tampil normal |

Penyebab bug terakhir: `function pager()` di dalam blok `{ }` ikut mengganti `pager()` milik semua layar. Sekarang memakai `const`. `load()` di file yang sama juga bentrok, diganti menjadi `loadRep()`.

## Hasil test

| No | Test | Hasil |
|---|---|---|
| 1 | Mobile: kirim form kosong | Ditolak, status dan bukti ditandai |
| 2 | Mobile: PUTRA K/1 → K/2, 1 foto, 1 anak baru, 1 anggota diubah | PDR/2026/0004, status Pending |
| 3 | Pengajuan kedua saat masih diproses (Open dan Approved) | Ditolak |
| 4 | HRIS: lampiran dibuka | File terbuka |
| 5 | HRIS: Approve lalu Post | K/2 mulai 01-01-2027; K/1 tetap berlaku di 2026; keluarga bertambah |
| 6 | Pengajuan lagi untuk tahun yang sama | Ditolak; tombol pengajuan hilang dan ada penjelasannya |
| 7 | TEGUH TK/0 → K/0 (API ESS), 2 lampiran + istri baru, Approve dan Post di layar HRIS | K/0 mulai 01-01-2027, istri tampil di Personal Data Center |
| 8 | FITRI (API ESS), HR menekan Cancel | Status Canceled di API mobile, PTKP tidak berubah, boleh mengajukan lagi |
| 9 | Teks Bahasa Indonesia dan Inggris | Daftar pengajuan dilihat dalam dua bahasa; form dilihat dalam Bahasa Inggris |
| 10 | Payroll Recap & Detail sesudah perbaikan `pager` | Laporan tampil |
| 11 | Test otomatis backend (7 file terkait) | Lolos |
| 12 | Test otomatis api-ess (742) dan mobile (238) | Lolos |

Test 11 mencakup hak membuka lampiran: pemilik menu Personal Data Change boleh, user tanpa menu itu ditolak, dan file karyawan yang lain tetap tertutup.

## Batasan

- Lampiran dari mobile hanya foto. API juga menerima PDF, tetapi mobile belum punya pemilih PDF.
- Tidak ada notifikasi ke HR saat pengajuan masuk, dan tidak ada notifikasi ke karyawan saat diputuskan.
- Karyawan tidak bisa membatalkan pengajuannya sendiri. Cancel oleh HR tidak punya isian alasan.
- Menghapus anggota keluarga dan mengubah status nikah karyawan sendiri tidak ada di form.
- Ringkasan perubahan keluarga di HRIS menampilkan "Yes · Yes" tanpa nama isian (format lama).

## Perubahan field & kontrak data (untuk developer / AI)

**HRIS API v1 `POST /personal-data-changes`**
- Baru, opsional: `attachments: [{name, content(base64)}]`, maksimal 3. Jenis dan ukuran mengikuti policy `emp.doc_types` dan `emp.doc_max_mb`.
- `personal_data_changes.document` = `nama · ukuran · #id | nama · ukuran · #id`, maksimal 255 karakter. Pengajuan yang digabung menambah file, tidak mengganti.
- `GET /personal-data-changes` menambah `documents: [nama]`.
- File ada di tabel `attachments`, `category` = `Personal Data Change`. Logika simpan pindah ke `App\Services\Hris\AttachmentStore`.

**api-ess `GET /ptkp_change`**: `current_ptkp`, `effective_date`, `options`, `relations`, `marital_statuses`, `family[]`, `pending` (`number`, `status`, `is_ptkp`) atau null, `changed_for_year` (tahun yang sudah diubah, atau null), `history[]`, `max_files`, `max_file_mb`.

**api-ess `POST /ptkp_change`**: `ptkp_code` (wajib), `attachments[]` (wajib), `family[]` (opsional; `id` = ubah, tanpa `id` = tambah), `note` (opsional, 150 karakter). Karyawan selalu diambil dari token. Semua user yang login boleh memakainya.

**Frontend**: `46-hris-medical.js` (`xPdrDoc`), `203-hris-wage-type-reports.js` (`pager`, `loadRep`).

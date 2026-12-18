# QA PTK Rule: tombol Add dan MGR menjadi E (17-12-2026)

Skema database tidak berubah. Hanya layar HRIS dan isi data yang berubah.

| No | Sebelum | Sesudah |
|---|---|---|
| 1 | Tidak ada tombol Add, padahal perusahaan baru tidak otomatis mendapat aturan | Ada **Add PTK Rule**: Company, Approvers Needed, Levels Above Requester, Lowest Requester Group (A-J) |
| 2 | - | Company hanya berisi perusahaan aktif yang belum punya aturan, dan terkunci saat Edit |
| 3 | Reset PTK Rule menampilkan "reset to default", tetapi tidak tersimpan di server | Tersimpan (1 approver, 1 level, grup E), dengan konfirmasi dulu |
| 4 | Tidak bisa menghapus aturan | Ada Delete, mengikuti hak Delete di User Group |
| 5 | Angka approver dan level boleh 0 atau pecahan | Harus bilangan bulat 1-9 |
| 6 | "Default?" diisi manual | Dihitung saat disimpan: Yes bila nilainya 1 / 1 / E |
| 7 | 90 perusahaan memakai MGR, kode lama untuk Manager | E (keputusan pengguna 17-12-2026). Aturannya sama, karena MGR sebelumnya dibaca sebagai E |

Perusahaan tanpa aturan tetap memakai nilai bawaan api-ess dan portal: 2 approver, 2 level, grup E.

## Uji

| Kasus | Hasil |
|---|---|
| Add kosong dan Add dengan angka 0 | Ditolak dengan pesan |
| Add J42, cari namanya, Edit, Reset, Delete, lalu Add lagi | OK, tersimpan di server |
| Pilihan grup | A-J, tanpa MGR; peringatan di atas layar hilang |
| Nilai yang dibaca api-ess dan portal (B01, J05, J42, R23) | Sama dengan layar |

Tidak diuji: user selain administrator.

## Perubahan field & kontrak data (untuk developer / AI)

- File baru `prototype/server/231-hris-ptk-rule.js`. Endpoint, skema `/ptk_rule`, dan API v1 `ptk-rules` tidak berubah.
- `kode` (kode perusahaan) sekarang dikirim dari form. `perusahaan` tidak disimpan server untuk baris baru; namanya diambil dari master perusahaan.
- `is_default` dihitung di layar, tidak lagi diisi manual.
- **Data:** `lowest_requester_group` `MGR` harus diganti `E` juga di database rekan dan production. Di `php artisan hris:uat-data-fix` langkah ini sudah ada (perintah itu juga memperbaiki data lain; cek dulu dengan `--dry`). Bisa juga lewat Edit di layar.

## Data lokal

- 90 baris MGR diganti E lewat API admin. J05, J27, dan O01 (2 / 1 / D) diberi Default? = No.
- J42 ditambahkan (1 / 1 / E). R23 belum punya aturan.
- Cadangan: `~/hris-backup/ptk-rule-mgr-20261217/`.

## Temuan, belum diubah

- Master Golongan D, E, dan F masih memakai grup MGR.
- Job level D3 ada di grup C, sedangkan D1, D2, dan D4 di grup D.

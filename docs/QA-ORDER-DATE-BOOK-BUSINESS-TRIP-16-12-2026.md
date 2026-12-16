# QA: Order date di form Book, Accommodation & Transport (16-12-2026)

Permintaan pengguna (UAT): Order date terisi otomatis dengan tanggal hari ini saat OM membuka form Book, dan tetap bisa diubah.

## Ringkasan

| No | Permintaan | Status |
|---|---|---|
| 1 | Order date default tanggal hari ini, tidak dikunci | Selesai |

Skema database, backend, dan `.env`: **tidak berubah**.

## Sebelum → Sesudah

| Form | Sebelum | Sesudah |
|---|---|---|
| Book transport | Order date kosong | Tanggal hari ini, bisa diubah atau dikosongkan |
| Book again, Book new schedule | Order date booking sebelumnya (kosong bila tidak ada) | Tanggal hari ini, bisa diubah |
| Re-Book | Tanggal hari ini | Sama |
| Hotel | Tanpa isian; tanggal diisi otomatis saat tombol ditekan | Sama |

File: `prototype/server/101-hris-bt-detail.js`, `ACT.btdbook`.

## Matriks test

| No | Test | Hasil |
|---|---|---|
| T1 | DNS/2026/12/00037 › Book flight: Order date terisi 16/12/2026 | OK |
| T2 | Isian tidak dikunci; diubah ke 14/12/2026 lalu layar digambar ulang: nilai tetap 14/12/2026 | OK |

Tidak diuji: mengirim Book (trip 00037 sedang dipakai UAT pengguna), serta membuka form Book again dan Book new schedule (memakai baris kode yang sama).

## Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada field atau endpoint yang berubah. `tanggal_pesan` tetap opsional di `book_dinas_transport`; layar kini mengirim tanggal hari ini bila OM tidak mengubahnya.

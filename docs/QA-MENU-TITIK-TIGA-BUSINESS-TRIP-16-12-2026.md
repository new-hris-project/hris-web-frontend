# QA: menu titik tiga di tabel penumpang Business Trip (16-12-2026)

Laporan pengguna (UAT): tombol titik tiga di tabel Passengers tidak bisa diklik.

| Hal | Hasil |
|---|---|
| Layar | Accommodation & Transport dan Business Trip Request, detail trip |
| File | `prototype/server/101-hris-bt-detail.js` |
| Skema DB / backend / API | Tidak berubah |

## Sebelum → Sesudah

| No | Sebelum | Sesudah |
|---|---|---|
| 1 | Menu terbuka di dalam tabel yang bisa digeser ke samping, sehingga terpotong dan tidak terlihat | Menu tampil utuh di bawah tombol (di atasnya bila ruang di bawah habis) |
| 2 | Tombol terdorong ke luar tabel di layar sempit | Kolom tombol selalu terlihat di sisi kanan tabel |

## Matriks test (om.uji, DNS/2026/12/00037)

| No | Kasus | Hasil |
|---|---|---|
| T1 | Rental Issued: View file, Re-Issue, Reschedule / refund fees tampil | OK |
| T2 | Re-Issue dan Reschedule / refund fees membuka dialognya | OK, tidak disimpan |
| T3 | Hotel yang belum diterima pemohon: Issue booking tampil tidak aktif | OK |
| T4 | Menu di kartu (bukan tabel), klik di luar menutup menu, tampilan diperbesar | OK |

View file tidak diklik saat uji (aksinya tidak diubah).

## Perubahan field & kontrak data (untuk developer / AI)

Tidak ada. Fungsi layar baru `placeMenu()` (101) menempatkan `.bt-menu>div` sesudah setiap `render()` dan saat layar digeser.

## Lanjutan 16-12-2026 (sore): titik tiga dihapus sebelum Issue

Permintaan pengguna. Berlaku untuk tiket, hotel, dan rental.

| | Sebelum | Sesudah |
|---|---|---|
| Penumpang belum di-issue (Pending) | titik tiga berisi satu pilihan "Issue ticket", sama dengan tombol hijau di kartu | tanpa titik tiga; Issue hanya lewat tombol hijau |
| Penumpang sudah di-issue (Issued) | View file, Re-Issue, Reschedule / refund fees | sama |

Catatan: bila satu kartu berisi beberapa penumpang, tombol hijau meng-issue penumpang Pending satu per satu menurut urutan di tabel.

Diuji di layar (om.uji, DNS/2026/12/00009): baris hotel Pending tanpa titik tiga dan tombol "Issue booking" tetap ada; baris pesawat Issued masih punya titik tiga. Belum diuji: kartu dengan beberapa penumpang, rental.

Perubahan field & kontrak data: tidak ada. Skema DB tidak berubah. File: `prototype/server/101-hris-bt-detail.js` (`paxTable`).

## Lanjutan 16-12-2026 (sore): tombol edit dan hapus sebaris

| | Sebelum | Sesudah |
|---|---|---|
| Tabel Rooms (kartu hotel) | tombol edit dan hapus bertumpuk atas-bawah | sebaris, di bawah judul Actions |
| Tabel Passengers (Trip details), tamu | sama, bertumpuk | sebaris, rata kanan |

Penyebab: gaya `.bt-ib` memakai `display:grid`, jadi tiap tombol mengambil satu baris. Sekarang tombolnya dibungkus `display:flex` (`roomsSec`, `paxCard`). Perubahan field & kontrak data: tidak ada. Skema DB tidak berubah.

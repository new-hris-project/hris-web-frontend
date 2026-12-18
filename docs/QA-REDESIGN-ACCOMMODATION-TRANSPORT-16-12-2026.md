# QA Redesign Accommodation & Transport (16-12-2026)

Permintaan pengguna: user UAT bingung dengan layar ini. Yang diubah hanya tampilan; tidak ada fitur yang dihapus.
File: `prototype/server/100-hris-bt-trip.js`, `prototype/server/101-hris-bt-detail.js`.

## Ringkasan Sebelum → Sesudah

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Antrean kerja | 6 kartu besar, kartu keenam terpotong | Satu baris tombol + "All trips" |
| Daftar trip | Tercampur | 3 kelompok: Needs your action, Waiting for others, All arranged; bawaan 50 baris |
| Panel kanan kosong | Ikon saja | Trip yang dikerjakan dulu + 4 langkah kerja |
| Kartu pesanan | Semua isi terbuka, langkah di bawah | Buka/tutup, langkah di atas, satu tombol utama di "Your next step" |
| Penumpang | Tabel terpotong | Kartu per penumpang; data mobil yang sama ditulis sekali |
| Menu | Titik tiga | Tombol "More"; View file jadi tombol langsung |
| Kamar hotel belum lengkap | Peringatan saja | Tombol "Set room type" (aksi lama `btdrme`) |
| Realization | 15+ kolom | Tabel ringkas + tombol "All columns" |
| History | "Book transport" di trip selesai | Keterangan abu-abu |
| Form Book | Judul "Airplane" | "Book flight" / "Book flight again" / "Book new flight schedule"; Return ditampilkan |

Kepala trip dan kartu pesanan dipakai bersama, jadi layar Business Trip Request ikut berubah.

## Matriks test (trip uji DNS/2026/12/00040 dan 00008)

| # | Uji | Hasil |
|---|---|---|
| 1 | Book → ditolak → Book again → diterima → Issue 2 penumpang | OK |
| 2 | Reschedule: atasan setuju → Process → Book new schedule → diterima → Issue replacement | OK |
| 3 | Pembatalan ke supplier: refund + file bukti | OK |
| 4 | Set room type, tombol menjadi Book hotel | OK |
| 5 | Open Realization, Realise, All columns | OK |
| 6 | Antrean, filter, pencarian | OK |
| 7 | Semua `data-act` `btd*` lama vs baru: 41 trip × 2 layar, 920 aksi | 0 beda |
| 8 | Error JavaScript | tidak ada |

Ditemukan dan diperbaiki saat uji: saat mencari nama, panel kanan menulis "No trip needs your action" walaupun hanya hasil carian yang kosong.
Laporan pengguna (16-12): nama trip terjepit dan tertutup tombol saat tombolnya banyak (Cancel Trip tampil). Diperbaiki: tombol turun ke baris sendiri bila ruangnya kurang. Ikut diperbaiki: judul kartu pesanan terjepit di 1024 px, nama file panjang keluar kotak di 1280 px. Dicek pada 9 trip dengan semua kartu terbuka di lebar 800, 1024, 1180, 1280, 1440 px: tidak ada teks bertumpuk, terjepit, atau keluar kotak.

Tidak diuji ulang: Send GL (mengirim email ke hotel) dan Close Trip (baru bisa mulai tanggal berangkat). Kode keduanya tidak diubah.

## Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada perubahan field, endpoint, validasi, atau skema database.
- Kepala kartu Rental car tidak menampilkan rute lagi (permintaan pengguna 17-12); rute tetap ada di bagian Request (From - To). Provider dan jadwal tetap tampil. Tampilan saja. Diuji di layar 17-12 (om.uji): DNS/2026/12/00028 dan 00041 tanpa rute di kepala kartu, rute ada di Request; kartu Airplane dan Hotel di 7 trip tidak berubah.
- Tombol refresh di kepala trip (`btdref`) dibuang (permintaan pengguna 16-12); refresh di daftar memuat ulang daftar dan trip yang terbuka.
- Aksi tampilan baru: `btqall`, `btrcol`, `btdgo`, `btdopen`, `btdall`, `btdreal`; fungsi `window.btRealFor(type, id)`.
- Jumlah baris bawaan daftar Accommodation & Transport 10 → 50 (`limit`), supaya pengelompokan mencakup lebih banyak trip. Lebih dari itu, pengelompokan berlaku per halaman.

## Lanjutan 18-12-2026: daftar kiri terpotong saat Zoom out (laporan pengguna)

| Sebelum | Sesudah |
|---|---|
| Zoom out (mis. 70%) membuat daftar trip kiri berhenti di sekitar 70% tinggi layar, sisa layar kosong: tombol zoom memakai CSS `zoom` di `#main`, sedangkan tinggi daftar `calc(100vh - 74px)` ikut diperkecil | Tinggi daftar dan posisi sticky dibagi nilai zoom (`--mz` di `#main`, diisi tiap render), daftar sampai bawah layar di semua tingkat zoom |

File: FE `100-hris-bt-trip.js`. Diuji di layar zoom 70% dan 100%. Tampilan saja; skema DB dan API tidak berubah.

## Lanjutan 18-12-2026: daftar kiri melompat ke atas saat trip di bawah diklik (laporan pengguna)

| Sebelum | Sesudah |
|---|---|
| Di Business Trip Request dan Accommodation & Transport, klik trip di bagian bawah daftar menggambar ulang halaman, daftar kembali ke paling atas | Posisi gulir daftar (`.bt-lp`) disimpan sebelum render dan dipasang lagi sesudahnya (hanya bila masih di menu yang sama); trip yang dipilih tetap terlihat |

File: FE `100-hris-bt-trip.js` (wrapper `render` yang sama dengan perbaikan zoom). Diuji di layar: daftar Business Trip Request digulir ke bawah, klik "Trip uji Medan 2" (00038), daftar tetap di bawah dan detail terbuka; Accommodation & Transport: daftar digulir ke bawah, klik trip NADIA 00030 (paling bawah), daftar tetap di bawah. Tampilan saja; skema DB dan API tidak berubah.

# QA: judul kartu transport Business Trip (16-12-2026)

Permintaan pengguna (UAT): rute tidak perlu tampil dua kali di kartu Rental car.

| | Sebelum | Sesudah |
|---|---|---|
| Judul kartu Rental car | Rental car · Kualanamu Airport → Kualanamu Airport | Rental car |
| Judul kartu Taxi, Bus, Train, Ship | jenis + rute | jenis saja (sama seperti Airplane) |
| Baris "From - To" | tampil | sama |
| Daftar "Your to-do on this trip", dialog, judul form Book | jenis + rute | sama, karena di sana tidak ada baris From - To |

File: `prototype/server/101-hris-bt-detail.js` (`cardTitle`). Berlaku di Accommodation & Transport dan Business Trip Request.

## Perubahan field & kontrak data (untuk developer / AI)

Tidak ada. Skema DB tidak berubah.

Diuji di layar (om.uji, DNS/2026/12/00038): judul kartu Airplane dan Rental car tanpa rute, baris From - To tetap tampil. Taxi, Bus, Train, Ship belum dilihat di layar (kode yang sama).

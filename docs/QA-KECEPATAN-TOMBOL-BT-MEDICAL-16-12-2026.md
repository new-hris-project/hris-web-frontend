# QA: kecepatan tombol Business Trip dan Medical (HRIS web), 16-12-2026

Laporan UAT: beberapa tombol lambat (nama tombolnya tidak diingat). Semua tombol utama kedua modul dijalankan dan diukur di HRIS web.

## Ringkasan

| No | Temuan | Status |
|---|---|---|
| K1 | Setiap tombol Business Trip yang mengirim email menunggu server email (±3 detik per tombol, lebih lama bila penerimanya lebih banyak) | Diperbaiki |
| K2 | Panel kanan Business Trip dan Medical meluncur ulang setiap kali pilihan di form diubah | Diperbaiki |
| K3 | Trip yang dibuat OM di HRIS untuk karyawan menunggu atasan, tetapi atasan tidak diberi tahu (email dan push) | Diperbaiki |
| K4 | Medical: server menerima Reject untuk klaim yang sudah disetujui, sehingga saldonya dikembalikan | Diperbaiki |
| K5 | Medical: server menerima Approve dan Reject sebelum atasan menyetujui | Diperbaiki |

Skema database: **tidak berubah**.

## Cara mengukur

Server uji terpisah (kode dan database yang sama) dengan penampung email palsu yang menjawab dalam 2,8 detik. Angka itu diambil dari server email asli: 2,7–3,1 detik per email. Tidak ada email uji yang keluar.

## Sebelum → Sesudah

| Tombol | Sebelum | Sesudah |
|---|---:|---:|
| Submit trip kandidat | 3,08 dtk | 0,17 dtk |
| Book transport | 2,90 | 0,06 |
| Reject offer | 2,84 | 0,04 |
| Book again | 2,88 | 0,05 |
| Book hotel | 2,86 | 0,03 |
| Accept offer transport / hotel | 2,84 / 2,85 | 0,03 / 0,03 |
| Issue ticket / hotel | 2,87 / 2,87 | 0,03 / 0,03 |
| Process reschedule | 2,86 | 0,02 |
| Request supplier cancellation | 2,84 | 0,02 |
| Submit trip karyawan (dengan email ke atasan) | tidak ada email (K3) | 0,06 |
| Send Guarantee Letter | tidak diukur (dua email, perkiraan ±5,7) | 2,96 |

Guarantee Letter tetap menunggu satu email dengan sengaja: bila email ke hotel gagal, pemesanan dibatalkan.

Tombol lain sudah cepat sejak awal: Edit room, Save fees, Request reschedule, Complete/Reject supplier cancellation, Save price, Realise, Cancel realisation, Cancel trip (0,01–0,05 dtk). Medical: Submit claim, Revise, Approve, Reject (0,01–0,04), ubah status template 0,03, Generate 0,24. Semua layar baca 0,01–0,08 dtk.

## Perbaikan

- **K1** `app/Support/AfterResponse.php` (baru): email dan push dikirim sesudah jawaban ke layar. Tidak perlu queue worker atau tabel. Dipakai `DinasNotificationService` dan `ApprovalEmailService`. Kotak masuk (inbox) tetap disimpan bersama transaksinya. Email gagal = dicatat di log, seperti sebelumnya. `scripts/serve-hris.mjs`: proses PHP yang masih mengirim email tidak diberi permintaan baru (header internal `X-HRIS-Working`, tidak diteruskan ke browser).
- **K2** `105-hris-bt-create.js`: kelas `bt-still` mematikan animasi bila panel sudah terbuka.
- **K3** `DinasOMCreateController::create_dinas` memanggil `send_dinas_superior`, sama dengan trip yang diajukan karyawan. Catatan: app lama juga tidak memberi tahu.
- **K4, K5** `ESSController::approved_medical` dan `rejected_medical`: aturan server sama dengan tombol di layar. Terjadi bila dua orang membuka klaim yang sama dan salah satu layarnya belum dimuat ulang.

## Matriks test

| No | Test | Hasil |
|---|---|---|
| T1 | 20 tombol trip kandidat dari Submit sampai Cancel trip | 31 dtk lebih → 0,8 dtk |
| T2 | Jumlah email sama dengan sebelumnya | OK, semua masuk penampung |
| T3 | Permintaan berikutnya selagi email dikirim | Tidak tertahan |
| T4 | Trip karyawan dari OM | 1 email "Approval needed: Business Trip" |
| T5 | Guarantee Letter lewat layar | Issued, PDF tersimpan, email diterima penampung |
| T6 | Harga, realisasi, batal realisasi, refund, batal trip | OK |
| T7 | Medical: klaim, Revise, Approve, Reject + saldo | OK |
| T8 | Approve dua kali, Reject dua kali, Reject sesudah Approve, keputusan sebelum atasan | Ditolak, saldo tetap |
| T9 | Ubah dropdown di panel | Panel diam, pilihan tersimpan |
| T10 | PHPUnit Dinas, Medical, Golden Ticket, BusinessTrip | Yang gagal sama persis dengan kode sebelumnya |

Belum diuji ulang: trip International, Add Guest, simpan master Business Trip/Medical, Reschedule sampai Issue replacement, mobile ESS.

## Data uji yang tertinggal (dummy)

- Trip DNS/2026/12/00032, 00033, 00034: Canceled. Trip 00035, 00036 (RIZKY): pengajuan batal menunggu atasan.
- Klaim PUTRA 2026/12/RJ/000023–000028. Persetujuan atasan untuk 000023, 000024, 000026, 000027, 000028 diisi langsung di database. 000023 berstatus disetujui sekaligus ditolak karena dipakai membuktikan K4; 000025 disetujui tanpa atasan karena dipakai membuktikan K5.

## Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada field, endpoint, atau skema baru.
- `POST approved_medical`: 400 `Medical is still waiting for the superior` bila `approved_superior_at` kosong.
- `POST rejected_medical`: 400 `Medical has been canceled or rejected`, `Medical has already been approved`, atau `Medical is still waiting for the superior`.
- `DinasNotificationService::send()` tidak lagi mengembalikan bool; yang mengirim adalah `deliver()`. `notification_pending` diubah sesudah email benar-benar terkirim.
- Header respons internal `X-HRIS-Working: 1` (dibuang `serve-hris.mjs`).
- **api-ess memakai salinan service yang sama dan masih menunggu email** (tombol di mobile ESS). Belum diubah.

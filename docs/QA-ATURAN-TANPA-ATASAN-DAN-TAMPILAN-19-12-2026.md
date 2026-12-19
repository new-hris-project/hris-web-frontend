# QA Pengajuan tanpa atasan dan perbaikan tampilan (19-12-2026, U-22)

| Hal | Hasil |
|---|---|
| Asal | Catatan UAT rekan U-22; keputusan Evan: medical dan koreksi kehadiran ikut aturan cuti |
| Status | Selesai, diuji di iPhone 17 dan lewat API |
| Aplikasi | Mobile ESS, api-ess, hris-backend, web-career, api-psikotes, api-users-new |
| Skema DB | Tidak berubah, tidak ada SQL |

## Sebelum -> Sesudah

| Hal | Sebelum | Sesudah |
|---|---|---|
| Klaim medical tanpa atasan | Terkirim dan menunggu tanpa penyetuju | Ditolak, diminta menghubungi HRD; form memberi tahu sejak dibuka. Golden ticket medical tetap boleh |
| Koreksi kehadiran tanpa atasan | Sama | Sama seperti di atas |
| Membatalkan medical/koreksi yang sudah disetujui, tanpa atasan | Permintaan menunggu selamanya | Ditolak, diminta menghubungi HRD |
| New claim medical di HRIS | Terkirim | Ditolak saat Submit, diminta menghubungi HRD |
| Home, Recent activity | Tetap Approved sesudah minta batal | Cancel requested (cuti, izin, medical, trip). Detail hari di kalender ikut |
| Notifikasi saat aplikasi berbahasa Inggris | Teks Indonesia | Teks Inggris, termasuk notifikasi lama |
| Detail hari di kalender | "(hadir)" di aplikasi Inggris | "(present)"; teks terlambat/pulang awal/koreksi juga ikut bahasa |
| My Mentee (IDP) kosong | Layar kosong | "No mentees" + penjelasan |
| PTK, ganti chip | Akses dibaca ulang tiap ganti; jawaban lama bisa menimpa chip baru | Akses tidak dibaca ulang, jawaban lama diabaikan |
| Web-career, lowongan tidak ada | Judul tab "Kirim lamaran" | "Halaman tidak ditemukan" (apply dan apply/sent) |
| API psikotes dan API login, alamat "/" | Halaman Laravel dengan font dari luar | Teks biasa |

## Observasi

- PTK memanggil `talent_request` dua kali karena isinya dua daftar berbeda: My requests (`scope=mine`) dan From your structure (`scope=approver`). Itu tetap.
- Push yang muncul di layar kunci HP tetap berbahasa Indonesia; server tidak tahu bahasa penerima saat mengirim. Yang berubah hanya daftar di dalam aplikasi.

## Test

| Test | Hasil |
|---|---|
| api-ess, seluruh test | 768 lolos, 3 dilewati |
| `SuperiorMissingTest`, `NotificationEnglishTest` (baru) | Lolos |
| `flutter test` / `flutter analyze` | 248 lolos, 5 dilewati / bersih |
| web-career `tsc`, `eslint` | Bersih |
| hris-backend `MedicalEssTest` | 2 lolos; penolakan tanpa atasan dicek langsung di controller, belum di layar HRIS |
| iPhone 17 (ANISA, atasan dikosongkan sementara) | Form medical dan koreksi: keterangan tampil, Submit ditolak. Notifikasi, Recent activity, My Mentee benar |
| Penolakan pembatalan medical/koreksi tanpa atasan | Lolos di `SuperiorMissingTest`, belum di layar |
| Ganti chip PTK | Hanya lewat analyze dan test, belum di layar |
| Data uji | Atasan ANISA dan cuti 316 dikembalikan |

## Perubahan field & kontrak data (untuk developer / AI)

- api-ess `GET get_medical_type`: tiap baris + `superior_missing` (bool). `GET attendance_correction_setting`: `data.superior_missing` (bool).
- api-ess `create_medical`, `cancel_medical`, `create_attendance`, `cancel_attendance`: bisa menjawab `success:false`, `code:"superior_missing"`.
- api-ess `GET dashboard` `recent_activity[].status` dan `daily_activity[].status` bisa `"Cancel Requested"`.
- api-ess `GET daily_activity`: `deskripsi` ikut `Accept-Language`; `status` tetap nama master (`hadir`, `terlambat`, `mangkir`).
- api-ess `GET notification`: `title`, `subtitle`, `description` diterjemahkan saat dibaca (`App\Support\NotificationEnglish`); isi tabel tetap Indonesia. Mengubah kalimat di `TransactionNotificationService` = sesuaikan juga polanya di sana.
- hris-backend `POST hris-api/medical-ess/medical`: menolak karyawan tanpa atasan (`ESSTransaksiController::create_medical`).

# QA Login mobile sesudah Forgot Password (19-12-2026, laporan UAT rekan 17-12)

| Hal | Hasil |
|---|---|
| Laporan | Sesudah Forgot Password lalu Back to login, isian Username dan Password menampilkan "A TextEditingController was used after being disposed" |
| Status | Diperbaiki, diuji di simulator iPhone 16e |
| Aplikasi | Mobile ESS saja |
| Skema DB | Tidak berubah |

## Sebelum -> Sesudah

| | Sebelum | Sesudah |
|---|---|---|
| Back to login | Halaman login baru memakai isian milik halaman login lama; saat halaman lama ditutup, GetX menghapus isian itu | Tiap halaman login punya isiannya sendiri, dihapus hanya saat halaman itu ditutup |
| Kembali ke login saat login sudah terbuka (mis. sesi berakhir) | Penyebab yang sama bisa terjadi | Aman, ikut diuji |

## Test

| Test | Hasil |
|---|---|
| `test/login_after_forgot_password_test.dart` (baru) | Gagal dengan error yang sama di kode lama, lolos sesudah perbaikan |
| `flutter test` | 246 lolos (5 dilewati); `flutter analyze` modul auth bersih |
| Simulator: Forgot password > kirim > Back to login > ketik NIK dan password > Log in | Isian normal, login berhasil, masuk layar Set a new password |
| Data uji | Akun dummy 9900511747, password dikembalikan seperti semula |

## Perubahan field & kontrak data (untuk developer / AI)

Tidak ada perubahan field, endpoint, atau teks. `ScreenLogin` kini `StatefulWidget` dan `ControllerLogin` tidak lagi didaftarkan di Get (jangan dipanggil dengan `Get.find`).

# QA: "Server error" saat login mobile ESS (16-12-2026)

Laporan pengguna: login mobile ESS dengan NIK 9955845969 (SARI, data dummy) menampilkan "Server error".

Penyebab: password akun itu di `hr_access_api.users` dienkripsi dengan `APP_KEY` yang berbeda dari `APP_KEY` api-users-new lokal. Server gagal membacanya (`The MAC is invalid`) dan menjawab 500. Di data lokal, 181 dari 193 akun seperti ini; 12 akun yang passwordnya pernah dipasang ulang berjalan normal.

| Hal | Hasil |
|---|---|
| File | `hris-ess-recruitment/api-users-new/app/Http/Controllers/LoginController.php` |
| Skema DB | Tidak berubah |

## Sebelum → Sesudah

| Sebelum | Sesudah |
|---|---|
| Password tersimpan tidak terbaca = HTTP 500, "Server error" | HTTP 400, "NIK or password doesn't match, please contact HRIS for more information", dan peringatan di log server |

## Matriks test (server 8210)

| Kasus | Hasil |
|---|---|
| Akun dengan password tak terbaca | Ditolak dengan pesan di atas, ada peringatan di log |
| Akun normal, password salah | Ditolak, pesan sama |
| Akun normal, password benar | Login berhasil |
| PHPUnit api-users-new | 23 lolos |

## Perubahan field & kontrak data (untuk developer / AI)

Tidak ada field baru. `POST /api/login` tidak lagi menjawab 500 untuk kasus ini.

Production: `APP_KEY` api-users-new harus sama dengan kunci yang dipakai saat password karyawan disimpan. Bila berbeda, karyawan tidak bisa login walaupun passwordnya benar.

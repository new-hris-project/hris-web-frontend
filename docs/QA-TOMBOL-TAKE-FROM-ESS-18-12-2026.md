# QA: tombol "Take from ESS" (18-12-2026)

Permintaan pengguna: proses penarikan ESS ke HRIS tetap seperti sekarang (cron `hris:ess-pull` tiap 5 menit), tetapi ada tombol di layar supaya HR tidak harus menunggu 5 menit. **Dikerjakan tim Evan.** Ini juga menjawab pertanyaan rekan U-20: rekan tidak perlu membuat penarik baru, cukup menyalakan setting dan cron yang sudah ada (DISKUSI 73).

## Ringkasan

| No | Hal | Hasil |
|---|---|---|
| 1 | Tombol di Schedule Leave & Absence (hak Add, kedua tab) | Selesai, dites di layar |
| 2 | Tombol di ESS Medical Claims (hak Post) | Selesai, dites di layar |
| 3 | Isi proses sama dengan cron (cuti, izin, koreksi absensi, klaim Medical; pembatalan di-reverse) | Sama: memanggil 4 penarik yang sama |
| 4 | Tidak ditarik dua kali bila tombol dan cron jalan bersamaan | Satu kunci bersama (`hris-ess-pull`) |
| 5 | Setting kurang = pesan jelas | `ESS_OFF`, `ESS_USER_NOT_SET`, `ESS_NOT_SET`, `ESS_PULL_BUSY` |
| 6 | Audit log | Baris `Take from ESS` per klik |

## Sebelum → Sesudah

- **Sebelum:** cuti/izin/koreksi absensi/klaim Medical yang final di ESS baru masuk HRIS saat cron berikutnya (paling lama 5 menit). Tidak ada cara dari layar.
- **Sesudah:** tombol **Take from ESS** menjalankan penarik itu saat diklik, lalu menampilkan hasilnya (contoh "Taken from ESS: Leave 0, Permits 0, Attendance corrections 0, Medical claims 1.") dan memuat ulang daftar. Bila ada yang gagal, muncul daftar masalahnya. Cron tetap jalan seperti biasa.

## Matriks test

| Test | Hasil |
|---|---|
| `EssPullButtonTest` (baru): hak Add/Post boleh, hanya lihat/Edit/Unpost ditolak 403, menu lain 422, setting kurang, kunci dipegang = 409 `ESS_PULL_BUSY`, cron diam saat tombol jalan | 4 OK (32 assertion) |
| `EssLeavePullTest`, `EssPermitPullTest`, `EssAttendancePullTest`, `EssMedicalPullTest` (penarik lama) | semua OK |
| `LeaveRequestTest` | 7 OK |
| Layar (uatadmin, 3390): HRIS_ESS off → "Taking from ESS is off on this server (HRIS_ESS)" | OK |
| Layar: ESS Medical Claims, klik → klaim 2026/12/RJ/000032 (TEGUH, Rp 75.000) masuk status Open, daftar dimuat ulang | OK |
| Layar: Schedule Leave & Absence, klik lagi → semua 0 (tidak ada yang dobel) | OK |
| `php artisan hris:ess-pull` sesudahnya → semua 0, output sama seperti sebelumnya | OK |
| Audit log `Take from ESS` untuk `/ess_medical_claims` dan `/leave_schedule` | OK |

## Observasi

- Sebelum uji dicek (hanya baca) yang menunggu di ESS lokal: cuti 0, izin 0, koreksi absensi 0, klaim Medical 1.
- Lokal: `.env.hrisapi` kini `HRIS_ESS=on` + `HRIS_ESS_USER=qatest` (dulu off), server 3389 dijalankan ulang. Tidak ada cron di lokal, jadi penarik hanya jalan lewat tombol atau perintah manual. Cadangan `.env` lama di scratchpad sesi.
- `hris:ess-pull` mengembalikan exit 1 bila ada baris bermasalah lama di salah satu penarik (perilaku lama, tidak diubah).

## Perubahan field & kontrak data (untuk developer / AI)

- **Endpoint baru:** `POST /hris-api/ess-pull`, body `{menu: "/leave_schedule" | "/ess_medical_claims"}`.
  - Hak: Add di `/leave_schedule` atau Post di `/ess_medical_claims` (salah satu cukup).
  - Jawaban: `data.{leave|permits|attendance|medical} = {taken, reversed, errors, failed?, message?}`.
  - Error: 409 `ESS_OFF`, `ESS_USER_NOT_SET`, `ESS_NOT_SET`, `ESS_PULL_BUSY`; 403 `NO_ACCESS`; 422 menu lain.
- **Backend:** `App\Services\Hris\Bridge\EssPullRunner` (baru) menjalankan 4 penarik dalam kunci `Cache::store('file')->lock('hris-ess-pull', 600)`; `HrisEssPull` memakai runner (output sama; bila tombol sedang jalan: "ESS is being taken right now ... Nothing was done."); `Hris\EssPullController` (baru); route di `routes/hris.php`. Logika `Ess*Pull` tidak berubah.
- **Frontend:** `prototype/server/234-hris-ess-pull.js` (baru, `ACT.esspullls`, `ACT.esspullmed`), ditambahkan ke `scripts/build-hris-server.mjs`.
- **Production:** folder `storage/framework/cache` hris-backend harus bisa ditulis proses web dan cron (CATATAN no. 35).
- **Skema DB tidak berubah.** Tidak ada SQL.

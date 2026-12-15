# QA UAT: tombol Edit master Recruitment tidak bereaksi (15-12-2026)

Laporan UAT: Recruitment Template tidak bisa diedit di akun uatadmin.

## Penyebab

Nama aksi tombol (`ACT.<nama>`) berlaku global. Layar yang dimuat belakangan menimpa aksi bernama sama dari layar lain. Bukan masalah hak akses; semua user terkena.

## Sebelum → Sesudah

| File | Sebelum | Sesudah | Yang rusak |
|---|---|---|---|
| `88-hris-rec-docs.js` | `rmedit` | `rmmcued` | Edit di semua 13 master dan template Recruitment (`77`) |
| `98-hris-bt-master.js` | `btpg`, `btref` | `btmpg`, `btmref` | Refresh dan Next/Previous di master Business Trip dan Medical (ditimpa `100`) |
| `79-hris-rec-tpl.js` | `tptab` | `rtptab` | Tab Salary Template milik Payroll (`37q`) |

## Hasil test (browser, uatadmin)

| Kasus | Hasil |
|---|---|
| Edit Recruitment Template terbuka | OK |
| Duplicate RTP001 → Edit nama → Save Changes | Tersimpan; salinan uji dihapus, RTP001 tidak berubah |
| Edit di 12 master Recruitment lain | Dialog terbuka, tanpa error |
| Hotel (master Business Trip): Next, Refresh | Halaman 1 → 2, Refresh OK |
| Tab Interview Template dan Salary Template | Berpindah, tanpa error |
| Edit jadwal MCU (`rmmcued`) | Belum diklik: tidak ada MCU berstatus scheduled |

## Perubahan field & kontrak data (untuk developer / AI)

API, field, dan skema DB tidak berubah. Aksi baru wajib memakai awalan yang belum dipakai: cek `grep -rn "ACT.<nama>=" prototype`.

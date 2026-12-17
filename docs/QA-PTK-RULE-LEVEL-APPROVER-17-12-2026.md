# QA PTK Rule: penyetuju menurut level, auto approve, dan Add PTK di HRIS (17-12-2026)

Skema database tidak berubah. Yang bertambah hanya satu atribut di master `/ptk_rule` (JSON).

## Aturan baru (keputusan pengguna)

1. PTK Rule berisi **Approvers Needed**, **Lowest Requester Group**, dan **Minimum Approver Group**. Nilai awal semua perusahaan: 2 / E / G. "Levels Above Requester" tidak dipakai lagi.
2. **Pemohon:** level minimal Lowest Requester Group dan harus di atas level posisi yang diminta. I dan J tidak bisa mengajukan.
3. **Penyetuju:** level minimal Minimum Approver Group dan di atas level pemohon, dicari ke atas di struktur, satu orang per level (G lalu H) sampai jumlah Approvers Needed. I dan J tidak menyetujui.
4. Penyetuju yang ada kurang dari jumlah itu: cukup yang ada. Tidak ada sama sekali: **auto approve**. Posisi kosong dianggap tidak ada.
5. PTK auto approve tetap melewati PTK Verification (bila lokasinya ada di setting) dan OD.
6. **Add PTK di HRIS** hanya untuk posisi kosong yang tidak punya atasan yang bisa mengajukan di MSS. Butuh hak Add di Employee Request (PTK).
7. PTK lama tetap memakai penyetuju yang sudah tersimpan.

## Sebelum dan sesudah

| No | Sebelum | Sesudah |
|---|---|---|
| 1 | Penyetuju = orang sekian level di atas pemohon | Penyetuju mulai dari Minimum Approver Group (G), siapa pun pemohonnya |
| 2 | Tanpa atasan yang memenuhi syarat, PTK tidak bisa dibuat | PTK dibuat dan langsung auto approve |
| 3 | Posisi tanpa atasan tidak bisa diajukan | Bisa lewat **Add PTK** di HRIS |
| 4 | HRIS dan mobile tidak punya keterangan auto approve | "Auto approved" dan "No approver in structure" di daftar, detail, dan mobile |
| 5 | Bahasa di Requirements PTK tidak tampil di HRIS | Tampil, misalnya "English: written advanced, spoken intermediate" |
| 6 | Posisi yang tanggal berlakunya sudah berakhir masih ditawarkan di mobile | Tidak ditawarkan lagi |
| 7 | Tombol Submit di dialog Recruitment yang tinggi bisa berada di bawah tepi layar | Selalu terlihat, juga saat form diperbesar |
| 8 | Isian salah di bawah form panjang tidak terlihat setelah Submit | Form menggulir ke isian pertama yang salah |

## Uji

Di layar (HRIS 3390 dan ESS web 8214):

| Kasus | Hasil |
|---|---|
| Add PTK posisi G tanpa atasan (00023) | Auto approve, diverifikasi NADIA, lalu menunggu OD |
| Add PTK level C pengganti ANDI, lokasi tanpa verifikasi (00030) | Auto approve, langsung ke OD |
| Form Add PTK: isian kosong, rentang usia salah, bahasa setengah terisi | Ditolak dengan pesan |
| FITRI (G) mengajukan F (00024) | Penyetuju hanya LUKMAN (H) |
| LUKMAN (H) mengajukan G (00027) | Auto approve, diverifikasi, ditolak OD; posisinya terbuka lagi |
| NADIA memverifikasi 00026 | Lanjut ke OD |
| Posisi H dikosongkan lewat SO Setup | G dan H kosong muncul di Add PTK; setelah diisi lagi, hilang |
| recruiter.uji (tanpa Add) | Tombol tidak ada |
| PTK Rule | Isian baru ada, isian level lama hilang, pilihan grup A-H |

Lewat API:

| Kasus | Hasil |
|---|---|
| EKO (E) mengajukan C (00025), DINDA (F) mengajukan E (00026) | Penyetuju FITRI (G) dan LUKMAN (H), urutan bebas |
| H kosong: FITRI mengajukan F (00028) | Auto approve |
| H kosong: EKO mengajukan C (00029) | Cukup FITRI |
| DINDA (F) ke F, FITRI (G) ke G, RINA (D) mengajukan | Ditolak |
| EKO menyetujui PTK yang bukan bagiannya | Ditolak |
| Add PTK untuk posisi yang atasannya bisa mengajukan | Ditolak, nama atasannya disebut |
| Add PTK oleh user tanpa hak Add | Ditolak (`NO_ACCESS`) |

Test otomatis: api-ess 755, portal 158, hris-backend Master, ApiVersionOne, RecruitmentPortal, dan LegacySync, serta mobile 243: semua lolos.

**Belum diuji:** perusahaan dengan aturan selain 2 / E / G di layar (hanya di test otomatis), mengirim Add PTK sebagai hrrec.uji (hak Add-nya diterima server, form dikirim sebagai administrator), dan aplikasi di iPhone (dicek di versi web).

## Uji ulang per level di layar (17-12-2026 malam)

Kursi kosong di struktur dicek dulu: semua kursi C, E, dan F sudah dipakai PTK aktif, dan D tidak punya posisi kosong. Ditambah lewat SO Setup: posisi D (budget 2) di bawah EKO, posisi C (budget 3) di bawah RINA, dan budget 581 (4), 582 (3), 583 (2).

| Pemohon | Posisi diminta | PTK | Penyetuju | Posisi terakhir |
|---|---|---|---|---|
| RINA (D) | - | - | - | Menu PTK tidak tampil |
| EKO (E) | C | 00031 | FITRI (G), LUKMAN (H) | Menunggu persetujuan |
| EKO (E) | D | 00032 | FITRI (G), LUKMAN (H) | Disetujui, diverifikasi, menunggu OD |
| DINDA (F) | E | 00033 | FITRI (G), LUKMAN (H) | LUKMAN setuju, menunggu FITRI |
| FITRI (G) | F | 00034 | LUKMAN (H) | Disetujui, diverifikasi, menunggu OD |
| LUKMAN (H) | G | 00035 | Auto approve | Diverifikasi, lolos OD, Approved |

Tiap pemohon hanya melihat posisi di bawah levelnya, dan kursi yang sudah punya PTK terkunci.

Teks mobile yang diperbaiki: "The 2 levels above the requester approve it" menjadi "The 2 approvers above the requester approve it"; "Then HR can start recruiting" menjadi "Then OD verifies it" selama PTK belum disetujui.

## Perubahan field & kontrak data (untuk developer / AI)

- **Master `/ptk_rule` dan v1 `masters/ptk-rules`:** atribut baru `lowest_approver_group` (ref `/jl_group`, wajib di form). Kosong = `G`. `levels_above_requester` tidak wajib lagi dan tidak dibaca; datanya dibiarkan. `is_default` = Yes bila 2 / E / G.
- **`TalentRequestRule::forCompany()`** (api-ess dan portal, harus sama) mengembalikan `[approvers, lowest requester group, lowest approver group]`. Dulu elemen kedua adalah levels above.
- **`trn_talent_request.jumlah_approver` = 0** berarti auto approve. Dulu minimal 1. Kolomnya tidak berubah.
- **api-ess:** `GET talent_request/access` menambah `min_group_approve`. `approvals.required` bisa 0.
- **Portal, dipanggil HRIS lewat `recruitment-portal/`:**
  - Baru: `GET talent-requests/slots` (posisi yang boleh dibuat di HRIS).
  - `GET talent-requests/prefill` menambah daftar penyetuju dan verifikator.
  - `POST talent-requests` membuat PTK dari HRIS dan menolak posisi yang punya atasan yang bisa mengajukan.
- **Hak akses:** kunci baru `recruitment_employee_request.create` = tombol Add di `/recruitment_employee_request`.
- **Frontend:** file baru `232-hris-ptk-add.js`; berubah `231`, `82`, `84`, `17-compile.js`, `27-compile8.js`.
- **Mobile:** modul `ptk` dan terjemahan. Perlu versi aplikasi baru agar teksnya benar.

## Data lokal (dummy)

- 94 PTK Rule diubah ke 2 / E / G. Cadangan: `~/hris-backup/ptk-rule-mgr-20261217/`.
- Struktur uji: slot 580 (H, LUKMAN LATIHAN 9998736855, dipindah dari slot 458), 581 (F), 582 (E), 583 (G), 584 (G tanpa H). FITRI (slot 500) kini di bawah 580 dan DINDA (slot 499) di bawah 500. Struktur sebelum uji ada di `struktur-sebelum-uji.json` di folder cadangan yang sama.
- Akun mobile LUKMAN LATIHAN ditambahkan ke `~/Downloads/akun-uji-hris.txt`.

## Yang perlu diketahui

- Struktur G dan H harus lengkap dan terisi. Posisi G atau H yang kosong membuat PTK lebih mudah auto approve.
- Belum diubah: di draft SO Setup, posisi paling atas yang diubah tampil dua kali sampai Submit Draft. Setelah Submit tampil benar.

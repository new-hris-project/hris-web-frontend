# QA: error di C&B Approval dan Business Trip (16-12-2026)

Laporan rekan: C&B Approval memanggil server sekitar 10 kali per detik bila gagal memuat dan teksnya masih bahasa Indonesia; layar Business Trip menyembunyikan error sehingga terlihat seperti "tidak ada data".

| Ringkasan | |
|---|---|
| Branch | `full-api` |
| File | `91-hris-rec-cnb.js`, `95-hris-rec-cnbapp.js`, `99-hris-bt-dash.js`, `100-hris-bt-trip.js` |
| Skema DB, API, hak akses | Tidak berubah |

## Penyebab

- C&B Approval: `render()` memuat ulang daftar selama belum pernah berhasil. Setiap gagal memanggil `render()` lagi, jadi berputar tanpa henti. Tab Recruitment process di detail punya pola yang sama.
- Business Trip: error hanya menjadi toast. Daftar kosong lalu menampilkan teks "No trips…", "Every issued ticket is realised", atau "No reschedule is waiting for you".

## Sebelum → Sesudah

| Layar | Sebelum | Sesudah |
|---|---|---|
| C&B Approval, daftar gagal | 58 panggilan dalam 5 detik, toast menumpuk | 1 panggilan, pesan error + Try again |
| C&B Approval, detail gagal | Selalu "tidak ditemukan" | Pesan error + Try again; 404 = "C&B proposal not found." |
| C&B Approval, tab Recruitment process gagal | Berputar memanggil server | 1 panggilan, alasan dari server + Try again |
| C&B Approval, bahasa | Indonesia | Inggris: daftar, detail, lembar proposal, dialog Approve / Request revision |
| BT Request, Accommodation & Transport | "No trips…" | "The trips could not be loaded." + alasan + Try again |
| Realization | "Every issued ticket is realised" | "The realisations could not be loaded." + Try again |
| Reschedule Approvals | "No reschedule is waiting for you" | "The reschedules could not be loaded." + Try again |
| Purchase Report | Pesan error dengan total 0, atau data periode lama | Total "-", pesan error + Try again |
| Dashboard | Angka lama tampil seolah sesuai filter baru | Peringatan bahwa angka bukan untuk filter yang dipilih |
| Daftar yang dimuat ulang diam-diam lalu gagal | Hanya toast | Data lama tetap, dengan "This list may be out of date." |

Menu yang pernah gagal mencoba lagi satu kali saat dibuka ulang.

## Hasil test (browser 3390, akun `vphr.uji` dan `om.uji`)

Kegagalan disimulasikan di browser: jawaban server diganti 404/500. Kondisi normal memakai server asli.

| Kasus | Hasil |
|---|---|
| Versi lama diulang: C&B 58 panggilan / 5 detik; BT "No trips to process" | Bug terbukti |
| C&B gagal, pindah tab, Try again (masih gagal), Try again (server normal) | 1 panggilan per langkah; data tampil |
| C&B detail 500 dan 404, tab Recruitment process 500 | OK |
| C&B detail: 5 tab, dialog Approve dan Request revision, wajib isi Note | OK, dialog dibatalkan; tidak ada keputusan yang dikirim |
| Tab Recruitment process berhasil | Dites dengan jawaban tiruan (lihat temuan) |
| BT Request, A&T, Realization, Reschedule Approvals, Purchase Report, Dashboard: gagal lalu pulih | OK |
| Lembar proposal dan dialog di Offering (tanpa `en`) | Teks Indonesia tidak berubah (dicek lewat fungsinya, layar Offering tidak dibuka) |

## Temuan, belum diubah

- Tab Recruitment process mengikuti User Group, bukan jabatan. `vphr.uji` semula ditolak ("This record belongs to another recruiter.") karena grupnya hanya punya C&B Approval. Setelah grup uji UJI-VPHR diberi C&B Proposal (hanya lihat, tanpa tombol), tab terbuka dan menu Recruitment Process ikut muncul. Kode tidak diubah; grup VP HR di production perlu setting yang sama bila tab itu dibutuhkan.
- Nama komponen gaji dan benefit (mis. "Tunjangan Prestasi", "Hari Cuti") tetap Indonesia karena berasal dari master. Penjelasan rumus (ikon info) berasal dari portal.
- C&B Proposal dan Offering masih berbahasa Indonesia; laporan hanya menyebut C&B Approval.

## Perubahan field & kontrak data (untuk developer / AI)

API, field, dan skema DB tidak berubah. Di frontend:

- `RCNB.sheetView(s,{en:1})`, `RCNB.note({en:1,…})`, `RCNB.ieCard(kode,redraw,1)`, `RCNB.prop(code,i01,i31,1)`, `RCNB.benText(n,t,1)` = teks Inggris. Tanpa argumen itu hasilnya sama seperti sebelumnya.
- Fungsi baru `btErr(judul,pesan,aksi)` di `100`. Aksi baru: `caref`, `cadref`, `caproc`, `btrsr`.
- Aturan: pemuatan data dari dalam `render()` harus berhenti bila `P.err` terisi.

# QA: pengerasan keamanan `prototype/` dari sisi tim Evan, 13-12-2026

Latar: rekan menandai temuan pentest #8, #11, #12, #16 untuk folder `prototype/` ("perlu izin Evan"), tetapi isi temuannya tidak sampai ke kami. Atas permintaan pengguna ("kerjakan dari sisi kita", izin menyentuh `prototype/` sudah diberikan), kami memeriksa sendiri file `prototype/` milik tim Evan (Recruitment 76–97, Business Trip 98–101/105, Medical 102–104, Struktur 106, IDP 110, Request Leave 111, PDR 112, Time ESS 113, Home 114, C&B 176, kop surat 177). **Ini pemeriksaan mandiri, belum tentu sama dengan #8, #11, #12, #16.** Bila teks asli temuan itu datang, cocokkan satu per satu.

## Ringkasan

| # | Temuan | Risiko | Status | File |
|---|---|---|---|---|
| K1 | `toast()` memasukkan pesan mentah ke `innerHTML`; 44 pemanggil di file kita mengirim `e.message`/`j.message` dari server tanpa escape. Pesan server bisa memuat teks yang diketik orang (nama, alasan, catatan), sehingga HTML bisa disisipkan ke layar HR | Sedang (CSP `script-src 'self'` menahan script, tetapi HTML/teks palsu tetap bisa tampil) | Diperbaiki | `src/04-engine.js` |
| K2 | File yang dibuka di tab baru (lampiran klaim Medical, file Business Trip, file Recruitment C&B) memakai tipe MIME dari server. File HTML/SVG yang diunggah bisa terbuka sebagai halaman di origin HRIS | Rendah-sedang (CSP menahan script inline; tetap pengerasan wajib) | Diperbaiki | `78`, `91`, `101`, `102` |
| K3 | `esc()` tidak meng-escape tanda kutip tunggal `'` | Rendah | Diperiksa: tidak ada atribut berkutip tunggal yang diisi `esc()` di file kita; tidak diubah | - |
| K4 | `eval`, `new Function`, `javascript:`, `document.write` dari data, `localStorage`/`sessionStorage` | - | Tidak ditemukan (kecuali `document.write` halaman laporan psikotes ke jendela buatan sendiri, berisi `esc()`) | - |

## Sebelum → Sesudah

**K1 `toast()`**
- Sebelum: `t.innerHTML='...<span>'+m+'</span>'`.
- Sesudah: `...+toastHtml(m)+...`. `toastHtml` mengurai pesan di `<template>` (inert), hanya mempertahankan tag `b, i, strong, em, br, code` tanpa atribut (kecuali `style="user-select:all;word-break:break-all"` pada `code`, dipakai tautan salinan); tag lain diganti teksnya. Pemanggil yang memberi `<b>…</b><br>…` dan teks ber-`esc()` tampil sama seperti sebelumnya.

**K2 file di tab baru**
- Sebelum: `new Blob([...],{type:j.mime_type})` (102), `await r.blob()` (101, 91) dibuka dengan `w.location=<blob url>`.
- Sesudah: `safeBlob(parts,type)` (didefinisikan di `78-hris-rec-kit.js`): hanya `application/pdf` dan `image/png|jpeg|gif|webp` yang mempertahankan tipe; selain itu `application/octet-stream` (diunduh, tidak dirender).

## Test

| Pemeriksaan | Hasil |
|---|---|
| `toastHtml` di Chrome (headless) dengan 9 masukan: markup sah, `<img onerror>`, `<script>`, `<a href=javascript:>`, `<code style=…>` sah dan berbahaya, `<b onclick>`, entitas ter-escape, `null` | Sesuai: markup sah tetap, yang berbahaya dibuang |
| `node --check` pada 5 file yang berubah | OK |
| Build `node scripts/build-hris-server.mjs` | OK (`dist-server/hris.js` 4034 KB) |
| Server 3390 dijalankan, halaman login dimuat, bundel `app.js` memuat `toastHtml` dan `safeBlob`, tanpa SyntaxError di konsol | OK (hanya 401 yang wajar sebelum login) |

**Belum diuji:** alur sesudah login di layar nyata (membuka lampiran PDF/gambar dari Medical, Business Trip dan Recruitment, serta toast dengan pesan server asli); login butuh akun uji dan database lokal full-api. Pemeriksaan kode bersifat penyaringan pola dan pembacaan, bukan audit baris demi baris: sekitar 960 titik penyambungan string HTML di file kita tidak ditinjau satu per satu (hampir semuanya angka, ikon, atau hasil `esc()`). Sebaiknya rekan menguji ulang dengan alatnya.

## Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada perubahan field, endpoint, respons API, mapping form↔server, maupun nama method yang di-rename.
- Global baru di bundel frontend: `window.safeBlob(parts,type)` (tipe MIME yang aman untuk dibuka di tab) dan fungsi `toastHtml(m)` di `src/04-engine.js`.
- Perilaku baru `toast(m)`: `m` boleh memuat hanya tag `b,i,strong,em,br,code`; tag/atribut lain dibuang. Kode baru yang menaruh teks dari server ke `toast()` tetap sebaiknya memakai `esc()`.
- Tampilan tidak berubah untuk pesan yang sah. Skema DB tidak berubah.

## Tambahan 13-12-2026 malam (izin pengguna: kerjakan yang benar)
- **K3 dikerjakan:** `esc()` (`src/02-spec.js`) kini juga meng-escape `'` menjadi `&#39;`. Dicek: tidak ada atribut berkutip tunggal yang diisi `esc()` di `src`/`server`; teks yang tampil sama (entitas didekode browser). Dites: IDP dimuat normal, `esc("a'b\"<")` = `a&#39;b&quot;&lt;`.
- Teks asli temuan #8/#11/#12/#16 tidak tersedia; K1-K4 (toast, blob, esc, eval/JS) sudah mencakup pola umumnya. Bila ada butir lain di teks aslinya, kirim agar bisa dicek.
- Skema DB dan API tidak berubah.

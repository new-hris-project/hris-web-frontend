# Prompt untuk rekan: Struktur Organisasi tahap 2 (PCN / New Employee / Termination ↔ kotak jabatan)

Salin seluruh blok di bawah ke AI Anda (Claude Code atau lainnya) di folder kerja yang berisi `hris-backend/` dan `hris-web-frontend/`.

---

```
Konteks: HRIS baru (repo hris-backend = Laravel API, hris-web-frontend = prototype JS). Modul Core HR
(PCN / Employee Movement, New Employee, Termination) dan Organization Design adalah tanggung jawab saya.
Rekan saya (modul Time & Benefit dan Talent) sudah mengerjakan tahap 1 struktur organisasi pada 10-12-2026,
belum di-commit/push saat ditulis. Saya ingin MEMAHAMI dan MENGECEK dulu, belum mengubah apa pun.

Langkah 1. Baca dan pahami (jangan ubah kode):
- hris-web-frontend/docs/QA-STRUKTUR-ORGANISASI-10-12-2026.md: apa yang berubah di tahap 1,
  termasuk bagian "Perubahan field & kontrak data".
- hris-web-frontend/docs/RANCANGAN-STRUKTUR-ORGANISASI-KONSEP-LAMA.md dan
  hris-web-frontend/docs/RANCANGAN-RECRUITMENT-STRUKTUR-ORGANISASI.md (bagian 8 = keputusan).
- Kode tahap 1:
  - hris-backend/app/Http/Controllers/Hris/OrganizationController.php
  - hris-backend/app/Services/Hris/OrganizationAccess.php
  - hris-backend/app/Services/Hris/EmployeeSlotCheck.php
  - hris-backend/app/Http/Controllers/SOController.php (cari groupOutsidePosition, slotCheck,
    isPeopleActive, peopleWarning, change_request)
  - hris-backend/app/Services/Hris/Bridge/LegacySync.php (tidak lagi menulis tabel struktur)
  - hris-web-frontend/prototype/server/106-hris-org.js (layar Organization Structure + SO Setup)
  - test: hris-backend/tests/Feature/Hris/OrganizationTest.php, LegacySyncTest.php
- Modul posting yang akan terdampak tahap 2 (baca saja):
  hris-backend/app/Services/Hris/Transactions/MovementModule.php (PCN), EmployeeModule.php (New Employee),
  TerminationModule.php.

Ringkasan konsep (supaya saya cepat paham):
- Struktur memakai konsep app lama "slot / kotak jabatan": tabel lama hr_master_2026.mst_struktur_organisasi,
  mst_struktur_organisasi_detail (kotak: id_trn_posisi, grup level A–J, atasan id_so_detail, budget, layer),
  hr_transaksi_2026.trn_struktur_organisasi (siapa duduk di kotak), plus tabel change request (draft).
  Portal recruitment (PTK) dan MSS membaca tabel ini.
- HRIS baru memanggil SOController lama di proses yang sama lewat /hris-api/organization/{path}; hak akses =
  menu + tombol User Group (/organization_structure, /so_setup: Add/Edit/Delete/Post).
- Struktur diedit MANUAL di SO Setup (draft lalu Submit Draft, langsung berlaku, tanpa approval seperti app lama).
- Jabatan karyawan tetap dikelola terpisah oleh PCN/New Employee/Termination (tabel employees,
  employee_assignments). PCN TIDAK menulis ke struktur maupun ke trn_riwayat_posisi (tabel lama itu sudah tidak
  diisi sejak HRIS baru).
- Tahap 1: SO Setup mencocokkan karyawan ke data HRIS baru: tambah karyawan wajib Active di HRIS; jabatan /
  department / grup level berbeda = PERINGATAN ("Jabatan tidak sesuai"), bukan blokir; karyawan Inactive = kursi
  kosong. Grup level kotak wajib di dalam rentang level jabatannya.

Langkah 2. Cek tahap 1 berjalan (lokal):
- cd hris-backend && APP_ENV=hristest php vendor/bin/phpunit tests/Feature/Hris/OrganizationTest.php
  (lalu LegacySyncTest.php). Harapan: OK.
- Buka http://127.0.0.1:3200/hris#/so_setup dan #/organization_structure (build frontend dulu:
  cd hris-web-frontend && node scripts/build-hris-server.mjs).
- Laporkan ke saya: apa yang menurutmu belum jelas / berisiko, terutama terhadap PCN, New Employee, Termination.

Langkah 3. JANGAN dikerjakan sebelum saya setuju. Usulan tahap 2 dari rekan saya (pelajari dan beri pendapat):
- PCN: field baru "Kotak jabatan tujuan" (hanya kotak yang masih kosong, sesuai jabatan & department tujuan).
  Validasi: kursi masih kosong, level baru masuk grup kotak. Post: karyawan pindah dari kotak lama ke kotak baru
  (kotak lama kosong → bisa PTK pengganti). Unpost: kembali ke kotak lama. PCN tanpa perubahan jabatan tidak
  perlu kotak.
- New Employee: field "Kotak jabatan" wajib; dari Recruitment otomatis terisi dari PTK. Approve/Post: karyawan
  duduk di kotak itu.
- Termination: saat karyawan menjadi Inactive (sehari setelah tanggal efektif), keluar dari kotaknya; Unpost
  mengembalikan bila kotak belum diisi orang lain.
- SO Setup tetap untuk menyusun kotak dan koreksi manual; peringatan "Jabatan tidak sesuai" tetap ada.
- Pertanyaan yang harus diputuskan:
  1) Bila struktur punya draft yang belum di-Submit, PCN mengubah struktur final atau masuk draft?
  2) Karyawan lama yang belum punya kotak: PCN wajib pilih kotak atau boleh dilewati?
  3) Mass Change / Upload PCN wajib menyertakan kotak?
  4) Perlu kolom baru untuk menyimpan "kotak tujuan" di transaksi? (perubahan skema DB: wajib izin saya dulu)

Aturan kerja:
- Jawab dalam Bahasa Indonesia. Jangan tampilkan isi .env, password, token.
- Jangan commit/push sebelum saya minta. Commit backend ikuti hris-backend/AGENTS.md.
- Laporkan setiap perubahan tabel/skema DB dan minta izin dulu.
- Setiap perubahan field/kontrak API dicatat di dokumen QA bagian "Perubahan field & kontrak data".
- Kalau ragu, tanya saya.
```

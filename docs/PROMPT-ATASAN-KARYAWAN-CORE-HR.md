# Prompt untuk rekan (Core HR): isian "Atasan langsung" karyawan di HRIS

Salin seluruh blok di bawah ke AI Anda (Claude Code atau lainnya), di folder kerja yang berisi `hris-backend/` dan `hris-web-frontend/`.

---

```
Konteks: HRIS baru (hris-backend = Laravel API, hris-web-frontend = prototype JS). Modul Core HR (New Employee, PCN /
Employee Movement, data karyawan) adalah tanggung jawab saya. Rekan saya (modul Time & Benefit dan Talent) menemukan
bahwa karyawan baru tidak punya atasan sama sekali. Keputusan pemilik produk (10-12-2026):
1. HRIS punya isian "Atasan langsung" karyawan: di New Employee, dan bisa diubah lewat PCN.
2. HRIS jadi SUMBER UTAMA atasan, lalu nilainya disalin ke tabel lama hr_master_2026.mst_biodata.nik_superior_01
   supaya approval mobile ESS (cuti, Business Trip, Medical, dll.) tetap jalan tanpa mengubah aplikasi mobile.
3. Isian awal atasan dari Recruitment (Pass Onboarding) = Report To offering letter; HR boleh mengganti di New Employee
   sebelum approve.

Kondisi sekarang (cek dulu, jangan langsung ubah):
- Kolom hris.employees.manager_employee_id (FK ke employees.id) SUDAH ADA (migration 2026_12_01_000002). Terisi hanya dari
  impor awal (187 dari 192 karyawan aktif di data lokal). Tidak ada transaksi (New Employee, PCN) yang mengisi/mengubahnya.
- Pembaca manager_employee_id: app/Services/Hris/DirectSuperior.php (exit clearance) dan
  app/Services/DinasHierarchyService.php::superior_niks (atasan otomatis Dinas Special Access, sejak 10-12-2026).
- Pembaca mst_biodata.nik_superior_01/_02: api-employee-self-service (semua approval ESS), DirectSuperior (cadangan),
  hris-backend DinasApproverService, DinasOMCreateController, Http/Resources/UserResource.
- config/hris_new_employee.php 'profile': belum ada field atasan.
- Recruitment SUDAH mengirim atasan (dikerjakan rekan, 10-12-2026):
  - portal api-portal-recruitment HrisTransfer::build: employee_profile.nik_atasan = Report To offer.
  - hris-backend app/Services/Hris/Bridge/RecruitmentNewEmployee::map meneruskannya sebagai
    profile.manager_employee_no HANYA bila config('hris_new_employee.profile') punya key 'manager_employee_no'.
  - Test: tests/Feature/Hris/RecruitmentSuperiorTest.php.
  => Kalau Anda memakai NAMA FIELD 'manager_employee_no' (berisi employee_no / NIK atasan), data dari onboarding langsung
     masuk tanpa perubahan lain. Kalau memilih nama lain, ubah juga RecruitmentNewEmployee::map dan test-nya.

PERINGATAN LegacySync (app/Services/Hris/Bridge/LegacySync.php, aktif bila HRIS_LEGACY=on): ia MENGHAPUS lalu mengisi ulang
mst_biodata tanpa nik_superior_01/_02, jadi atasan ESS semua karyawan hilang. Pemilik produk minta LegacySync JANGAN diubah
sebelum didiskusikan. Untuk langkah penyalinan (poin 2), tanyakan dulu ke pemilik produk apakah lewat LegacySync atau
ditulis langsung saat posting.

Langkah:
1. Baca dan pahami kode di atas, MovementModule.php (PCN), modul New Employee, config/hris_new_employee.php,
   config/hris_employee.php, layar New Employee (prototype/server/42-hris-newemp.js) dan PCN di frontend.
2. Usulkan rancangan ke saya sebelum mengubah: field (nama 'manager_employee_no', tipe pilih karyawan aktif, wajib atau
   tidak), validasi (bukan diri sendiri, karyawan aktif), di mana ditampilkan (New Employee, PCN, data karyawan/PDC),
   kapan employees.manager_employee_id ditulis (saat New Employee Approve/Post, saat PCN berlaku efektif), dan cara
   menyalin ke mst_biodata.nik_superior_01.
3. Setelah saya setujui: kerjakan + test (per file: APP_ENV=hristest php vendor/bin/phpunit tests/Feature/Hris/<File>Test.php).
4. Catat setiap perubahan field/endpoint di dokumen QA modul Anda, bagian "Perubahan field & kontrak data".
   Tidak ada perubahan skema DB yang diperlukan (kolom sudah ada); kalau ternyata perlu, laporkan dulu.
```

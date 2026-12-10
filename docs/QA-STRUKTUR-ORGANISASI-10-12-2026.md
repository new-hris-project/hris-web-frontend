# QA Struktur Organisasi (10-12-2026)

Keputusan pengguna: **konsep struktur app lama (slot/kotak jabatan), tampilan HRIS baru.** Data tetap di tabel lama (`hr_master_2026.mst_struktur_organisasi[_detail]`, `hr_transaksi_2026.trn_struktur_organisasi`, tabel change request), yang juga dibaca portal recruitment dan MSS. HRIS memanggil `SOController` lama di dalam proses yang sama lewat `/hris-api/organization/{path}` (pola yang sama dengan Business Trip / Medical).

Rancangan: `hris-web-frontend/docs/RANCANGAN-STRUKTUR-ORGANISASI-KONSEP-LAMA.md`, `hris-web-frontend/docs/RANCANGAN-RECRUITMENT-STRUKTUR-ORGANISASI.md` (bagian 8).

## Ringkasan

| # | Hal | Status |
|---|---|---|
| S1 | LegacySync berhenti menulis tabel struktur | Selesai |
| S2 | Department/jabatan karyawan dikelola terpisah; beda = peringatan "Jabatan tidak sesuai" | Selesai |
| S3 | Approval SO | Mengikuti app lama: Submit Draft langsung berlaku (app lama tidak punya alur approval) |
| 1 | Grup level slot harus di dalam rentang level jabatan | Selesai |
| 2 | Layar Organization Structure (daftar + bagan + cari) | Selesai |
| 3 | Layar SO Setup (SO Final, Change Request, tambah/edit jabatan, tambah/keluarkan karyawan, MPP, Submit) | Selesai |
| 4 | Cek karyawan dicocokkan ke HRIS baru, bukan `trn_riwayat_posisi` (tahap 1) | Selesai |
| 5 | PCN / New Employee / Termination memilih slot (tahap 2) | Ditunda pengguna |

## Sebelum → Sesudah

1. **Menu struktur.** Sebelum: `/organization_structure` dan `/so_setup` hanya tampilan prototype (view only). Sesudah: `106-hris-org.js` membaca/menulis struktur lama lewat proxy; hak akses = menu + tombol User Group.
2. **LegacySync.** Sebelum: setiap sinkron menghapus dan membuat ulang struktur (satu slot per karyawan, hampir tanpa atasan), sehingga editan HR hilang. Sesudah: tabel struktur tidak disentuh.
3. **Grup level slot.** Sebelum: slot boleh diberi grup apa saja (mis. Driver grup A). Sesudah: ditolak, contoh "Tingkat jabatan A tidak sesuai dengan jabatan Crewing (level C1–C5)".
4. **Cek karyawan.** Sebelum: API lama mewajibkan riwayat di `trn_riwayat_posisi`, yang tidak diisi HRIS baru → semua karyawan ditolak "Biodata tidak ditemukan" dan semua kartu berperingatan. Sesudah: karyawan wajib ada dan aktif di HRIS baru; jabatan/department/grup dibandingkan dengan data karyawan HRIS baru; beda = peringatan, bukan blokir; karyawan Inactive = kursi kosong "perlu pengganti".
5. **Detail jabatan (bug lama).** Sebelum: `struktur_organisasi?id_so_detail=` crash (500) jika struktur tidak punya atasan. Sesudah: tampil.
6. **Pencarian jabatan form (bug lama).** Sebelum: `trn_posisi` crash jika ada jabatan tanpa department. Sesudah: kolom kosong, halaman tetap tampil.
7. **Bagan.** API lama mengirim slot terpilih dua kali → layar menampilkan satu kartu per slot.

8. **Jabatan hanya alias (bug lama).** Sebelum: form dan API membolehkan jabatan tanpa posisi (cukup alias), padahal kolom `mst_struktur_organisasi_detail.id_trn_posisi` NOT NULL → draft tersimpan tetapi Submit Draft gagal "Terjadi kesalahan ketika memasukkan change request". Sesudah: Position wajib (form + API "Posisi wajib dipilih"); alias tetap opsional sebagai nama tampilan.
9. **Jabatan baru di draft yang diedit lagi.** Sebelum: Submit menjalankan baris Create lama dulu (nilai lama), baru Update. Sesudah: edit digabung ke baris Create (`mergeDraftSlotEdits`), sehingga jabatan dibuat sekali dengan nilai terakhir; jika tetap tanpa posisi: "Posisi wajib dipilih untuk jabatan X sebelum Submit Draft".
10. **Pesan penolakan saat Submit.** Sebelum: semua penolakan di dalam Submit berubah menjadi "Terjadi kesalahan…". Sesudah: pesan aslinya sampai ke user (tetap di-rollback).
11. **Keluarkan karyawan Inactive.** Sebelum (layar 106): tombol Remove employee hanya untuk karyawan aktif, jadi pemegang Inactive tidak bisa dikeluarkan. Sesudah: semua yang tercatat bisa dikeluarkan (seperti app lama), dialog memberi chip "Inactive" dan menutup sendiri bila kotak kosong.
12. **Layar 106 lain:** judul bagan + MPP memakai nama jabatan terpilih; pemilih jabatan menampilkan department/ID agar jabatan bernama sama bisa dibedakan; edit jabatan alias-only tidak lagi mengosongkan alias; hasil cari daftar struktur yang datang terlambat tidak menimpa hasil terbaru; id CR hanya dikirim bila draft Open.

## Matriks test

| Test | Hasil |
|---|---|
| `OrganizationTest`: hak menu/tombol (view, Add/Edit, Post, Approve, tanpa menu, path di luar modul) | OK |
| `OrganizationTest`: grup A untuk jabatan B1–B3 ditolak | OK |
| `OrganizationTest`: `EmployeeSlotCheck` (cocok, beda jabatan+grup, Inactive, NIK tidak dikenal) | OK |
| `LegacySyncTest` (2): struktur tidak ditulis, struktur buatan SO Setup tetap | OK |
| `MedicalAndChangeTest` (3), `RecruitmentPortalTest` (11) | OK |
| Browser (uatadmin): daftar + bagan + cari, MPP, Edit Crewing level A ditolak, budget 1→2 + Submit (CR 1) → tabel final + MPP berubah | OK |
| Browser/API: pindah Rizky 395→396 di draft CR 2 → peringatan "Jabatan tidak sesuai", kotak lama "1 vacant" | OK |
| Tambah karyawan yang sudah punya kotak di struktur yang sama → ditolak (aturan lama) | OK |
| Organization Structure: cari nama jabatan / NIK, bagan jabatan terpilih + bawahan, MPP | OK |
| SO Setup: cari struktur, SO Final read-only (tanpa tombol ubah) | OK |
| Form: tanpa Position ditolak, layer ≤ atasan ditolak, pilihan atasan tanpa diri sendiri & bawahan | OK |
| Tambah jabatan baru di draft, edit lagi (budget 3, pilih Position Crewing · HOLDING) → Submit → slot 579 di tabel final | OK |
| Keluarkan ANDI (Inactive) → masukkan lagi ditolak "tidak aktif atau tidak ditemukan di HRIS" | OK |
| Kembalikan Rizky ke Shipping Admin lewat pemilih karyawan → tanpa peringatan; Submit CR 2 | OK |
| Tampilan per hak (simulasi menu User Group): lihat saja / Edit saja / lengkap | OK |
| `OrganizationTest` (3, termasuk tolak jabatan tanpa posisi) | OK |

## Observasi

- Data lokal hasil LegacySync lama: 195 slot, satu per karyawan, hampir semua tanpa atasan. Production perlu struktur disusun ulang di SO Setup (atau data struktur lama production dipakai apa adanya).
- Draft uji CR 1 dan CR 2 sudah di-Submit. Data uji di struktur final: budget Crewing (396) = 2; slot baru 579 "Uji Slot Alias" (posisi Crewing, grup C, budget 3) di bawah Crewing; ANDI 9988001423 keluar dari 551.
- Submit Draft aman secara transaksi: semua tabel struktur (`mst_struktur_organisasi_detail`, `hr_transaksi_2026.trn_struktur_organisasi`, `trn_struktur_organisasi_coordinated`) ditulis lewat satu koneksi default (`hr_master_2026`, nama tabel memakai prefix database), sehingga `DB::beginTransaction()` mencakup semuanya. Terbukti: dua Submit yang gagal tidak meninggalkan data setengah jadi.
- Hak tanpa menu SO Setup tetap ditolak server (403); layar dites lewat simulasi menu, bukan login user non-admin (menghindari membaca cookie/password ke percakapan).
- Hak: `/organization_structure` view; `/so_setup` view + Add (tambah jabatan), Edit (edit jabatan, tambah karyawan), Delete (keluarkan karyawan), Post (Submit Draft), Approve (approved/rejected lama, tidak dipakai layar).

## Skema DB

**Tidak berubah** untuk struktur organisasi. (Perubahan skema hari ini hanya kolom `nik_penandatangan` di portal, lihat QA Recruitment R-16.)

## Perubahan field & kontrak data (untuk developer / AI)

- **Endpoint baru HRIS:** `GET|POST|PATCH /hris-api/organization/{path}` → `Hris/OrganizationController` (basis `LegacyModuleController`), hak dari `Services/Hris/OrganizationAccess` (kunci `hris_web.organization.*` → menu/tombol User Group).
- Rute lama yang dipakai layar: `GET list_department?page&limit&text`, `GET struktur_organisasi[?id&type=draft|id_so_detail]`, `POST change_request {id_so, id?(CR, hanya bila draft Open), change_so{type_cr:'so_detail',type:Create|Update,id,id_trn_posisi,alias,kode_group_tingkat_jabatan,id_parent,budget,is_coordinated,layer,horizontal} | change_people{type_cr:'trn_people',type:Create|Delete,id_so_detail,id?,nik}}`, `POST submit_draft/{id}`, `GET trn_posisi?page&limit&text&aktif=1`, `GET employees?search`.
- `config/access_routes.php`: `GET employees` juga untuk `hris_web.organization.so_setup.assign_employee`.
- `SOController::change_request` (`change_so`): `id_trn_posisi` wajib ("Posisi wajib dipilih"). `submit_draft`: edit jabatan draft digabung ke Create; penolakan di dalam Submit membawa pesannya sendiri.
- `SOController::change_request`: validasi baru grup level slot ⊂ rentang level jabatan (`groupOutsidePosition`); tambah karyawan tidak lagi butuh `trn_riwayat_posisi`, tetapi wajib aktif di HRIS (`"Karyawan {nik} tidak aktif atau tidak ditemukan di HRIS"`).
- `people[].vacant` = karyawan tidak Active di `employees` (atau tidak dikenal HRIS). `people[].warning` = `"1. Jabatan tidak sesuai"` (kode jabatan/department slot dari `master_records /trn_posisi` ≠ `employees.job_title_code/department_code`) dan/atau `"Tingkat jabatan tidak sesuai"` (grup slot ≠ `kode_jl_group` dari `employees.job_level_code`). Sumber baru: `Services/Hris/EmployeeSlotCheck`.
- `HRTransaksiController` list `trn_posisi`: `kode_department`/`nama_department`/`kode_posisi`/`nama_posisi` boleh `null`.
- `LegacySync`: tidak lagi menulis `mst_struktur_organisasi`, `mst_struktur_organisasi_detail`, `trn_struktur_organisasi`.
- Frontend: `prototype/server/106-hris-org.js` (baru, di `scripts/build-hris-server.mjs`).

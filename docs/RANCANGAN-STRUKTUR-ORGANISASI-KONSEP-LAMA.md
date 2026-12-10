# Rancangan: Struktur Organisasi HRIS baru memakai konsep lama (slot), tampilan baru

Status: **RANCANGAN** (10-12-2026). Belum ada kode struktur organisasi yang diubah.

Permintaan pengguna: "ubah konsep struktur organisasi nya ke yang lama, tapi tampilan nya mengikuti yang baru". Konsep lama dipilih karena garis lapor, kursi kosong, budget, dan riwayat penempatan menempel di kursi (slot), bukan di orang.

## 1. Temuan

- **API struktur organisasi HRIS lama masih ada di hris-backend** (`app/Http/Controllers/SOController.php`, 1.501 baris; rute di `routes/api.php` ~1049–1061; kunci akses di `config/access_routes.php` ~1190–1205):

  | Endpoint | Fungsi |
  |---|---|
  | `GET struktur_organisasi` | Pohon slot per struktur (`id`, `id_so_detail`, draft) |
  | `GET list_department` | Daftar department per struktur (paging + cari) |
  | `POST change_request` | Simpan perubahan ke draft (`change_so`, `change_people`) |
  | `POST submit_draft/{id}` | Ajukan draft |
  | `GET approval_list`, `POST approved_so/{id}`, `POST rejected_so/{id}` | Approval perubahan struktur |
  | `POST create_people`, `PATCH remove_people` | Tempatkan / lepas karyawan dari slot |
  | `PATCH so_history/{id}` | Riwayat |
  | `GET so_jabatan` | Daftar jabatan untuk slot |

- Tabel yang dipakai: `mst_struktur_organisasi`, `mst_struktur_organisasi_detail` (slot), `trn_struktur_organisasi` (penempatan), tabel change request (`trn_so_cr`, `trn_cr`, `trn_cr_approval`, …), serta `trn_posisi`/`trn_department`/`mst_posisi`. Ini tabel yang sama dengan yang dibaca portal recruitment dan MSS.
- **Layar app lama** (`~/Application Dev/hris/lib/modules/organization/struktur_organisasi`, ±3.100 baris):
  - SO Structure (pohon + org chart)
  - SO Setup (edit draft: slot, budget/MPP, alias, grup level, `allow_request_ptk`)
  - SO View
  - dialog form slot, MPP, assign/remove people
- **HRIS baru** sekarang hanya punya:
  - Organization Structure: tampilan saja, dibangun dari data karyawan
  - SO Setup prototipe: budget per department × jabatan, disimpan sebagai satu pengaturan terenkripsi `so`, berisi data contoh

## 2. Usulan (pola sama dengan Business Trip / Medical)

1. **Backend**: proxy `hris-api/organization/{path}` yang menjalankan rute `SOController` lama untuk user HRIS yang login. Dibangun di atas `LegacyModuleController`, yang sudah dipakai BT dan Medical. Hak akses = menu + tombol User Group HRIS:

   | Menu | Tombol | Hak |
   |---|---|---|
   | `/organization_structure` | – | Lihat |
   | `/so_setup` | – | Lihat |
   | `/so_setup` | Edit | Ubah draft |
   | `/so_setup` | Post | Submit |
   | `/so_setup` | Approve | Approve / reject |
   | `/so_setup` | Add / Delete | Assign / remove karyawan |

2. **Frontend (tampilan baru)**: layar Organization Structure dan SO Setup dibuat ulang mengikuti fitur app lama (spec dibaca dari kode lama), dengan desain HRIS baru, yaitu pohon kartu seperti di screenshot.
3. **Data**: tetap di **tabel lama**, jadi portal recruitment, MSS mobile, dan approval PTK langsung membaca data yang sama **tanpa diubah**. Tidak ada perubahan skema.
4. **Aturan baru dari keputusan pengguna**: grup level slot harus ada di dalam rentang level jabatannya. Dicek saat slot disimpan (`change_request`), dan pilihan grup di form dibatasi.
5. **SO Setup prototipe** (pengaturan `so`) tidak dipakai lagi dan diganti SO Setup berbasis slot. Datanya hanya contoh.

## 3. Hal yang harus diputuskan / diperhatikan

| # | Hal | Saran |
|---|---|---|
| S1 | **`LegacySync`** (`app/Services/Hris/Bridge/LegacySync.php`, aktif bila `HRIS_LEGACY=on`) **menghapus lalu mengisi ulang** `mst_struktur_organisasi(_detail)` dan `trn_struktur_organisasi` dengan 1 slot per karyawan. Kalau dibiarkan, struktur yang disusun di SO Setup akan tertimpa setiap kali sync berjalan. | `LegacySync` berhenti menulis 3 tabel struktur itu; struktur hanya diubah lewat SO Setup |
| S2 | Data karyawan HRIS baru (`employees.department_code`, `job_title_code`) vs slot yang diduduki: mana sumber utamanya? | Untuk tahap ini keduanya dirawat terpisah, seperti di app lama (penempatan slot lewat SO Setup). Peringatan "jabatan tidak sesuai" ditampilkan bila beda. Sinkronisasi otomatis lewat PCN/mutasi menyusul |
| S3 | Siapa approver perubahan struktur? | Mengikuti app lama: `approval_list` / `approved_so`, dengan hak tombol Approve SO Setup |
| S4 | Master organisasi/jabatan/level: HRIS baru (`master_records`) atau tabel lama? | Tetap di HRIS baru, disalin ke tabel lama lewat `LegacySync` (sudah ada untuk `mst_department`, `mst_posisi`, `trn_posisi`, …). Struktur hanya merujuk ke master itu |
| S5 | Org chart (tampilan bagan) | Ikut dibuat: tampilan pohon kartu ala HRIS baru, plus mode bagan |

## 4. Urutan kerja

1. Baca kode lama (3 layar + dialog + `SOController`) → tulis `spec-struktur-organisasi.md`.
2. Backend:
   - proxy `organization` + hak User Group
   - aturan grup level di `change_request`
   - S1 di `LegacySync`
   - test
3. Frontend:
   - Organization Structure (pohon, org chart, cari, filter)
   - SO Setup (draft, edit slot, MPP/budget, assign/remove, submit)
   - Approval
4. Uji E2E (draft → submit → approve → slot dipakai PTK di MSS/HRIS), dokumen `QA-STRUKTUR-ORGANISASI-<tgl>.md`.

## 5. Dampak

- **Portal recruitment, MSS mobile, approval PTK**: tidak diubah, karena membaca tabel yang sama. Data yang diatur di HRIS langsung terpakai.
- **HRIS baru**: menu Organization Structure dan SO Setup diganti. SO Setup prototipe (pengaturan `so`) tidak dipakai lagi.
- **`LegacySync`**: berubah (S1).
- **Skema DB**: tidak berubah.

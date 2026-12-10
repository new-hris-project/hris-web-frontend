# Rancangan: Recruitment membaca struktur organisasi HRIS baru

Status: **RANCANGAN, belum ada kode yang diubah** (10-12-2026). Permintaan pengguna: "sekarang harus baca ke struktur organisasi yang baru". Pengguna juga meminta agar struktur organisasi HRIS baru jangan diubah dulu.

Dokumen ini berisi:
- isi struktur organisasi HRIS baru saat ini;
- semua bagian Recruitment (portal + MSS) yang masih membaca struktur lama;
- usulan pengganti untuk masing-masing;
- prasyarat di struktur organisasi baru;
- keputusan yang dibutuhkan dari pengguna.

---

## 1. Struktur organisasi HRIS baru (yang ada sekarang)

Data dicek di DB lokal `hris`, tabel `master_records`, dan pengaturan `_setting`. Screenshot ada di `file-uji-lokal/screenshot-struktur-baru/`.

| Bagian | Menu | Isi | Data lokal |
|---|---|---|---|
| Organisasi | Organization Design (`/department`) | `kode`, `nama`, `parent_code` (induk), `kode_tipe_organisasi`, level organisasi | 989 |
| Organisasi per lokasi | (`/trn_department`) | `kode_department` + `kode_lokasi` | 1.884 |
| Jabatan | Job Title Design (`/posisi`) | `level_start`…`level_end` (rentang level), `kode_department`, `kode_parent` (jabatan atasan), job description/spec | 1.364; `kode_parent` terisi di 222 |
| Jabatan per organisasi per lokasi | (`/trn_posisi`) | `kode_department` + `kode_lokasi` + `kode_posisi` | 8.062 (950 organisasi, 240 lokasi) |
| Level | Job Level Design (`/tingkat_jabatan`) | `kode`, `kode_jl_group` (grup A–J) | 79 level, 10 grup; urutan PTK per grup (`urutan_ptk`) belum diisi |
| SO Setup | `/so_setup` | Per department: versi, status Draft/Active, daftar jabatan dengan `budget` dan `kode_group_tingkat_posisi`. Actual dan Vacant dihitung dari karyawan | 18 department, 75 jabatan, semua budget 1, grade kosong. Masih data contoh prototipe, disimpan sebagai satu nilai pengaturan `so` |
| Karyawan | Personal Data Center (`employees`) | `department_code`, `job_title_code`, `job_level_code`, `physical_location_code`, `manager_employee_id` (atasan langsung) | 194 karyawan; atasan langsung terisi 189 |
| Organization Structure | `/organization_structure` | **Hanya tampilan**: organisasi → jabatan → karyawan; jabatan tanpa orang tertulis "Vacant" | – |

### Yang tidak ada dibanding HRIS lama (`mst_struktur_organisasi_detail`)

| HRIS lama (slot) | HRIS baru |
|---|---|
| Slot = satu kursi dengan ID angka | Tidak ada. Paling dekat: jabatan × organisasi (× lokasi) |
| `budget` per slot | `budget` per jabatan × department di SO Setup (tanpa lokasi) |
| `id_so_detail` = slot atasan (garis lapor) | Tidak ada per kursi; hanya `employees.manager_employee_id` dan `posisi.kode_parent` |
| `kode_group_tingkat_jabatan` per slot | Dari rentang level jabatan + grup level (lebih konsisten, tidak bisa tidak sinkron) |
| `allow_request_ptk` per slot | Tidak ada |
| Karyawan ditempatkan ke slot (`trn_struktur_organisasi`) | Karyawan hanya punya department + jabatan + lokasi |
| Peringatan "Jabatan / Tingkat jabatan tidak sesuai" | Tidak ada |
| Slot khusus peran (Recruiter 17, VP HR, C&B, TM Manager) | Tidak ada; hak memakai tombol User Group HRIS |

---

## 2. Bagian Recruitment yang membaca struktur lama

Portal = `hris-ess-recruitment/api-portal-recruitment`; MSS = `hris-ess-recruitment/api-employee-self-service`, dipakai app mobile ESS.

| # | Fungsi | Kode sekarang | Data lama yang dibaca |
|---|---|---|---|
| F1 | Daftar kursi kosong untuk PTK (HRIS web) | portal `StrukturOrganisasiController::dropdown`, `OrgSlots` | slot aktif, `budget` − pemegang hari ini |
| F2 | Daftar kursi kosong untuk PTK (MSS mobile), termasuk PTK penggantian (orang yang keluar dari kursi itu) | MSS `vacantNodes`, `vacantPositions`, `createTalentRequest` | slot di bawah node pemohon dengan `allow_request_ptk=1`, kursi kosong, PTK pending per kursi |
| F3 | PTK magang (di luar budget) | MSS `internUnitFor`, `internPositions`, `createOutsideStructureRequest` | node pemohon dan node di bawahnya |
| F4 | Approver PTK (jumlah approver, "N huruf grup di atas") | portal `TalentRequest::approversFor`, `TalentRequestApproverPicker`; MSS `talentRequestApprovers`, `requesterNodeFor`, `TalentRequestApproverPicker` | rantai slot atasan + grup level slot + pemegangnya |
| F5 | Info PTK (posisi, department, lokasi, grup level) | portal `TalentRequest` (query list/detail), `CnbProposalSheet::ptkInfo`, `OrgSlots::namesForTalentRequest` | slot → `trn_posisi` → `trn_department` |
| F6 | Recruiter yang bisa di-assign ke PTK | portal `OfferingRoles::recruiters/isRecruiter` | slot 17 dan di bawahnya |
| F7 | Peran C&B, VP HR, TM Manager | portal `OfferingRoles::isCnb/isVpHr/isTalentManagementManager`, config `recruitment.php` (`*_so_detail_id`) | pemegang slot tertentu |
| F8 | Saran interviewer (atasan pemohon level 1..2) | portal `InterviewerController::dropdown` | rantai slot di atas pemohon |
| F9 | "Report To" di Offering Letter (atasan pertama grup ≥ E di atas slot PTK) | portal `ReportTo`, `OfferingLetter`, `TrnOfferingModel` | rantai slot di atas slot PTK |
| F10 | Nama jabatan karyawan dan alias slot (surat MCU/offering) | portal `EmployeePosition`, `OfferingRoles::positionName*`, `McuLetter`; MSS `PositionName` | riwayat posisi + slot |
| F11 | Level jabatan yang boleh di C&B/Offering | portal `CnbProposalSheet::allowedLevels/ptkLevelGroup`, `SlotLevelFit` (**belum di-commit**, 10-12) | grup level slot × rentang jabatan |
| F12 | Atasan karyawan untuk approval (dropdown) | portal `AtasanController` | `mst_biodata.nik_superior_01/02` |

Catatan:
- Persetujuan ESS lain (cuti, dinas, medical, notifikasi) di MSS memakai `mst_biodata.nik_superior_01/02`. Ini **bukan Recruitment** dan tidak termasuk rancangan ini, tetapi masalahnya sama: atasan di HRIS baru ada di `manager_employee_id`.
- `trn_talent_request.id_struktur_organisasi_detail` menyimpan ID slot lama. PTK lama (lokal: 2) tetap merujuk slot lama.

---

## 3. Usulan pengganti per fungsi

Arah umum yang disarankan: HRIS baru menyediakan **endpoint bridge baru** (`/hris-bridge/org/...` untuk portal, `/hris-ess/org/...` untuk MSS) dengan login yang sudah ada. Portal dan MSS memanggil endpoint ini dan tidak lagi membaca tabel `mst_struktur_organisasi_detail`.
- Alternatif: `LegacySync`, yang mengisi tabel lama dari HRIS. Ini **tidak disarankan**, karena menulis satu slot per karyawan, sehingga budget dan kursi kosong hilang.

| # | Pengganti yang diusulkan |
|---|---|
| F1/F2 | Kursi kosong = jabatan di SO Setup (versi **Active**) dengan `budget − karyawan aktif (department + jabatan) − PTK yang masih berjalan > 0`. Kunci kursi = `kode_department + kode_posisi` (+ `kode_lokasi` bila diputuskan per lokasi, lihat K1). PTK penggantian: karyawan yang resign/terminasi di jabatan itu (dari Termination HRIS). |
| F2/F3 | Siapa boleh request untuk jabatan apa: organisasi pemohon dan semua sub-organisasinya (pohon `parent_code`), lihat K3. |
| F4 | Rantai atasan = `manager_employee_id` pemohon ke atas. Grup level = `tingkat_jabatan.kode_jl_group` dari level karyawan; urutan "N huruf di atas" dari `urutan_ptk` JL Group (perlu diisi). |
| F5 | Disimpan di PTK: `kode_department`, `kode_posisi`, `kode_lokasi` dari kursi yang dipilih. Nama dibaca dari master HRIS. |
| F6 | Recruiter = user HRIS yang User Group-nya membuka Recruitment Process (endpoint HRIS `recruitment-recruiters` sudah ada), **atau** karyawan di organisasi "Recruitment & Selection". Lihat K4; sebelumnya pengguna memilih slot 17, tetapi slot tidak ada lagi di struktur baru. |
| F7 | C&B, VP HR, TM Manager = hak tombol User Group HRIS (sudah ada: `recruitment_cnb_approval.approve`, dll.), bukan pemegang slot. |
| F8 | Atasan pemohon 1..2 dari `manager_employee_id`. |
| F9 | Report To = atasan pertama dengan grup ≥ E. Sumbernya rantai `manager_employee_id` dari **pemohon PTK** (calon atasan kandidat), atau dari pemegang `kode_parent` jabatan PTK. Lihat K5. |
| F10 | Nama jabatan dari `employees.job_title_code` → master `/posisi`; alias = nama jabatan. |
| F11 | Level boleh = rentang `level_start…level_end` jabatan PTK. `SlotLevelFit` dan `ptkLevelGroup` (belum di-commit) **dihapus**, karena masalah grup slot tidak ada lagi. |
| F12 | Atasan = `manager_employee_id` (1 orang). Atasan ke-2 = atasan dari atasan bila dibutuhkan. |

---

## 4. Prasyarat di struktur organisasi HRIS baru (pengguna: jangan diubah dulu)

Perlu dikerjakan di HRIS baru **sebelum** recruitment bisa pindah:
1. **SO Setup jadi data asli.** Budget per jabatan untuk semua department (sekarang 18 department contoh). Perlu juga diputuskan apakah per lokasi (K1), dan alur Draft → Submit → Active (siapa yang menyetujui).
2. **Atasan langsung semua karyawan** (`manager_employee_id`) terisi dan dirawat, misalnya lewat PCN/mutasi.
3. **Urutan PTK per JL Group** (`urutan_ptk`) diisi.
4. Opsional: **jabatan atasan** (`kode_parent`) dilengkapi, bila K5 memilih jalur jabatan.
5. Opsional: penanda organisasi/jabatan yang **boleh request PTK** (pengganti `allow_request_ptk`), bila K3 memilih itu.

---

## 5. Dampak dan risiko

- **Skema DB berubah** (butuh persetujuan): `talent_recruitment.trn_talent_request` perlu kolom `kode_department`, `kode_posisi`, `kode_lokasi`. Kolom lama `id_struktur_organisasi_detail` dibiarkan untuk PTK lama. Tabel approver PTK (`trn_talent_request_approver.id_struktur_organisasi_detail`) juga terdampak.
- **App mobile ESS**: layar PTK MSS memakai `id_struktur_organisasi_detail` (angka). Kunci kursi baru berupa teks, jadi app perlu disesuaikan dan **rilis baru** (atau API mempertahankan bentuk lama dengan ID turunan).
- **PTK lama**: dibaca dengan cara lama sampai selesai, atau dimigrasikan.
- **Persetujuan ESS lain** (cuti, dinas, medical) masih memakai atasan lama: di luar rancangan ini, tetapi perlu rencana sendiri.
- **Besar pekerjaan**: sekitar 35 file di portal + MSS, endpoint bridge baru di hris-backend, layar PTK di HRIS (82) dan mobile.

---

## 6. Keputusan yang dibutuhkan dari pengguna

| # | Pertanyaan | Saran |
|---|---|---|
| K1 | Kursi kosong dihitung per **department** saja, atau per **department + lokasi**? | Per department + lokasi, karena jabatan di HRIS baru ada per lokasi (`/trn_posisi`) dan offering membutuhkan lokasi. Konsekuensinya SO Setup perlu kolom lokasi |
| K2 | Data dikirim lewat **endpoint bridge baru**, atau `LegacySync` mengisi tabel lama? | Endpoint bridge baru |
| K3 | Pemohon PTK boleh meminta untuk jabatan di **organisasinya dan sub-organisasinya**, atau perlu penanda khusus "boleh request PTK"? | Organisasi + sub-organisasi, hanya untuk karyawan yang punya bawahan (atasan langsung) |
| K4 | Daftar recruiter: dari **User Group HRIS** atau dari **organisasi Recruitment & Selection**? | User Group HRIS (endpoint sudah ada) |
| K5 | Report To di Offering Letter: dari rantai **atasan pemohon**, atau dari **jabatan atasan** (`kode_parent`)? | Rantai atasan pemohon |
| K6 | Setuju perubahan skema `trn_talent_request` (+ tabel approver PTK)? | Diperlukan |
| K7 | App mobile ESS disesuaikan dan dirilis ulang, atau API MSS mempertahankan bentuk lama? | API mempertahankan bentuk lama dulu (ID turunan), supaya mobile tidak perlu rilis bersamaan |
| K8 | Kode `SlotLevelFit` + `ptkLevelGroup` (belum di-commit): dibuang sekarang, atau dipakai sementara sampai perpindahan selesai? | Dibuang saat perpindahan dikerjakan; sampai saat itu disimpan tanpa commit |

---

## 7. Urutan kerja yang diusulkan (setelah keputusan)

1. Prasyarat §4 di HRIS baru (oleh tim/pengguna).
2. hris-backend: endpoint bridge `org/vacancies`, `org/superiors/{nik}`, `org/positions/{kode}`, `org/recruiters` + test.
3. Portal: F1, F4–F12 memakai bridge; migrasi skema PTK (K6); test unit + E2E PTK → New Employee.
4. MSS (api-ess): F2–F4 memakai bridge; bentuk respons sesuai K7; test.
5. HRIS FE `82` (PTK) dan, bila perlu, app mobile.
6. Dokumen QA Recruitment: bagian "Perubahan field & kontrak data".

---

## 8. Keputusan pengguna soal kelemahan struktur lama (10-12-2026)

1. **Grup level di slot**: tetap. Slot berisi grup level (A–J), dan karyawan berisi level detail (C2, D1). Perlu ditambah pengecekan: grup slot harus ada di dalam rentang level jabatannya, baik saat slot disimpan maupun lewat pilihan yang dibatasi. **Disetujui.**
2. **Dua sumber atasan**: `nik_superior_01/02` (approval ESS cuti/dinas/medical) dan slot atasan (PTK, interviewer, Report To) **dibiarkan seperti sekarang**, karena di lapangan memang dua sumber. Sentralisasi ke struktur mungkin dilakukan nanti.
3. **Peran khusus jangan di kode; harus diambil dari tabel.** Saat ini ada di `api-portal-recruitment/config/recruitment.php`:
   - `cnb_so_id` (C&B, dari env)
   - `vp_hr_kode_posisi` = JD003001 (VP HR)
   - `posting_so_detail_id` = 17 (TM Manager / posting)
   - `recruiter_root_so_detail_id` = 17 (tim recruiter)
   - `recruitment_manager_so_detail_id` = 17 (penanda tangan surat MCU)

   Cara penyimpanan di tabel menunggu keputusan pengguna.

### Keputusan lanjutan poin 3 (10-12-2026): peran lewat User Group, bukan struktur

- VP HR, Tim C&B, Recruiter, dan TM Manager ditentukan oleh **tombol User Group HRIS**. Tidak ada tabel peran baru, tidak ada perubahan skema, dan pengecekan kotak (17, JD003001, `cnb_so_id`) di portal dihapus.
- Pergantian orang dilakukan manual di User Manager. Pengguna menerima kekurangan ini.
- **Penanda tangan surat MCU** adalah anggota User Group "Recruitment Manager":
  - kalau anggotanya 1 orang, otomatis orang itu;
  - kalau lebih dari 1, user memilih penanda tangan saat membuat surat MCU.
- Recruiter untuk Assign Recruiter PTK: menunggu konfirmasi pengguna. Ini mengganti keputusan sebelumnya (slot 17).
- Approval PTK di MSS tetap memakai struktur (atasan–bawahan).

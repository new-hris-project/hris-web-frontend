# QA Modul Recruitment: disamakan dengan app lama (09-12-2026)

Modul Recruitment HRIS dibuat ulang agar **proses dan UX-nya sama dengan app Flutter lama** (`~/Application Dev/hris/lib/modules/recruitment`, backend portal `hris-ess-recruitment/api-portal-recruitment`), dengan desain HRIS. Module overview dan Recruitment Report Builder adalah fitur baru.
Semua layar dites di lingkungan lokal (UI + API port 3200, portal 8100, login kandidat 8124, Portal 2/web-career 3000, psikotes 8130/8131) dengan kandidat dummy **CAND2026120001** sampai menjadi New Employee di HRIS.

- Commit (org `new-hris-project`, `main`): backend `a9e0fcf`, frontend `2f3b372`, hris-ess-recruitment `caa0f4d`.
- Spec hasil baca kode lama: `recruitment-parity/specs/` (`spec-candidate-*.md`, `spec-process-{A,B,C}-*.md`, `spec-shortlist.md`, `spec-cnb-approval.md`, `spec-contract-letters.md`, `spec-dashboard.md`, `spec-onboarding-to-new-employee.md`).
- Runbook tes ulang: `recruitment-parity/RUNBOOK-TEST-RECRUITMENT.md`, skrip bantu di `recruitment-parity/tools/`.
- Akun uji: `uatadmin` (UI HRIS), kandidat `kandidat.uat01@contoh.test` (Portal 2), interviewer EKO PURNOMO DUMMY 9969863458 dan ANDI KUSUMA DUMMY 9988001423.

## Ringkasan

### Layar yang dibuat (frontend `prototype/server/`)

| File | Layar (menu app lama) | Status |
|---|---|---|
| `76-hris-rec-menu.js` | Menu Recruitment persis app lama (Psychotest & Onboarding tidak jadi menu), `RECTODO` kini kosong | ✅ |
| `77`, `79`, `80`, `81` | Master/Configuration, Recruitment Template, Form Template (tabel portal) | ✅ Dites |
| `78-hris-rec-kit.js` | Helper: `recPick`, `recAsk`, `recTabs`, `RECINP`, `recDownload`, `recFile64` | ✅ |
| `82-hris-rec-ptk.js` | PTK (Employee Request) + Job Vacancy | ✅ Dites |
| `83-hris-rec-cdb.js` | Candidate Database (+ `window.recProfileForm`) | ✅ Dites |
| `84-hris-rec-prof.js` | Profil kandidat bersama + form generik `window.recForm` | ✅ Dites |
| `85-hris-rec-cpdc.js` | Candidate Personal Data Center + Failed Candidates | ✅ Dites |
| `86-hris-rec-proc.js`, `87-hris-rec-step.js` | Recruitment Process: list, halaman step, Screening, checklist, Pass/Fail | ✅ Dites |
| `88-hris-rec-docs.js` | Documents, MCU, Technical Test | ✅ MCU dites; Documents/Technical Test tampil |
| `89-hris-rec-intv.js` | Interview + Psychotest (retest, report CFIT/PAPI, xlsx) | ✅ Dites end-to-end |
| `90-hris-rec-short.js` | Shortlist (batch maks 3, kirim ke MSS) | ✅ Dites |
| `91`–`93` | C&B kit, Offering, lembar C&B Proposal | ✅ Dites |
| `94-hris-rec-onboard.js` | Onboarding (Submit Cost, Last SPT, BPJS Kes tambahan, Confirmation Data, Pass → HRIS) | ✅ Dites |
| `95-hris-rec-cnbapp.js` | C&B Approval (desain baru, 5 poin pengguna) | ✅ Tampil dites; keputusan belum (tidak ada versi `submitted`) |
| `96-hris-rec-letters.js` | Contract Letters | ✅ Dites (PKWT/J05/2026/0001) |
| `97-hris-rec-dash.js` | Recruitment Dashboard (5 tab) | ✅ Dites tampil + filter |

### Perbaikan / temuan selama QA

| # | Masalah | Lokasi | Tingkat | Status |
|---|---|---|---|---|
| 1 | Pass Onboarding selalu ditolak HRIS: "HRIS did not accept the login token" | BE `Middleware/Hris/BridgeToken.php`; portal `Support/HrisTransfer.php` | **Kritis** | ✅ |
| 2 | Confirmation Data/Pass gagal lewat `serve-hris`: header `x-internal-key`/`x-nik` tidak diteruskan ke `/hris-bridge/` | FE `scripts/serve-hris.mjs` | Tinggi | ✅ |
| 3 | Path API yang berisi `.`, `@`, `%`, `+` (email kandidat, nama file) 404 di `serve-hris` | FE `scripts/serve-hris.mjs` | Tinggi | ✅ |
| 4 | Template BPJS TK tidak dikirim ke New Employee (HRIS memakai template aktif pertama) | portal `HrisTransfer`; BE `Bridge/RecruitmentNewEmployee.php` | Tinggi | ✅ |
| 5 | Template PPh dan KPP kosong di New Employee | sama | Tinggi | ✅ |
| 6 | Template BPJS Kes memakai yang aktif pertama, bukan dari C&B | sama + `config/hris_new_employee.php` | Sedang | ✅ |
| 7 | Last SPT dari onboarding dibuang | BE bridge, `config/hris_new_employee.php`, `NewEmployeeService` | Tinggi | ✅ |
| 8 | Tambahan BPJS Kes keluarga dibuang | BE bridge | Sedang | ✅ |
| 9 | Tanggal nikah keluarga, fakultas pendidikan, KTP sebagai NPWP hilang | BE `config/hris_employee.php`, bridge | Sedang | ✅ |
| 10 | Form New Employee membuang field keluarga/pendidikan yang tidak punya kolom saat HR menyimpan | FE `42-hris-newemp.js` | Tinggi | ✅ |
| 11 | Start New Psikotes setelah Cancel membuat attempt 1 kosong | portal `PesertaPsikotesModel::hasLegacyAttempt`, `CandidatePsikotesController::startAttempt` | Tinggi | ✅ |
| 12 | Web psikotes gagal mendekripsi respons (Content-Length dihitung sebelum enkripsi, respons terpotong) | `api-psikotes-ai` `BaseController::exit` | Tinggi | ✅ |
| 13 | Simpan C&B form oleh HR gagal (`$isCnb` tidak masuk closure transaksi) | portal `RecruitmentFormController` | Tinggi | ✅ |
| 14 | Dropdown kota/kecamatan/institusi di form kandidat HR tidak punya sumber data | portal `CandidateMasterController` + route `candidate-masters` | Sedang | ✅ |
| 15 | Pemanggilan dari HRIS melewati semua cek hak portal (`via_hris` = boleh semua) | portal `CheckAccess`, `RecruiterScope`; BE `RecruitmentPortal` kirim `X-Hris-Keys` | **Tinggi (keamanan)** | ✅ |
| 16 | Cari di Candidate Database / CPDC tidak jalan (CSP memblokir `onsubmit` inline) | FE `83`, `85` (`data-sub` + `SUB`) | Sedang | ✅ |
| 17 | Salin link interview memakai `window.prompt` (diblokir di beberapa browser) | FE `89` (toast berisi link) | Rendah | ✅ |
| 18 | Nama lab MCU panjang merusak dialog pilih | FE `84` (`recForm` `pick` memotong teks) | Rendah | ✅ |
| 19 | Payroll tidak bisa unduh surat kontrak tanpa menu Process | BE `RecruitmentPortalController` (GET boleh lewat hak aksinya sendiri), `config/hris_portal.php` | Sedang | ✅ |
| D1 | Seed lokal mengubah `type` I31 menjadi "Tunjangan Prestasi" sehingga I31 tidak terkirim | data seed `tools/payroll-seed-j05.php` | — | ✅ (data) |

**Skema DB: tidak ada perubahan tabel, kolom, atau migrasi** di HRIS, portal, maupun psikotes. Semua data tambahan memakai kolom JSON / `module_records` yang sudah ada.

---

## Perubahan field & kontrak data (untuk developer / AI)

### A. Backend HRIS — konfigurasi

**`config/hris_employee.php` › `sections`**

| Section | Field baru | Tipe | Asal |
|---|---|---|---|
| `family` | `tgl_nikah` | date, tidak boleh di masa depan | `family.tanggal_nikah` dari onboarding (Akta Nikah) |
| `education` | `fakultas` | text | `formal_education.nama_fakultas` dari onboarding |

**`config/hris_new_employee.php`** (bagian New Employee)

| Bagian | Field | Tipe | Keterangan |
|---|---|---|---|
| `bpjs_health` | `template` | ref `/bpjs_kesehatan` (opsional) | kosong = template aktif pertama (perilaku lama). Posting memakai template ini. |
| `last_spt` (baru) | `spt_process_date`, `spt_13`, `spt_18` | date, money, money | isi ketiganya atau kosong semua. Posting membuat record `/employee_last_spt` (`module_records`, key `new-employee-{id}`, isi terenkripsi); Unpost → Inactive. |

**`config/hris_portal.php`**
- `paths`: segmen pertama path portal → menu HRIS yang boleh membacanya (mis. `candidates` → Process, C&B Proposal, CPDC, Failed Candidate, C&B Approval; `offering-proposals` → C&B Proposal, Process, C&B Approval; master `alasan`, `hubungan`, `sumber-kandidat`, `dokumen`, `interview-kriteria`, `lab`, `surat-perusahaan`, `interview-template`, `mcu-template` → menu Configuration masing-masing).
- `shared_read`: master yang boleh dibaca semua layar recruitment (dropdown).
- `actions`: `pola-path[#METHOD]` → kunci hak app lama (`recruitment_<fitur>.<aksi>`), boleh **array** (cukup salah satu). Ditambah untuk Process (result, notes, costs, review form, MCU, technical test, dokumen, manual input), Interview/Psikotes/PoH, Part C (cnb, cnb-proposals, calculate, duplicate, internal-equity, bpjs-kes-tambahan, offerings, offering-proposals, onboardings post/reject/cost/transfer/letter/pkwtt), `cnb-approvals/*/approve|revise` → `recruitment_cnb_approval.approve`, `onboardings/*/letter/pdf#GET` → `recruitment_contract_letter.download`.
- Tanpa entri di `actions`: POST = Add, PUT/PATCH = Edit, DELETE = Delete pada menu pertama.

### B. Backend HRIS — kode & endpoint

| Item | Kontrak |
|---|---|
| `GET|POST|PUT|PATCH|DELETE hris-api/recruitment-portal/{path}` (`RecruitmentPortalController::forward`) | Proxy ke portal. Upload dikirim sebagai JSON `_files: {field: {name, content (base64)}}` (maks 20 MB per file) dan diteruskan ke portal sebagai multipart (non-POST → POST + `_method`). File dari portal (CV, dokumen, surat) dikembalikan sebagai `attachment`. Aksi non-GET dicatat di audit log. |
| `RecruitmentPortal::call(...)` | Header ke portal: `X-Internal-Key`, `X-Nik`, **`X-Hris-Keys`** (kunci hak user, dipisah koma, tanpa prefix `hris_web.recruitment.`). |
| `Services/Hris/RecruitmentAccess` (baru) | Peta kunci app lama → `[menu HRIS, tombol]` User Group. Dikirim ke frontend sebagai `SRV.me.rec_keys` (dibaca `recCan(key)`). |
| `Middleware/Hris/BridgeToken` | Selain bearer token api-users-new, menerima `X-Internal-Key` (= `hris_portal.key`) + `X-Nik` tanpa bearer; hak = user HRIS pemilik NIK. |
| `Bridge/RecruitmentNewEmployee` | Pemetaan baru: `bpjs_tk.kode_bpjs` → `bpjs_employment.template`; `bpjs_tk.kode_npp` → `registration_code` (hanya bila NPP ada di master HRIS); `pph_status.id_pph_template`/`kode_pph_template` → `tax.pph_template` (kosong → template `is_default`); `kode_kpp` → `tax.kpp`; `bpjs_kes.kode_bpjs` → `bpjs_health.template`; `bpjs_kes.additional_family` (indeks 0-based) → `lists.family[i].kes = Yes`; `last_spt` → bagian `last_spt`; `family.tanggal_nikah` → `tgl_nikah`; `formal_education.nama_fakultas` → `fakultas`; `ktp_as_npwp = yes` tanpa NPWP → `tax.tax_number` = nomor KTP. **Tidak dipetakan** (tidak ada tempat di HRIS): rekening perusahaan `nomor_akun_bank`, `alamat_npwp`, file kartu identitas. |
| Env | HRIS `.env`: `HRIS_BRIDGE=on`. Portal `.env`: `HRIS_API_URL=<HRIS>/hris-bridge`. |

### C. Portal (`hris-ess-recruitment/api-portal-recruitment`)

| Item | Kontrak |
|---|---|
| `GET candidate-masters`, `GET candidate-masters/{kota|kecamatan|institusi}` (grup HR, baru) | Sama dengan `/portal/masters` Portal 2, untuk form kandidat oleh HR. |
| `CheckAccess` / `RecruiterScope` | Panggilan dari HRIS (`via_hris`) kini memakai kunci dari header `X-Hris-Keys`; sebelumnya selalu lolos. Tanpa kunci yang diminta → 403 "You have no access to this." |
| `HrisTransfer::build` | Payload tambahan: `bpjs_tk.kode_bpjs`, `bpjs_tk.kode_npp`, `bpjs_kes.kode_bpjs`, `bpjs_kes.kode_npp`, `pph_status.id_pph_template`, `pph_status.kode_pph_template`. `send`: bila dipanggil HRIS dan bearer kosong → kirim kunci internal + NIK. |
| `PesertaPsikotesModel::hasLegacyAttempt()` (baru) | true hanya bila akun tanpa attempt dan punya batch / kolom tes-jadwal sendiri / jawaban tanpa `id_sesi`. `startAttempt` memanggil `latestAttempt()` hanya bila true. |
| `api-psikotes-ai` `BaseController::exit` | `Content-Length` dihitung setelah enkripsi. |

### D. Frontend — kontrak bersama

| Item | Kontrak |
|---|---|
| `window.recForm(o)` (`84`) | `o = {t, sub, w, F, d, go(body), after(j), top(v), extra(v), ok, lab, prep, body(v,b), opt}`. Field `F[i]`: `t` = `text|area|date|month|dtl|int|dec|sel|yn|tog|pick|file`; `req`, `msg`, `max`, `show(v)`, `chk(v)`, `clr[]`, `w`. `file`: `accept`, `ext[]`, `hint`; **`multi:n`** (sampai n file, ditambahkan ke pilihan sebelumnya, `maxMb` per file, default 5) — ditambah 09-12 untuk Business Trip. `go` boleh mengembalikan `{silent:1}` (tanpa toast). `top(v)` = HTML di atas field. |
| `SRV.me.rec_keys` | Kunci hak Recruitment user (tanpa prefix); `recCan(key)`. |
| `serve-hris.mjs` | Meneruskan `/hris-api/` dengan karakter `. @ % +` di path; `/hris-bridge/` meneruskan header `x-internal-key` dan `x-nik`. Body maks 16 MB (PHP `post_max_size=17M`); klien membatasi 5 MB per file (~11 MB total setelah base64). |
| `42-hris-newemp.js` | Kolom keluarga *Marriage Date* (`tgl_nikah`) + *BPJS Kes (add.)* (`kes`), field *BPJS Kesehatan Template*, bagian *11 · Last SPT Income (optional)*. Field keluarga/pendidikan tanpa kolom di form (status kawin, fakultas, dll.) dipertahankan saat disimpan. |

---

## Detail perbaikan (Sebelum → Sesudah)

### 1. Pass Onboarding ditolak HRIS (KRITIS)
- **Sebelum:** HRIS memanggil portal dengan `X-Internal-Key` + NIK tanpa token; portal meneruskan bearer kosong ke bridge → 401 "HRIS did not accept the login token". Kandidat tidak pernah bisa menjadi New Employee dari HRIS.
- **Sesudah:** bridge menerima kunci internal + NIK; portal mengirimnya bila dipanggil HRIS. Pass CAND2026120001 → **NE/2026/0938 (Open)**.

### 2–3. `serve-hris.mjs`
- **Sebelum:** header `x-internal-key`/`x-nik` dibuang di `/hris-bridge/` (Confirmation Data gagal); path berisi `.`, `@`, `%`, `+` dijawab 404.
- **Sesudah:** keduanya diteruskan; pola path aman tetap menolak `..` dan `%2f`.

### 4–9. Data onboarding yang hilang di New Employee
- **Sebelum:** template BPJS TK/Kes = aktif pertama, template PPh/KPP kosong, Last SPT, tambahan BPJS Kes, tanggal nikah, fakultas dibuang.
- **Sesudah:** lihat tabel B. Dicek pada NE/2026/0938: posisi JD001266, department HOLDING, lokasi OF01-03, template PPh UMUM, BPJS TK ESTATE / NPP 12345678, BPJS Kes BK001 / J05-0001, Last SPT 30-11-2026 45 jt / 1,2 jt, keluarga Budi (Ayah) kes = Yes, gaji TGUJI.

### 10. Form New Employee membuang data
- **Sebelum:** menyimpan dari form 42 menghapus field keluarga/pendidikan yang tidak punya kolom.
- **Sesudah:** `neData` menggabungkan nilai lama; field yang tidak tampil tetap tersimpan.

### 11. Attempt psikotes kosong
- **Sebelum:** Cancel attempt pertama lalu Start New → attempt 1 kosong (jalur akun lama terpanggil).
- **Sesudah:** satu attempt baru (dites: id 4, ke-1). Attempt kosong dummy (id 2) dihapus; tidak ada jawaban/rujukan.

### 12. Web psikotes gagal dekripsi
- **Sebelum:** `Content-Length` dari teks sebelum enkripsi → respons terpotong di `artisan serve`.
- **Sesudah:** dihitung dari body terenkripsi. Kode yang sama ada di `~/Application Dev/api-psikotes` (tidak diubah).

### 13. `$isCnb`
- **Sebelum:** variabel tidak di-`use` di closure `DB::transaction` → simpan C&B form oleh HR error.
- **Sesudah:** ditambahkan ke `use`.

### 14. Master form kandidat
- **Sebelum:** HR tidak punya endpoint kota/kecamatan/institusi (hanya Portal 2).
- **Sesudah:** `candidate-masters`. Catatan data: `mst_kecamatan` lokal kosong → dropdown kecamatan Indonesia kosong (masalah data).

### 15. Hak akses panggilan HRIS di portal (keamanan)
- **Sebelum:** `via_hris` = semua aksi portal boleh, walau user HRIS hanya punya hak baca.
- **Sesudah:** HRIS mengirim kunci hak user (`X-Hris-Keys`), portal memeriksanya seperti untuk app lama.

### 16–19. Frontend kecil
- 16 Cari: `onsubmit` inline diblokir CSP → `data-sub` + `SUB`.
- 17 Salin link: `window.prompt` → toast berisi link.
- 18 Dialog pilih: teks panjang dipotong dengan elipsis.
- 19 Contract Letters: GET boleh lewat hak aksinya sendiri (`recruitment_contract_letter.download`).

---

## Matriks pengujian

| Area | Skenario | Hasil |
|---|---|---|
| Master & template | List, Add, Edit, Delete tiap master; Recruitment Template; Form Template | ✅ |
| PTK / Job Vacancy | List, detail, flag, post vacancy | ✅ |
| Candidate Database | Cari, filter, Start Process, Shortlist, Pool, Reject, Blacklist/Unblacklist, Profile Form | ✅ |
| CPDC / Failed | List, detail, Edit, Export; Failed Candidates (CAND2026120002 digagalkan di Screening) | ✅ |
| Process list | KPI, My PTKs, step cards, PTK Detail, Manual Input + Portal 2 Account | ✅ (Manual Input belum dites simpan) |
| Screening | Checklist, notes + approval tracker, form block Confirm/Reject, Recruitment Cost, Pass/Fail + dialog pool | ✅ |
| Shortlist | Queue PTK, batch maks 3, Approve & send, Send back, Review (CV), tab Sent to users; approve MSS lewat internal API | ✅ (CV lokal tidak ada: masalah data) |
| Interview | PoH BALI, jadwal 2 interviewer, Report roles, form HR (validasi 30 karakter, alasan beda saran), form user via web-career, tolak reviewer → Generate Edit Link → setuju, View Form | ✅ |
| Application Form | Kandidat kirim di Portal 2 → HR Confirm | ✅ |
| Psychotest | Generate account, Edit Schedule (validasi), Resend, Reset Login, Cancel, Start New, History, View Result CFIT/PAPI, Report (cetak), xlsx, Request Retest (validasi), Reject, Approve (attempt 2), Pass | ✅ (jawaban lewat `psikotes-bypass.php`) |
| Offering | C&B form kandidat → HR/payroll confirm → placement → lembar (Generate/Calculate/Simpan) → Send to VP HR → approve → Setuju → Offering Letter (tanda tangan, Preview, Send) → upload signed (Portal 2) → Terima → Passed | ✅ |
| MCU | Schedule (LABKLIN KF ACEH), Result Fit, biaya 350.000, Passed | ✅ |
| Onboarding | Submit Cost, Last SPT (validasi isi ketiganya), BPJS Kes tambahan, Confirmation Data (stage 1 & 2), Pass → NE/2026/0938 Open | ✅ |
| C&B Approval | List (tab Disetujui), detail: ringkasan, KPI, catatan, Internal Equity, chip I01:I31 84,6% / 15,4%, tab Proposal/Kandidat/Proses/Riwayat | ✅ (Setujui/Minta revisi belum: tidak ada versi `submitted`) |
| Contract Letters | KPI, chip tipe, filter perusahaan, rentang tanggal + Quick select, cari live, pager, Download | ✅ |
| Dashboard | 5 tab, filter tahun/bulan/department (Jan → 0 PTK, All year → 1) | ✅ |
| Hak akses | Tombol hanya muncul sesuai User Group (`recCan`); panggilan tanpa hak → 403 | ✅ (uji otomatis) |

## Observasi (belum diperbaiki / butuh keputusan)
1. **Sumber daftar recruiter**: portal memakai slot org-tree 17 (kosong di lokal); endpoint HRIS `recruitment-recruiters` (user group yang membuka Recruitment Process) sudah ada tapi belum dipakai. Menunggu keputusan pengguna.
2. Belum dites dengan data: Use This Result psikotes, foto Integrity Check, email (lokal hanya log), CV Shortlist CAND2026120001, Manual Input simpan, Documents & Technical Test dengan file nyata, keputusan C&B Approval.
3. Draft lokal "NE/2026/draft-2" (server draft 71) tercipta saat uji Save as Draft; boleh dihapus.
4. Portal `artisan serve` satu proses: halaman Onboarding bisa lambat ~10 detik karena HRIS ↔ portal saling memanggil (hanya lokal).

## Hasil tes otomatis (backend HRIS)

| File | Hasil |
|---|---|
| `tests/Feature/Hris/RecruitmentPortalTest.php` | 10 OK (termasuk unduh surat kontrak) |
| `tests/Feature/Hris/RecruitmentBridgeTest.php` | 3 OK (kunci internal + semua bagian + approve/post) |
| `tests/Feature/Hris/NewEmployeeTest.php` | 9 OK |
| `tests/Feature/Hris/EmployeeTest.php` | 11 OK |

## Data uji yang tersisa di DB lokal (dummy, tidak perlu dikembalikan)
- CAND2026120001: semua tahap lulus, onboarding id 2 Posted → NE/2026/0938 Open. CAND2026120002 gagal di Screening.
- Seed lokal (tanpa ubah skema): `tools/payroll-seed-j05.php` (`hr_master_2026.mst_tipe_ptkp`, `payroll_2026` template gaji/BPJS/PPh/NPP J05, `mst_kop_surat` J05), `tools/hris-master-tguji.php` (master HRIS `/template_gaji` TGUJI), `tools/ptk-slot-dummy.php` (trn_department 704 + proposal 1 posisi/lokasi).
- Env lokal: portal `PSIKOTES_URL=http://127.0.0.1:8131`, `HRIS_API_URL=http://127.0.0.1:3200/hris-bridge`; `api-psikotes-ai/.env` baru (0600).

---

## Lanjutan 10-12-2026: E2E detail PTK MSS → New Employee (PTK2026120002 / **CAND2026120004**)

Alurnya: EKO membuat PTK di MSS mobile → FITRI approve → hrrec.uji (verifikasi OD, recruiter, lowongan) → kandidat melamar di web-career → proses lengkap (Screening, Shortlist dengan approval MSS di mobile, Application Form Portal 2, Interview + form user, Psikotes, C&B oleh payroll.uji dan approval vphr.uji, Offering, MCU, Dokumen, Onboarding) → **Pass Onboarding → HRIS New Employee #939 Open** dengan semua bagian terisi. Matriks lengkap R1–R33 ada di `recruitment-parity/QA-NOTES-10-12-2026.md`.

### Perbaikan (Sebelum → Sesudah)

| # | Lokasi | Sebelum | Sesudah |
|---|---|---|---|
| R-1 | FE `82` detail PTK | Isian form MSS (jenis hire, alasan, yang digantikan, tugas, pendidikan, pengalaman, bahasa) tidak tampil, padahal portal mengirimnya. | Ditambah kartu "Requirements (from MSS)". |
| R-2 | FE `83` Candidate Database ≤820px | Panel kandidat disembunyikan, sehingga Prescreen/View CV/Reject tidak bisa diklik. | Panel dibuka sebagai sheet di atas daftar, dengan tombol Close. |
| R-3 | Portal `HrisTransfer` dkk. | Tipe probation dikirim sebagai `PRB`, sedangkan master HRIS memakai `PBT`, sehingga HRIS menolak ("This code is not found"). | Konstanta `TrnOnboardingModel::PROBATION='PBT'` dipakai di `HrisTransfer`, `isFixedTerm`, `OfferingLetter::defaultProbation`, `RecruitmentDashboard`. Unit test portal 127 OK. |
| R-4 | HRIS `NewEmployeeService::individual` | Hanya item gaji metode Individual yang diterima, sehingga I25/I27 (Editable) ditolak. | Individual **dan Editable** diterima, sama dengan app lama (`NEW_EMPLOYEE_KOMPONEN_GAJI_TYPES`). Pesan: "is not an Individual or Editable item". |
| R-5 | HRIS `RecruitmentBridgeController::portalErrors` | Error dikirim dengan kunci HRIS (`profile.employee_type_code`), sehingga portal hanya menampilkan "Stage 1 data is not valid". | Error dikelompokkan per seksi portal (`employee_profile`, `family` per baris, `salary`, …) dengan nama field di depan pesan. |
| R-6 | `tools/hris-user.py` | Grup UJI-PAYROLL tanpa tombol Add `/new_employee`, sehingga bridge mengembalikan 403. | Grup diberi Add (`--sync-groups`). Hak Pass payroll = Add New Employee. |
| R-7 | FE `92` | Baris B. Take Home Pay tidak tampil bila template tidak punya seksi B. | Baris tampil. |
| R-8 | FE `86` | Payroll (hanya `/recruitment_cnb_proposal`) tidak bisa membuka Recruitment Process. | Mengikuti `_sharedFeatureByRoute` app lama. |
| R-9 | FE `87` | Status C&B basi setelah Confirm, karena render dilewati saat modal terbuka. | Status dirender ulang (`X.liveModals`). |
| R-10 | FE `78/85/88` | Tanggal default memakai UTC, sehingga antara 00:00–07:00 WIB tanggalnya jadi kemarin. | Memakai `recToday()` (tanggal lokal). |
| R-11 | FE `94` | Petunjuk biaya onboarding tidak jelas. | Teks menyebut bahwa hanya biaya bertanda * yang wajib. |

### Perubahan field & kontrak data (tambahan 10-12)
- **Portal → HRIS:** `profile.employee_type_code` untuk probation sekarang `PBT` (sebelumnya `PRB`).
- **HRIS New Employee (`POST` bridge/new employee):** `salary[].kode` boleh berupa item metode **Individual atau Editable**. Items by Criteria tetap ditolak.
- **Bridge → portal (respons error 422):** `errors` dikelompokkan per seksi portal: `{employee_profile:[...], family:{<baris>:[...]}, salary:[...], ...}`. Setiap pesan diawali nama field. Sebelumnya kunci HRIS mentah.
- Test: `NewEmployeeTest` 9 OK (kasus Editable diterima, Items by Criteria ditolak); `RecruitmentBridgeTest` 4 OK (baru: pemetaan seksi); `RecruitmentPortalTest` 10 OK.
- Skema DB tidak berubah.

### Data lokal (dummy, skrip di `recruitment-parity/tools/`, semua punya `--undo`)
- D1 `ptk-approver-dummy.sh`: node org 391 diberi induk 500 (FITRI).
- D2 `recruiter-slot-dummy.php`: slot org-tree 17 "Recruiter (uji)" + EKO.
- D3 `portal-key-sync.php`: APP_KEY portal dan api-psikotes-ai disamakan dengan api-users-new. **Syarat production: APP_KEY portal = api-users-new = api-psikotes-ai.**
- D4 `kecamatan-dummy.sh`: 6 kecamatan `UJI-*`.
- D5 `company-bank-dummy.php`: rekening gaji J05 dummy.
- D6 `cand4-level-fix.php`: level kandidat diubah ke C3, karena level di luar rentang posisi ditolak HRIS.

### Observasi / butuh keputusan
- Kriteria Leadership "apabila memiliki subordinate" tetap wajib dinilai (8/8), sama dengan app lama. Perlu keputusan: jadikan opsional?
- C&B placement menerima level di luar rentang posisi PTK, dan kesalahan ini baru ketahuan saat Pass. Usul: batasi pilihan level ke rentang posisi.
- Portal 2: tanggal keluarga tampil mentah ("1965-03-10").
- C&B: THP "sekarang" hasil hitungan (7,1 jt) berbeda dengan isian kandidat (7,5 jt), tanpa penjelasan.
- Mobile: daftar PTK/approval tidak refresh sendiri, dan pull-to-refresh di simulator tidak memicu request.

## Lanjutan 10-12-2026 (siang): usulan yang disetujui pengguna

| # | Perubahan | Repo |
|---|---|---|
| R-12 | Kriteria interview berlabel "(apabila …)", mis. **Leadership (apabila memiliki subordinate)**, boleh tidak diberi skor | portal, web-career-ai, HRIS FE 89 |
| R-13 | Pilihan tingkat jabatan di C&B placement dibatasi ke grup level slot PTK **dan** rentang posisi; placement/offering di luar itu ditolak | portal |

### Perbaikan (Sebelum → Sesudah)
- **R-12** Sebelum: form HR baru "Submitted" dan checklist Pass baru terbuka bila 8/8 kriteria dinilai, termasuk Leadership untuk kandidat tanpa bawahan; form user di web-career menolak kirim ("Semua kriteria wajib diberi skor."). Sesudah: kriteria opsional boleh kosong (tanpa skor dan tanpa catatan). Kriteria wajib tetap wajib; kriteria opsional yang diberi skor tetap butuh catatan minimal 30 karakter. Rata-rata dan saran rekomendasi hanya dari kriteria yang dinilai.
- **R-13** Sebelum: C&B placement menawarkan semua 56 tingkat jabatan; level di luar rentang posisi baru ditolak HRIS saat Pass Onboarding (kasus D6). Sesudah (aturan pengguna: "di PTK direkrut level C, di C&B hanya C1–C5, tidak boleh beda level"): pilihan = level dalam **grup level slot PTK** (`mst_struktur_organisasi_detail.kode_group_tingkat_jabatan`, mis. C) **dan** dalam rentang posisi (Crewing JD000786 → C1–C5). Simpan placement atau versi offering dengan level di luar itu → 422 dengan daftar level yang boleh.

### Perubahan field & kontrak data (untuk developer / AI)
- Portal `MstInterviewKriteriaModel`: atribut baru **`opsional`** (bool, di-append ke JSON): true bila `header`/`subheader` berisi `(apabila` (`OPTIONAL_MARKER`). Helper `optionalIds()`, `isOptionalText()`. Tanpa kolom baru.
- Portal `TrnInterviewModel::formComplete()`: baris skor `null` pada kriteria opsional tidak menghalangi "lengkap".
- Portal `GET /interview-form/{token}` dan `GET /interview-review/{token}`: tiap `kriteria[]` punya field baru **`opsional`**.
- Portal `PublicInterviewFormController::validateReport` (submit form user + edit penyetuju): `scores.*.skor` dan `scores.*.catatan` sekarang `nullable`; kriteria wajib tanpa skor → error `scores.N.skor` "Semua kriteria wajib diberi skor."; kriteria berskor dengan catatan < 30 → `scores.N.catatan`. `saveReport` menyimpan skor `null` dan catatan kosong sebagai `null`.
- web-career-ai `InterviewFormCriterion.opsional?: boolean`; `scoringSummary` menghitung "belum diberi skor" dan catatan pendek hanya untuk kriteria wajib atau yang dinilai.
- HRIS FE `89-hris-rec-intv.js`: helper `ivAll(sc)` (lengkap = semua dinilai kecuali `kriteria.opsional`) untuk checklist dan chip form HR.
- Portal `CnbProposalSheet::jobLevels(?kode_posisi, ?grup)`, `allowedLevels(?kode_posisi, ?grup)`, `ptkLevelGroup(candidate)`, `positionLevelRange(?kode_posisi)` (baru): level boleh = level aktif dengan `kode_grup_tingkat_jabatan` = grup slot PTK, diiris dengan rentang `mst_posisi.kode_tingkat_jabatan_awal..akhir` (urutan natural, sama dengan cek HRIS `NewEmployeeService`). Aturan tanpa data dilewati; `null` = semua level.
- Portal `GET candidates/{kode}/cnb-proposals/options`: `tingkat_jabatan` sekarang hanya level dari grup slot PTK dan rentang posisi.
- Catatan data lokal: master grup C berisi juga 1A–5E dan D3; karena itu rentang posisi tetap dipakai bersama grup.
- Portal `PUT candidates/{kode}/cnb-proposals/penempatan`, `POST offerings/{id}/proposals`, `PATCH offering-proposals/{id}`: 422 `{message, data:{field:'kode_tingkat_jabatan'}}` bila level di luar rentang posisi.

### Test
- Portal `tests/Unit`: 127 OK (sebelum dan sesudah sama).
- Cek tinker dengan rollback (data tidak berubah): validasi form user dengan Leadership kosong → OK; kriteria wajib kosong → ditolak; `formComplete(HR)` dengan Leadership kosong → true, Technical kosong → false; rentang JD000786 = C1–C5, JD001266 = 1A.
- `npx tsc --noEmit` web-career-ai bersih; build HRIS OK.

### Tidak diubah / catatan
- Teks PTK terpotong ±30 karakter di simulator: dicek, tidak ada batas panjang di kode mobile maupun API (`maxLength` tidak ada). Dianggap artefak input simulator; perlu dicek di HP asli.
- Hak Pass Onboarding payroll = tombol Add di menu New Employee HRIS (sesuai desain bridge). Dicatat di `CATATAN-SETTING-PRODUCTION.txt`.
- Sumber daftar recruiter: diputuskan pengguna 10-12-2026, tetap struktur organisasi seperti app lama (slot 17 + di bawahnya, hanya untuk Assign Recruiter PTK). Production: pastikan slot 17 = tim recruitment.

Skema DB: **tidak berubah**.

### R-14 PTK ditolak bila level slot tidak cocok dengan posisi (keputusan pengguna 10-12-2026, pilihan 1)
- Sebelum: PTK bisa dibuat untuk slot yang grup levelnya tidak beririsan dengan rentang level posisinya (mis. slot Driver grup A, posisi Driver B1–B3). Pilihan level di C&B (R-13) lalu kosong dan masalah baru ketahuan di tahap C&B.
- Sesudah: pembuatan PTK ditolak 422 dengan pesan "The job level group of this slot (A) does not match position Driver (job level B1–B3). Ask HRIS to fix the organization structure or the position before requesting a PTK." Juga ditolak bila grup slot tidak punya level aktif.
- Berlaku di dua jalur: portal `POST talent-requests` (`TalentRequestController::store`) dan MSS mobile api-ess `POST talent_request` (`MSSController::createTalentRequest`, termasuk PTK magang di luar struktur, dicek pada node posisi magang).
- Kontrak: helper baru `App\Support\SlotLevelFit::problem(?slotId)` di portal dan api-ess (isi sama, "Keep in sync"). Portal mengembalikan `{message, data:{field:'id_struktur_organisasi_detail'}}`; api-ess mengembalikan `message`.
- Data lokal: 10 slot asli tidak cocok (Driver ×6 grup A vs B1–B3, Receptionist B vs C1–C5, Asisten Central Warehouse D vs C1–C5, Engineering Manager - Process Plant C vs E1–E4, Manager Land Development E vs D1–D4) + 2 slot dummy uji (17, 577). PTK untuk slot itu tertolak sampai master diperbaiki.
- Test: cek langsung slot 396 → OK, 477/488/511 → ditolak (portal dan api-ess). Unit test portal 127 OK; api-ess 120 OK + 2 gagal lama `DinasConfigurationSqlTest`.
- Skema DB: tidak berubah.

### R-15 Peran recruitment dari User Group HRIS, bukan slot struktur (keputusan pengguna 10-12-2026)
| Peran | Sebelum (portal, `config/recruitment.php`) | Sesudah (panggilan dari HRIS) |
|---|---|---|
| Tim C&B (isi C&B / offering / catat jawaban kandidat) | Pemegang slot `cnb_so_id` (kosong = semua HR lolos) | Tombol **Edit** menu C&B Proposal (key `recruitment_cnb_proposal.create`) |
| VP HR (setujui / revisi offering) | Pemegang slot jabatan `vp_hr_kode_posisi` JD003001 | Tombol **Approve** menu C&B Approval (key `recruitment_cnb_approval.approve`) |
| Recruiter (Assign Recruiter PTK) | Pemegang slot 17 dan slot di bawahnya | User HRIS aktif dengan NIK yang User Group-nya membuka Recruitment Process (`GET /hris-api/recruitment-recruiters`) |
| TM Manager (posting lowongan, flag PTK) | Sudah lewat User Group sejak 08-12 (tidak berubah) | Tombol **Post** Employee Request / **Edit** Job Vacancy |

- Daftar recruiter: sebelumnya diambil dari portal (`talent-requests/recruiters`, slot 17); sekarang FE 82 memanggil HRIS `recruitment-recruiters` (`sapi`).
- HRIS mengecek `nik_recruiter` sebelum meneruskan `PUT talent-requests/{kode}/recruiter`: kalau bukan recruiter, respons 422 dengan `code` `NOT_RECRUITER`, dan portal tidak dipanggil.
- Portal `OfferingRoles::isCnb/isVpHr/isRecruiter`: untuk panggilan HRIS (`via_hris`) membaca `hris_keys`, dan `isRecruiter` mempercayai pengecekan HRIS. Pemanggil lain (token lama) tetap memakai slot sebagai cadangan.
- Keputusan R-11 (recruiter = slot 17) **diganti** oleh R-15.
- **Update 10-12-2026 (sore):** bagian recruiter dari R-15 **dibatalkan** pengguna: daftar recruiter Assign PTK kembali dari struktur organisasi (slot 17, seperti R-11/app lama). C&B dan VP HR tetap dari User Group. Detail: `QA-SCREENING-SO-DAN-MODUL-10-12-2026.md`.
- Belum: penanda tangan surat MCU (Recruitment Manager = tombol Approve Recruitment Process; pilih bila lebih dari 1) dan penanda tangan surat kontrak (VP HR). Keduanya menunggu keputusan penyimpanan penanda tangan.

#### Perubahan field & kontrak data (untuk developer / AI)
- HRIS `RecruitmentPortalController::forward`: validasi baru untuk `PUT recruitment-portal/talent-requests/*/recruiter`. Body `nik_recruiter` harus ada di `recruiterList()`; kalau tidak, respons 422 `{code:'NOT_RECRUITER'}`. `recruiters()` sekarang memakai `recruiterList($search, 50)` (private, tanpa batas untuk validasi).
- FE `82-hris-rec-ptk.js` `ACT.pqrec`: sumber pilihan `sapi('GET','recruitment-recruiters?search=')` (array `{nik,nama}`), bukan `rpApi('GET','talent-requests/recruiters')`.
- Portal `App\Support\OfferingRoles`: method private baru `viaHris()` dan `hrisHolds(key)`. Kunci yang dibaca: `recruitment_cnb_proposal.create` (C&B) dan `recruitment_cnb_approval.approve` (VP HR).
- Test:
  - HRIS `RecruitmentPortalTest` 10 OK: tolak non-recruiter, dan test tombol memberi E9 grup Recruitment Process.
  - Portal unit `tests/Unit/Support/OfferingRolesViaHrisTest.php` 2 OK; seluruh unit portal 129 OK.
- Cek langsung: `GET recruitment-recruiters` → Admin UAT, hrrec.uji; PUT dengan NIK bukan recruiter → 422 `NOT_RECRUITER`.
- Skema DB: tidak berubah.

### R-16 Penanda tangan surat MCU dan surat kontrak dari User Group (keputusan pengguna 10-12-2026)
- Sebelum:
  - Surat MCU ditandatangani pemegang slot `recruitment_manager_so_detail_id` (17), atau atasan recruiter bila slot kosong.
  - Surat kontrak ditandatangani pemegang slot VP HR (jabatan JD003001).
  - Keduanya ditentukan di kode dan tidak disimpan; surat dibuat ulang dari data terbaru setiap kali dibuka.
- Sesudah:
  - Surat MCU: penanda tangan = anggota User Group yang punya tombol **Approve** di Recruitment Process (Recruitment Manager).
  - Surat kontrak (PKWT/PKWTT): penanda tangan = anggota User Group yang punya tombol **Approve** di C&B Approval (VP HR).
  - Kalau anggotanya 1 orang, HRIS mengisinya otomatis. Kalau lebih dari 1, muncul dialog "Signer of the … letter" untuk memilih.
  - Penanda tangan **disimpan** bersama surat:
    - MCU: disimpan saat surat pertama kali dibuat; unduhan berikutnya memakai yang sama.
    - Kontrak: disimpan saat surat dibuat atau dibuat ulang.
  - User administrator tidak masuk daftar penanda tangan, hanya grup yang punya tombolnya.
  - Surat lama tanpa penanda tangan tersimpan tetap memakai aturan slot lama. Untuk surat MCU lama: penanda tangan disimpan pada unduhan berikutnya. Kalau anggota grup lebih dari 1, user memilih dulu.
- Uji langsung:
  - Generate PKWTT CAND2026120004 (onboarding 3) → dialog menampilkan hrrec.uji dan vphr.uji → pilih vphr.uji → PKWTT/J05/2026/0001.
  - `nik_penandatangan` = 9914084045, dan surat mencetak "NADIA FIRMANSYAH DUMMY".
  - Daftar penanda tangan MCU lokal = 1 orang (hrrec.uji), jadi terisi otomatis.

#### Perubahan field & kontrak data (untuk developer / AI)
- **Skema DB berubah (disetujui pengguna 10-12-2026):** migration portal `2026_12_10_000001_add_nik_penandatangan_to_letters`.
  - `talent_recruitment.trn_mcu.nik_penandatangan` varchar(20) NULL
  - `talent_recruitment.trn_onboarding.nik_penandatangan` varchar(20) NULL
  - Production: jalankan `php artisan migrate` di api-portal-recruitment.
- HRIS: endpoint baru `GET /hris-api/recruitment-signers/{mcu|contract}` → `[{nik,nama}]`. Bisa dibuka dari menu recruitment mana pun.
- HRIS proxy (`RecruitmentPortalController::SIGNED`): `POST mcus/*/letter`, `POST onboardings/*/letter`, dan `POST onboardings/pkwtt` menerima `nik_penandatangan`.
  - Kalau bukan anggota grup: 422 `NOT_SIGNER`.
  - Kalau kosong dan anggotanya 1 orang: diisi HRIS.
- Portal:
  - `McuController::letter` menyimpan `nik_penandatangan` bila masih kosong.
  - `McuLetter::content` dan `OnboardingController::letterContent` memakai yang tersimpan; kosong = aturan lama.
  - `OnboardingLetterRequest` dan `OnboardingPkwttRequest` punya field `nik_penandatangan` (nullable, max 20).
  - `OnboardingFinalizer::issueLetter(..., ?string $signer)`.
- FE:
  - `78` `recSigner(role,title,go)` (baru)
  - `88` `ACT.rmlet`: tanya penanda tangan bila belum tersimpan
  - `94` `ACT.obpkwtt` dan `pkRun(ids,nik)`
- Test: HRIS `RecruitmentPortalTest` 11 OK (baru: `test_the_signer_of_a_letter_is_a_member_of_the_group_with_the_button`).

## Lanjutan 11-12-2026: final test web-career

| # | Sebelum | Sesudah |
|---|---|---|
| F1 | Beranda web-career tanpa lowongan terbuka: panel "Baru dibuka" dan bagian "Sedang dibuka" kosong tanpa kalimat | "Belum ada lowongan yang dibuka saat ini. Silakan cek kembali nanti." (EN: "No vacancies are open right now. Please check back later.") |

Perubahan field & kontrak data: hanya kunci kamus baru `home.noOpenJobs` (web-career `src/i18n/dictionaries/{id,en}.ts`), dipakai `src/app/(public)/page.tsx`. API tidak berubah. Skema DB tidak berubah. Variasi lain (cari `<script>`, filter tak dikenal, lowongan tertutup → 404, ganti bahasa) OK; detail di `TEMUAN-FINAL-TEST-10-12-2026.md` bagian F.

## Lanjutan 11-12-2026: keputusan bagian G no. 7 dan perbaikan kosmetik (persetujuan pengguna)

Sumber temuan: `TEMUAN-FINAL-TEST-10-12-2026.md` (root), bagian B dan G. Skema DB **tidak berubah**.

### Ringkasan

| # | Temuan | Perbaikan | Hasil |
|---|--------|-----------|-------|
| B38 | Jadwal psikotes bisa berakhir di masa lalu | Portal + FE 89 menolak akhir tes yang sudah lewat | OK |
| B46/B69 | Baris "other" C&B kosong memblokir Simpan | Baris kosong (tanpa kode, tanpa jumlah sekarang/diharapkan) dilewati generator | OK |
| B49 | KPI "Take home pay sekarang" ambigu | Isian kandidat bila ada, kalau tidak jumlah komponen; label menyebut sumbernya | OK |
| B32 | Format HP / KTP di form lamaran tidak dicek | Portal `ContactFormat` + web-career cek sebelum kirim | OK |
| B66 | Akta Nikah wajib untuk semua | Tidak diubah: sudah opsional ("Opsional") | Catatan |
| B72 | HR unggah dokumen untuk kandidat tanpa isian data | Dialog unggah HR meminta isian per dokumen (KTP, KK, NPWP, rekening, BPJS, transkrip, akta nikah) | OK |
| B27 | Escape di pemilih "Add user" menutup dialog induk | Escape / klik luar kembali ke dialog induk | OK |
| B28 | Lencana Screening "Not Started" saat CV dikirim balik | Lencana "Sent back to recruiter" | OK |
| B37 | Kartu "0 of 6 done here" vs halaman step "0 of 5" | Kartu: "x of y milestones" + daftar ✓/○ saat hover | OK |
| B51 | Payroll 403 `applied-candidates/{kode}` di halaman Offering | Hak baca lewat `/recruitment_cnb_proposal` | OK |
| B54 | "Terkirim … oleh 9913253149" | Nama pengirim (WINDA RAMADHAN DUMMY) | OK |
| B56 | Daftar penanda tangan menampilkan username "hrrec.uji" | Nama karyawan HRIS (GILANG WIJAYA DUMMY) | OK |
| B77 | C&B Approval "join 11 Dec 2026" sebelum kandidat menjawab | Join date kandidat; kosong = "join belum ditentukan" | OK |
| B17 | Web-career detail lowongan: baris Perusahaan kosong | Baris kosong tidak ditampilkan; sel ganjil terakhir selebar baris. No. PTK tetap (app lama juga) | OK (tsc/eslint; lokal tidak ada lowongan terbuka) |
| B59 | Portal 2 Dokumen: file pilihan kartu lain hilang setelah Unggah | File + isian yang belum diunggah disimpan per dokumen dan dipulihkan | OK |
| B5 | Mobile PTK magang: "Magang, intern" dobel | "magang" hanya sekali (di posisi) | OK (analyze/test; tidak dites di simulator) |
| B6 | Mobile "empty since 11 Dec 2026" (besok) | "terakhir dipegang sampai 10 Des 2026" untuk kursi yang pernah terisi | OK |
| B7 | Mobile: Durasi tampil untuk Permanen | Disembunyikan untuk Permanent (PMN) | OK |
| B8 | Mobile: toast "Isi kolom yang wajib" tidak menggulir | Menggulir ke field error paling atas | OK |

### Sebelum → Sesudah

**B38**
- Sebelum: `tanggal_akhir` cukup `after:tanggal_awal`, sehingga jadwal yang sudah lewat diterima.
- Sesudah: portal menolak dengan "The test end has already passed: pick a time in the future." FE 89 (`schedErr` + Edit Schedule) menolak lebih dulu dengan pesan yang sama.

**B46/B69**
- Sebelum: baris "other" tanpa kode dan tanpa jumlah tetap diproses dan memblokir Simpan.
- Sesudah: dilewati oleh `CnbProposalGenerator`.

**B49**
- Sebelum: KPI selalu jumlah komponen sekarang.
- Sesudah: `thp_saat_ini` isian kandidat (label "isian kandidat"), atau jumlah komponen sekarang bila kosong. Selisih proposal dibandingkan dengan angka itu.

**B32**
- Sebelum: HP "12ab" dan KTP 12 digit diterima.
- Sesudah:
  - HP = 8–15 digit (boleh diawali +; spasi, titik, tanda kurung dan tanda hubung diabaikan).
  - KTP WNI = 16 digit.
  - Web-career mengecek sebelum kirim: "Nomor HP 8–15 digit, boleh diawali +".

**B72**
- Sebelum: HR hanya mengunggah file.
- Sesudah: dialog berisi file + isian data dokumen. KTP diisi awal dari detail kandidat. Dites: KK `3171-0110-0599-0001` → `no_kk` 3171011005990001, lalu Approved.

**B27**
- Sebelum: Escape di picker menutup picker dan dialog induk, dan pilihan penerima kembali ke default.
- Sesudah: `closeTop` di 78 memanggil `rpkclose` / `rakno`. Escape pertama kembali ke dialog induk, Escape kedua menutup induk.

**B28**
- Sebelum: lencana "Not Started" selama review `rejected_manager`.
- Sesudah: lencana "Sent back to recruiter" (merah).

**B37**
- Sebelum: "0 of 6 done here".
- Sesudah: "Step 6 of 6 · 2 of 3 milestones" dengan tooltip "○ Administration Form / ✓ Cost submitted / ✓ Sent to HRIS".
- Angka checklist halaman step (syarat Pass) tetap terpisah karena definisinya berbeda.

**B51**
- Sebelum: payroll.uji 403 pada `GET applied-candidates/ACAND…`.
- Sesudah: 200. `PUT` tetap 403 (tulis tetap butuh menu pertama Candidate Database).

**B54**
- Sebelum: "oleh 9913253149".
- Sesudah: "oleh WINDA RAMADHAN DUMMY".

**B56**
- Sebelum: daftar penanda tangan MCU/kontrak "hrrec.uji", "vphr.uji".
- Sesudah: "GILANG WIJAYA DUMMY", "NADIA FIRMANSYAH DUMMY" (urut nama).

**B77**
- Sebelum: daftar dan detail menampilkan `tanggal_berlaku` (tanggal hitung C&B = hari dibuat) sebagai "join".
- Sesudah: `tanggal_bergabung` kandidat; bila belum ada, "join belum ditentukan".

**B17**
- Sebelum: baris "Perusahaan" kosong, dan grid 2 kolom menyisakan sel abu-abu.
- Sesudah: baris kosong disembunyikan, dan sel ganjil terakhir `col-span-2`.

**B59**
- Sebelum: Unggah di satu kartu → `revalidatePath("/portal","layout")` memasang ulang semua kartu, sehingga file pilihan kartu lain hilang.
- Sesudah: `PICKED` (Map per `doc.id`) menyimpan file + isian sampai diunggah. Dites: pilih Akta Lahir + Ijazah, unggah Akta, Ijazah tetap terpilih lalu terunggah ("Sedang diperiksa").

**B5**
- Sebelum: "Shipping Admin (magang) untuk …, Magang, magang, dibutuhkan pada …".
- Sesudah: "Shipping Admin (magang) untuk …, dibutuhkan pada …". Jenis rekrutmen yang bukan magang (mis. Contract) tetap disebut.

**B6**
- Sebelum: "kosong sejak 11 Des 2026" di bawah judul "saat ini belum ada pemegangnya".
- Sesudah: "terakhir dipegang sampai 10 Des 2026". Kursi baru tetap "kosong sejak …".
- Screenshot: `docs/img/ptk-mobile-kursi-kosong-11-12-2026.png`.

**B7 / B8**
- B7: field Durasi tidak tampil untuk Permanent.
- B8: Kirim kosong menggulir ke "Dibutuhkan pada" yang error.
- Screenshot: `docs/img/ptk-mobile-form-permanen-11-12-2026.png`.

### Perubahan field & kontrak data (untuk developer / AI)

**Portal (`api-portal-recruitment`)**
- `CandidatePsikotesController` (B38): `tanggal_akhir` tambah aturan closure: harus setelah sekarang.
- `App\Support\ContactFormat` (baru, B32):
  - `phone()` → aturan validasi, pesan "The :attribute must be a phone number: 8 to 15 digits, a + is allowed at the start."
  - `isPhone()`, `isKtp($v,$kewarganegaraan)` (16 digit hanya untuk `INA`).
  - Dipakai di `ApplyRequest.no_hp`, `CandidateReferenceRequest.no_hp`, `CandidateDetailRequest.darurat_no_hp` + `withValidator` KTP ("The KTP number (NIK) must be 16 digits.").
- `CnbProposalGenerator` (B46): baris lain tanpa kode dan tanpa `current.jumlah`/`expected.jumlah` dilewati. Test unit baru `test_an_empty_line_is_not_an_other_line`.
- `OfferingController::present` (B54): setiap `proposals[]` + `letter_sent_by_nama`. `OfferingLetterController::present` + `letter_sent_by_nama` (dari `mst_biodata.nama`, null bila tidak ada).
- `CnbApprovalController` (B77): baris daftar + `tanggal_bergabung`; `kandidat` (detail) + `tanggal_bergabung` (dari `trn_candidate.tanggal_bergabung`, null sebelum kandidat setuju). `tanggal_berlaku` tidak berubah (tanggal hitung).

**HRIS backend**
- `config/hris_portal.php` `paths.applied-candidates` + `/recruitment_cnb_proposal` (B51; hanya memperluas GET).
- `RecruitmentPortalController::signerList` (B56): `nama` = `employees.full_name` (cadangan `users.name`), urut nama. Bentuk respons `[{nik,nama}]` tetap.

**HRIS frontend**
- `88-hris-rec-docs.js` (B72): unggah HR mengirim `{approve:1,_files:{file},data:{…}}`. Field per dokumen `DOCF` sama dengan portal `DocumentData::FIELDS`.
- `89` (B38): validasi akhir tes.
- `95` (B49, B77): `k.thp_saat_ini`; join dari `tanggal_bergabung`.
- `92` (B54): `letter_sent_by_nama`.
- `86` (B37): label milestones + tooltip.
- `87` (B28): lencana sent back.
- `78` (B27): `closeTop` membungkus `recpick` / `recask`.

**Web-career**
- `form-config.ts`: `FormField.format?: "phone" | "ktp"` dan `formatProblems()`.
- Dicek di `profile-form.tsx`; kunci kamus baru `phoneFormat`, `ktpFormat`, `fixFormat`; `api-error-text.ts` aturan "must be a phone number".
- `jobs/[slug]/page.tsx`: `Meta` + `wide`.
- `documents/document-upload.tsx`: `PICKED`.

**Mobile ESS** (PTK)
- `controller_ptk.dart`: `fieldKey()`, `_showFirstError()`, pesan konfirmasi memakai kunci baru `'@details, needed by @date. …'`.
- `screen_ptk.dart`: `key:` per field error; Durasi hanya bila bukan `PMN`; `_Choices` / `_LanguageRow` menerima `super.key`.
- `ptk_widgets.dart`: `'last held until @value'`.
- `id.dart`: 2 kunci baru.

### Test
- HRIS `RecruitmentPortalTest` 11 OK.
- Portal unit 129 OK.
- Web-career `tsc` + `eslint` bersih.
- Mobile `flutter analyze` bersih, `flutter test` 229 OK.
- Browser:
  - HRIS: C&B Approval, Process, picker Escape.
  - Web-career: Dokumen CAND2026120001.
- Simulator iPhone 17 (FITRI): PTK B6/B7/B8.

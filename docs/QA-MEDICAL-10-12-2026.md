# QA Modul Medical: disamakan dengan HRIS lama (10-12-2026)

Permintaan pengguna: modul Medical di HRIS baru harus punya fitur yang sama dengan HRIS lama (app Flutter `~/Application Dev/hris`, hanya dibaca sebagai referensi). Tampilannya memakai desain HRIS. Klaim diajukan karyawan di mobile ESS atau oleh HR di HRIS, disetujui atasan, lalu diproses OM/HR di HRIS.

- Spec hasil baca kode lama: `recruitment-parity/specs/spec-medical.md`.
- Cara kerjanya sama dengan Business Trip. HRIS memanggil rute API ESS lama (`hris-backend/routes/api.php`) dalam proses yang sama untuk user HRIS yang login. Hak akses diambil dari tombol menu User Group HRIS.
- **Skema DB tidak berubah.** Tidak ada migrate atau SQL. Ada konfigurasi `.env` lokal dan data dummy; keduanya tercatat di bawah.

## Ringkasan

| Area | Status |
|---|---|
| Layar | 11 menu app lama tersedia di HRIS (tabel di bawah) |
| E2E | M1–M22 OK, alur mobile ESS → atasan → HRIS Process → mobile |
| Bug diperbaiki | 5 bug kode frontend dan 1 konfigurasi lokal |
| Test backend | `MedicalEssTest` 2 OK, `BusinessTripTest` 4 OK (basis bersama) |
| Skema DB | Tidak berubah |
| Commit | Belum ada; menunggu permintaan pengguna |

### Layar

| Menu lama | Route HRIS | File | Tombol User Group |
|---|---|---|---|
| Medical Dashboard (OM) | `/ess_medical_dashboard` | `103-hris-med-dash.js` | view |
| Medical Request | `/ess_medical_request` | `102-hris-med-claim.js` | view, Add, Edit |
| Medical Process (OM) | `/ess_medical_claim` | `102` | view, Add, Edit (revise), Approve (approve + reject) |
| Medical Recap (OM) | `/ess_medical_recap` | `103` (menggantikan versi module_records di `56`) | view, Export |
| Medical Template | `/ess_medical_template` | `104-hris-med-config.js` | view, Add, Edit (activate/deactivate) |
| Medical Template Assignment | `/ess_medical_template_assignment` | `104` | view, Add, Delete |
| Generate Medical Balance | `/generate_medical` | `104` (menggantikan versi `46`) | view, Add, Export |
| Generate Medical Log | `/log_generate_medical` | `104` | view |
| Medical Type / Medical Limit / Medical Room Type | `/ess_medical_type`, `/ess_medical_plafon`, `/ess_kelas_kamar` | `98-hris-bt-master.js` (`px:'med'`) | view, Add, Edit, Delete |

`/ess_medical_claims` (Medical Claims untuk payroll, layar HRIS asli di `58`) tidak diubah.

## Perubahan field & kontrak data (untuk developer / AI)

### A. Endpoint HRIS baru
- `GET|POST|PUT|PATCH|DELETE /hris-api/medical-ess/{path}` → `Hris\MedicalEssController::forward`. Controller ini menjalankan rute lama `routes/api.php` untuk user HRIS dengan atribut `hris_internal_nik`, sama seperti `business-trip/{path}`.
- `Hris\LegacyModuleController` dan `Services\Hris\LegacyModuleAccess` adalah basis bersama Business Trip dan Medical. Logika di `BusinessTripController` dan `BusinessTripAccess` dipindah ke basis ini tanpa mengubah perilaku.
- Hak: `Services\Hris\MedicalAccess::ACTIONS` memetakan kunci `config/access_routes.php` ke menu dan tombol User Group. Rinciannya:
  - `ess_medical_claim.view/create/revise/approve/reject` → `/ess_medical_claim` view/Add/Edit/Approve/Approve.
  - `ess_medical_request.view/create/edit` → `/ess_medical_request` view/Add/Edit.
  - `hris_web.om.ess_medical_dashboard.view`, `hris_web.om.ess_medical_recap.view/export`.
  - `ess_medical_template.*`, `ess_medical_template_assignment.*`, `generate_medical.*`, `log_generate_medical.view`.

### B. Rute API lama (`routes/api.php`, dalam grup token + CheckAccess)

| Rute | Controller | Catatan |
|---|---|---|
| `GET medical_claim_list` | `ESSController::medical_claim_list` | Disalin dari api-hris `d91fdc6f`, tanpa filter data scope. Param: `status`, `text`, `page`, `limit`, `mine=1` (hanya klaim buatan user; HRIS mengirimnya bila user tidak punya hak Medical Process). |
| `GET report_medical_rekap` | `ESSController::report_medical_rekap` | Disalin dari api-hris. Param: `from`, `to`, `kode_perusahaan`, `kode_department`, `text`. |
| `POST generate_medical` | `ESSTransaksiController::generate_medical` | **Bug lama:** app lama memanggil `POST generate_medical`, padahal rutenya hanya ada di `cron/generate_medical`, sehingga hasilnya 404. Body: `{tahun}`. |

### C. `config/access_routes.php`
- `GET ess_expense`, `GET ess_medical_type`, `GET medical`, `GET family_member`, `GET ess_file`: kunci `ess_medical_request.view` ditambahkan.
- `POST medical`: `ess_medical_claim.create` **atau** `ess_medical_request.create`.
- `GET saldo_medical`: `generate_medical.view` ditambahkan, untuk tab Balances di Generate.
- `GET employees`: `ess_medical_template_assignment.create` dan `generate_medical.generate` ditambahkan, untuk pemilih karyawan di Assign dan Re-generate.
- Kunci baru: `GET medical_claim_list`, `GET report_medical_rekap`.
- **Catatan data scope (keputusan pengguna):** api-hris menyaring klaim dan rekap per data scope user (`DataScopeGate`). hris-backend tidak punya `DataScopeGate`, jadi semua user dengan hak menu bisa melihat semua perusahaan.

### D. Model
- `TemplateMedicalModel::tetapkan_karyawan($nik,$kode,$tahun,$by)` diambil dari api-hris. Setelah Generate memakai template yang cocok lewat 5 field (tanpa assignment NIK), NIK itu dimasukkan ke daftar NIK template, supaya muncul di layar Assignment. Kegagalan di langkah ini dicatat (`report`) dan tidak membatalkan saldo.

### E. Frontend: kontrak
- `98` jadi generik:
  - `legacyApi(px, ...)`; `medApi` = `px:'med'` → `/hris-api/medical-ess/...`
  - field `sel`/`date`, `key` (kunci hak per master), `note` (catatan "No longer used" pada Medical Limit, seperti app lama)
- `102` New claim mengirim `POST medical`:
  - `id_keluarga: null` untuk pasien karyawan sendiri. Nilai pilihan di form: `self`.
  - `pembayaran_muka: 'Perusahaan' | 'Employee'`. Sebelumnya `Karyawan`; lihat perbaikan #5.
  - `image: [data URL base64]`, boleh lebih dari satu, pdf/jpg/jpeg/png/webp ≤ 5 MB.
  - `hari`, `actual_biaya_kamar`: selalu dikirim (wajib di `create_medical`).
- Respons `GET ess_file` = `{data:{file, mime_type}}`. `102` membaca `j.data||j`.
- `56` `MEDON`: menu Medical tampil di grup ESS lewat daftar route di atas.

### F. Hanya lokal (bukan untuk production)
- `.env.hrislocal`: `ESS_STORAGE_PATH` diarahkan ke `hris-ess-recruitment/api-employee-self-service/storage`. Default-nya (`../api-employee-self-service`) tidak ada di lokal. **Production:** `ESS_STORAGE_PATH` harus menunjuk ke storage api-employee-self-service, agar kuitansi dari mobile bisa dibuka di HRIS.
- `storage/medical/` dan folder `storage/*dinas*` di hris-backend berisi file uji. Folder ini untracked dan **tidak boleh di-commit**.

## Detail perbaikan (Sebelum → Sesudah)

| # | File | Sebelum | Sesudah |
|---|---|---|---|
| 1 | `102` wizard New claim | Opsi pasien "Diri Sendiri" bernilai kosong, sama dengan placeholder, sehingga pilihan ini selalu ditolak "Patient is required". | Nilai opsi `self`; yang dikirim `id_keluarga:null`. |
| 2 | `102` panel klaim | Meter plafon macet di "Loading plafon…" karena promise selesai tanpa render ulang. | Ditambah `plafonDone`, dan halaman di-render ulang saat data datang. |
| 3 | `102` tombol Open kuitansi | Kode membaca `j.file`, padahal respons berbentuk `{data:{file,…}}`, sehingga file kosong. | Kode membaca `j.data||j`; PDF/gambar terbuka. |
| 4 | `.env.hrislocal` (lokal) | Kuitansi yang diunggah dari mobile tidak ditemukan. | `ESS_STORAGE_PATH` menunjuk ke storage api-ess. |
| 5 | `102` "Dibayar Lebih Dulu Oleh" | Form mengirim `Karyawan`, sedangkan backend hanya menerima `Perusahaan|Employee`. Akibatnya klaim yang dibayar karyawan selalu ditolak. | Form mengirim `Employee`. |
| 6 | `102` label pasien | "self" | "Self (employee)" |

## Matriks pengujian (E2E 10-12-2026)

User uji (login di `~/Downloads/akun-uji-hris.txt`, 0600):
- **medreq.uji** (RAHMA 9903791248): hanya menu Medical Request.
- **om.uji** (FAJAR 9903103121): OM, Medical Process.
- Mobile ESS di simulator iPhone 17: ARIEF 9900233858, dengan atasan FITRI.
- TEGUH 9959542361: karyawan shipping SS09, dengan atasan EKO.

| # | Langkah | Hasil |
|---|---|---|
| M1 | HRIS Medical Request (medreq.uji): list kosong, hanya menu Request yang tampil | OK |
| M2 | New claim: klik Next tanpa memilih karyawan | "Employee is required" OK |
| M3 | Pilih TEGUH: 6 jenis klaim + sisa plafon; pilih Rawat Jalan, tanggal kuitansi, pasien, dibayar Perusahaan | OK setelah fix #1 |
| M4 | Validasi step 2: Jenis Biaya, Diagnosis, dan kuitansi wajib | OK |
| M5 | 2 baris biaya (Dokter Umum 250rb, Obat 175rb) + kuitansi → Review → Submit | 2026/12/RJ/000001, Waiting superior |
| M6 | Mobile ESS ARIEF: Claim → New claim; validasi semua field; tanggal masa depan terkunci | OK |
| M7 | Mobile: Rawat Jalan, Self, 9 Des, Dokter Spesialis 300rb, diagnosa, foto dari Gallery → Submit | 2026/12/RJ/000002 Pending, sisa plafon 5,7 jt |
| M8 | Atasan approve (FITRI → RJ/000002, EKO → RJ/000001) | OK |
| M9 | HRIS Medical Process (om.uji): To verify 2, panel plafon, timeline (Submitted RAHMA / Superior EKO) | OK setelah fix #2 dan #3 |
| M10 | Buka kuitansi yang diunggah dari mobile | OK setelah fix #4 |
| M11 | Revise RJ/000002 dari 300rb ke 250rb + catatan | "Medical revised successfully" |
| M12 | Approve RJ/000002 (250rb) dan RJ/000001 (425rb) | Approved this month Rp 675.000 |
| M13 | New claim di HRIS (om.uji): ARIEF Frame 350rb, di atas plafon 300rb, dibayar karyawan | Peringatan "above the plafon left"; 2026/12/FL/000001; server mencatat 300rb (dibatasi plafon). OK setelah fix #5 |
| M14 | Lens diajukan ARIEF, ditolak FITRI dengan alasan | 2026/12/FL/000002 Rejected (superior) |
| M15 | Reject FL/000001 di HRIS: alasan kosong → "Reason is required"; alasan diisi → konfirmasi | Rejected |
| M16 | Tab History: 4 klaim, alasan atasan tampil | OK |
| M17 | Mobile ARIEF: Frame "Rejected HR" + alasan OM; Lens "Rejected" + alasan atasan; Rawat Jalan "Approved HR" Rp 250.000 | OK |
| M18 | Mobile: Print medical (PDF) untuk klaim yang approved | Formulir klaim 250.000 OK |
| M19 | Medical Recap: TEGUH di kolom RAWAT JALAN SHIPPING 425rb, ARIEF Rawat Jalan 250rb, total 675rb | OK |
| M20 | Export Recap | xlsx "Rekap Medical 2026-11-12 sd 2026-12-11" OK |
| M21 | Dashboard: KPI, by type, who paid, patients, largest, by company; filter Bina Maritim → 425rb | OK |
| M22 | Hak om.uji: `GET ess_medical_template` dan `POST generate_medical` | 403 dan 403 (benar) |

Dites tampil dan simpan pada sesi sebelumnya (09→10-12):
- Template MED-UJI: preview, save, activate/deactivate.
- Assign/Remove.
- Generate 2026: 191 karyawan "Without Template", karena lokasi karyawan dummy kosong.
- Re-generate Employee, Log + Detail.
- CRUD tiga master.

## Observasi (tidak diubah)
- Kolom Recap "PAYMENT TO EMPLOYEE" berisi total baris walaupun Pembayaran Muka = Perusahaan. Ini sama dengan app lama (`screen_medical_recap.dart`).
- Dashboard "Adjusted by OM 0%": Revise mengubah klaim itu sendiri, bukan `klaim_total_penyesuaian`.
- `create_medical` (api-employee-self-service) menelan exception tanpa log. Payload wajib berisi `hari` dan `actual_biaya_kamar`. **Perlu persetujuan** bila ingin diubah (repo lain).
- Email notifikasi gagal di lokal karena konfigurasi mail kosong. Ini bukan bug.
- Autocorrect iOS mengubah teks uji; ini artefak simulator.

## Hasil tes otomatis (backend HRIS, 10-12-2026)

| Test | Hasil |
|---|---|
| `MedicalEssTest` (baru) | OK (2 tests, 50 assertions) |
| `BusinessTripTest` | OK (4 tests, 44 assertions) |

`CheckAccessTest` 1 gagal karena isi access_routes medical. Kegagalan ini sudah ada sebelum perubahan ini (lihat QA Business Trip), jadi bukan regresi.

## Data uji yang tersisa di DB lokal (dummy)
- Klaim 2026/12/RJ/000001–000002 dan 2026/12/FL/000001–000002.
- Template MED-UJI + assignment.
- Saldo generate 2026.
- User/grup uji dari `recruitment-parity/tools/hris-user.py` (UJI-MEDREQ, UJI-MEDADM, UJI-OM).

## Lanjutan 10-12-2026 (siang): usulan yang disetujui pengguna
- **#7 api-ess `MedicalController::create_medical`** Sebelum: exception saat simpan klaim ditelan; hanya pesan umum "Something wrong uploading medical" tanpa jejak di log. Sesudah: `Log::error('create_medical failed: …', ['nik', 'exception'])` sebelum pesan yang sama dikirim. Respons API tidak berubah.
- Data scope Medical (tidak disalin dari api-hris karena hris-backend tidak punya `DataScopeGate`) disetujui pengguna apa adanya: user dengan hak menu melihat semua perusahaan.

Skema DB: **tidak berubah**.

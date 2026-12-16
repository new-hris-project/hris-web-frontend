# QA Confirmation Data: tombol Perbaiki data (15-12-2026)

Permintaan pengguna: data kandidat yang kurang atau diketik di pilihan Lainnya bisa diperbaiki langsung dari Onboarding.

## Sebelum → Sesudah

| Sebelum | Sesudah |
|---|---|
| Pesan menyuruh memperbaiki di profil kandidat; user harus keluar dari Onboarding | Tombol **Perbaiki data** membuka form Candidate Detail di atas Confirmation Data, langsung ke isian yang kurang |
| Muat ulang ditekan sendiri | Sesudah Save, Confirmation Data terbuka lagi dan dimuat ulang. Cancel kembali ke Confirmation Data |

Tombol muncul di Employee Profile (hanya data pribadi yang kosong), Formal Education, Address, dan Emergency Contact, selama kandidat masih in process.
Akun tanpa hak Edit data kandidat melihat pesan "Minta recruiter memperbaikinya".

## Hasil test (browser, uatadmin, kandidat dummy CAND2026120004)

Onboarding dummy ini sudah Posted, jadi status in process, jawaban "institusi kosong (BINUS)" dan akun tanpa hak disimulasikan di browser. Penyimpanan ke server asli, dengan nilai yang sama.

| Kasus | Hasil |
|---|---|
| Tombol tampil saat institusi kosong, form langsung ke Institution | OK |
| Cancel | Kembali ke Confirmation Data |
| Pilih institusi, Save | Tersimpan, Confirmation Data dimuat ulang, peringatan dan tombol hilang |
| Tanpa hak Edit | Tombol tidak ada, pesan tampil |
| payroll.uji (UJI-PAYROLL + Edit Candidate Personal Data Center): semua GET form dan simpan detail lewat API | 200, tersimpan. Di layar belum dilihat dengan akun ini |
| Kandidat sungguhan berstatus Draft onboarding | Belum diuji: tidak ada di data lokal |

## Perubahan field & kontrak data (untuk developer / AI)

- API, field, hak akses, dan skema DB tidak berubah. Memakai `PUT candidates/{kode}/detail` yang sudah ada (hak `recruitment_process.edit_profile` atau `recruitment_candidate_personal_data_center.edit`).
- `84-hris-rec-prof.js`: `recProf.editDetail(kode,{focus,back,saved})` baru.
- `94-hris-rec-onboard.js`: `FIX`, `fixBtn`, `ACT.obcdfix` baru.

## Setting production

Agar Payroll melihat tombol ini, beri User Group Payroll hak **Edit** di Candidate Personal Data Center.

## Lanjutan: KTP "already used by another new employee" (CAND2026120001)

- **Sebelum:** kandidat yang sudah dikirim ke HRIS tampil "Ditolak cek HRIS", karena KTP dan rekeningnya dicocokkan dengan New Employee miliknya sendiri (938).
- **Sesudah:** bila `hris_draft_id` terisi, penolakan tidak ditampilkan (`cdSent`), kartu pertama "Sudah diterima HRIS", dan judul menunjuk ke New Employee untuk koreksi. Hanya tampilan; respons API tetap.
- **Identity Card sebelum dikirim:** nomor KTP dari profil = tombol Perbaiki data (KTP Number). Nomor dari dokumen KTP/KK = tombol Perbaiki data KTP / KK (bagian berikut).
- **Batasan portal:** data dokumen terkunci setelah semua dokumen disetujui. Sudah diatasi, lihat bagian berikut.
- **Uji browser:** CAND2026120001 tampil tanpa penolakan; tiga keadaan Identity Card disimulasikan, sesuai.

## Lanjutan: koreksi data dokumen KTP dan KK sebelum Pass

| Sebelum | Sesudah |
|---|---|
| Data ketikan KTP/KK terkunci sesudah dokumen disetujui | Bisa dikoreksi sampai kandidat di-Pass, dari Confirmation Data › Identity Card (**Perbaiki data KTP / KK**) atau Administration Form (**Correct Data**) |

File dan status dokumen tidak berubah. Bila NIK dikoreksi dan NPWP kandidat WNI sama dengan NIK lama, NPWP ikut berubah.
Riwayat kandidat mencatat aksi `document_data_corrected`, siapa, dan nama isian yang berubah (tanpa nomornya). Kandidat tidak dikirimi email.

### Kontrak

- Portal baru: `PUT document-administrations/{id}/documents/{item}/data` body `{data:{...}}`, isian sama dengan `DocumentData::FIELDS`. 200 tersimpan atau "Nothing changed."; 400 data salah atau bukan KTP/KK; 409 kandidat tidak in process, permintaan dibatalkan/gagal, atau dokumen belum disetujui.
- Hak: `recruitment_process.edit_profile` atau `recruitment_candidate_personal_data_center.edit` (`config/hris_portal.php`; portal `EnsureRecruiterOwns::editsPersonalData`). Upload, approve dan reject dokumen tetap hak lama.
- Skema DB tidak berubah (`trn_candidate_history.aksi` = varchar).

### Hasil test

| Kasus | Hasil |
|---|---|
| Transaksi yang di-rollback: NIK 15 digit, sama, NIK baru + NPWP ikut, KK, rekening, sudah Pass | 400, tidak berubah, tersimpan dan terkirim di payload HRIS, tersimpan, 400, 409 |
| Lewat HRIS: payroll.uji dan recruiter2.uji pada kandidat yang sudah Pass; leave.uji | 409; 403 |
| Layar: form terisi, Cancel, KK 3 digit ditolak, Save kembali ke Confirmation Data | OK (jawaban simpan disimulasikan) |
| Unit portal 135, `RecruitmentPortalTest` 11 | OK |
| Simpan sungguhan lewat layar pada kandidat Draft | Belum diuji: tidak ada di data lokal |

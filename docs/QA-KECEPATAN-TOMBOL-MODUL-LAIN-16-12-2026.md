# QA: kecepatan tombol Leave, Time, Recruitment, Development (HRIS web), 16-12-2026

Lanjutan `QA-KECEPATAN-TOMBOL-BT-MEDICAL-16-12-2026.md`. Semua tombol utama modul kita yang lain dijalankan dan diukur dari HRIS web.

## Ringkasan

| No | Temuan | Status |
|---|---|---|
| L1 | Tombol Leave yang memberi tahu atasan menunggu server email (±3 detik per email). Penyebabnya di api-ess | Diperbaiki |
| L2 | Tombol Recruitment yang mengirim email atau push menunggu hal yang sama. Penyebabnya di portal | Diperbaiki |
| L3 | Offering Letter: tombol "Unggah untuk kandidat" tampil untuk Payroll, tetapi portal selalu menolak ("This record belongs to another recruiter.") | Diperbaiki |
| L4 | Time Management, Development, dan semua layar baca: tidak ada tombol lambat | Tidak perlu diubah |

Skema database: **tidak berubah**. `.env`: tidak berubah.

## Cara mengukur

Server uji terpisah (kode dan database yang sama) dengan penampung email palsu yang menjawab dalam 2,8 detik, sama dengan server email asli. Tidak ada email uji yang keluar. Push dimatikan di server uji, jadi waktu push tidak diukur.

## Sebelum → Sesudah

| Tombol | Sebelum | Sesudah |
|---|---:|---:|
| Leave: kirim pengajuan | 3,31 dtk | 0,20 dtk |
| Leave: batal | 3,05 | 0,18 |
| Recruitment: Manual Input | 3,65 | 0,25 |
| Shortlist: Approve & send | 3,32 | 0,24 |
| MSS: atasan menyetujui CV | 3,10 | 0,08 |
| Schedule Interview | 3,19 | 0,09 |
| Report roles / Add interviewer | 3,09 / 3,14 | 0,04 / 0,04 |
| Reschedule Interview | 3,24 | 0,04 |

Tombol berikut hanya diukur sesudah perbaikan:

| Tombol | Waktu |
|---|---:|
| Psikotes: buat akun, ubah jadwal, undangan, reset, batal, retest | 0,03–0,42 dtk |
| Tolak dan Confirm form C&B | 0,03–0,06 |
| C&B Proposal: Generate, hitung, simpan, kirim, Duplicate | 0,31–0,38 |
| C&B Approval: Minta revisi, Setujui | 0,28–0,29 |
| Offering Letter: pratinjau, kirim, tolak, terima | 0,59 / 0,34 / 0,03 / 0,03 |
| Fail kandidat | 0,09 |
| Shift, Mass Leave, Attendance Correction Setting: simpan dan hapus | 0,01–0,33 |
| Annual Leave Posting Generate (192 karyawan) | 0,03 |
| Adjust Leave: simpan, Approve, Post, Unpost | 0,06–0,11 |
| IDP dan Talent Development: buat, ubah, unggah, batal | 0,01–0,14 |

Layar: 11 menu Leave/Time ±0,2 dtk, 13 menu Recruitment 0,2–0,8 dtk, tanpa error di layar atau console.

## Perbaikan

- **L1** (`api-employee-self-service`): `app/Support/AfterResponse.php` baru; email dan push dikirim sesudah jawaban. Dipakai `ApprovalEmailService`, `StaffEmailService::later()`, `NotificationService::send(push_later: true)`, `TransactionNotificationService`, `TalentRequestNotificationService`, `ApprovalNudgeService`, `DinasNotificationService`. Berlaku juga untuk mobile ESS (cuti, medical, trip, koreksi absensi, PTK).
- **L2** (`api-portal-recruitment`): `AfterResponse::dispatch(new Job)` menggantikan `Job::dispatch()` untuk email kandidat, interviewer, review CV, undangan psikotes, dan push PTK. Pada `QUEUE_CONNECTION=sync` job jalan sesudah jawaban; pada `database` tetap lewat worker seperti sebelumnya. Pembaruan situs karier (`CareerSite`) juga sesudah jawaban.
- **L3** `EnsureRecruiterOwns::worksOffering`: `candidates/{candidate}/offering/signed` ditambahkan ke tugas Payroll di tahap Offering.

Akibat L1 dan L2: bila email gagal, layar tetap berhasil dan kegagalannya hanya dicatat di log. Sebelumnya kegagalan email juga tidak membatalkan simpanan.

## Matriks test

| No | Test | Hasil |
|---|---|---|
| T1 | Jumlah email yang diterima penampung sama dengan sebelumnya | OK |
| T2 | Leave: kirim dan batal | OK |
| T3 | Shift, Mass Leave, Adjust, Generate: simpan, dobel, hapus dua kali, Post dua kali | OK, yang ganda ditolak |
| T4 | Recruitment Manual Input → Screening → Shortlist → Interview → Psikotes (retest tolak dan setuju) → C&B (tolak form, revisi VP HR, versi 2) → Offering (surat ditolak, diunggah ulang, diterima) | OK |
| T5 | Payroll mengunggah surat untuk kandidat (L3) | Sebelum 403, sesudah OK |
| T6 | IDP dan Talent Development: ubah atau batal sesudah dibatalkan | Ditolak |
| T7 | PHPUnit api-ess | 737 test, 0 gagal, 3 dilewati |
| T8 | PHPUnit portal (sebelum L3) | 145 test, 8 gagal, semuanya `ExampleApiTest`: SQLite tidak bisa membuat tabelnya. Tidak menyentuh kode yang diubah; belum dibandingkan dengan kode sebelumnya |

**Belum diuji di putaran ini:** tombol MCU dan Onboarding (terkunci karena kandidat uji belum mengirim Form Lamaran; emailnya memakai jalur L2 yang sama), penunjukan recruiter dan pembatalan PTK, waktu kirim push.

## Observasi

- Server `artisan serve` satu proses menahan permintaan berikutnya selagi email dikirim. Skrip `start-full-api.sh` lokal kini memakai 4 proses. Di production (PHP-FPM) tidak terjadi.
- Edit Interview (bukan Reschedule) tidak mengirim email ke kandidat atau interviewer. Tidak diubah.
- API portal menerima Fail tanpa alasan; layar HRIS tetap mewajibkannya. Tidak diubah.

## Data uji yang tertinggal

Kandidat CAND2026120016 dan CAND2026120017 (PTK2026120011, keduanya Failed), pengajuan TEGUH 288, 289, 150 (batal), Adjust Leave id 954 (Approved, tidak di-Post, saldo tidak berubah), TD2026120005 dan IDP202612005 (batal).

## Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada field, endpoint, atau bentuk jawaban yang berubah.
- `email_status` kandidat ditulis `queued` lebih dulu, lalu `sent` atau `failed` sesudah email diproses.
- `NotificationService::send()` mengembalikan `push: null` bila `push_later: true`.
- `POST candidates/{candidate}/offering/signed`: kini juga diterima dari Payroll (hak C&B Proposal) untuk kandidat di tahap Offering.

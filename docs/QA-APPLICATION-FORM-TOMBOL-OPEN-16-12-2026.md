# QA: tombol Open Application Form (16-12-2026)

Permintaan pengguna: kartu Application Form di Recruitment Process dibuat seperti kartu C&B Form, yaitu ringkas dengan tombol untuk membuka isinya.

| Hal | Hasil |
|---|---|
| Layar | Recruitment Process › halaman tahap (Offering, Interview, atau tahap lain tempat template menaruh form ini) |
| File | `prototype/server/87-hris-rec-step.js`, `84-hris-rec-prof.js`, `92-hris-rec-offer.js` |
| Skema DB | Tidak berubah |
| Backend / API | Tidak berubah |

## Sebelum → Sesudah

| No | Sebelum | Sesudah |
|---|---|---|
| 1 | Seluruh isi Application Form tampil langsung di halaman tahap | Kartu berisi judul, status, keterangan, dan tombol **Open Application Form**; isinya dibuka di panel kanan |
| 2 | Confirm / Reject hanya di kartu | Ada di kartu dan di bawah panel (saat form menunggu keputusan) |
| 3 | Edit / Add dari halaman | Dari panel; Cancel dan Save kembali ke panel dengan data terbaru |
| 4 | Template RTP001 menaruh Application Form di Offering, tetapi recruiter tanpa hak C&B hanya melihat C&B Form di sana, jadi tidak bisa membuka atau memutuskan form itu | Recruiter melihat kartu Application Form di Offering; Confirm / Reject mengikuti hak `confirm_form` / `reject_form` miliknya |
| 5 | Data yang gagal dimuat tampil "Loading…" terus | Panel menampilkan pesan dari server |

## Matriks test

| No | Kasus | Hasil |
|---|---|---|
| T1 | payroll.uji, CAND2026120018, Offering: kartu ringkas, panel terbuka, tanpa tombol Edit (tidak punya hak) | OK |
| T2 | recruiter2.uji, kandidat sama: kartu tampil, panel dengan Clear / Edit / Add / Delete | OK |
| T3 | Edit anggota keluarga dari panel: Cancel dan Save kembali ke panel (disimpan tanpa mengubah isi) | OK |
| T4 | Clear: pertanyaan konfirmasi, "tidak" kembali ke panel | OK |
| T5 | Status "submitted" disimulasikan di layar: Confirm dan Reject tampil di kartu dan panel, Cancel kembali ke panel | OK, keputusan tidak dikirim |
| T6 | Recruiter lain membuka kandidat yang bukan miliknya: panel menampilkan penolakan server | OK |

Belum diuji: mengirim Confirm / Reject sungguhan dari panel (tidak ada kandidat yang sedang menunggu). Endpoint dan isinya sama dengan sebelumnya.

## Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada field, endpoint, atau validasi yang berubah.
- Aksi layar baru: `ACT.rsafopen`, `ACT.rsafx`; modal `S.modal.k='rsaf'`, didaftarkan di `RPROC.liveModals`.
- `recForm` (84): bila dibuka dari modal `rsaf`, otomatis memakai `back`; opsi internal baru `stay` (modal yang dibuka lagi sesudah simpan).

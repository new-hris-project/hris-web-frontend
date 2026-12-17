# QA full test 6 modul HRIS + mobile ESS + web-career (17-12-2026)

Permintaan pengguna: uji akhir semua menu Leave Administration, Time Management, Medical, Business Trip, Recruitment, Development di HRIS, semua fitur mobile ESS dan web-career; perbaiki temuan, percepat yang lambat, rapikan tampilan. Semua dites di layar (HRIS 3390, ESS versi web 8214, web-career 3010), data dummy lokal full-api.

Skema database: **tidak berubah**. Tidak ada file SQL baru.

## 1. Ringkasan

| Bagian | Hasil |
|---|---|
| 88 layar 6 modul (1440 px dan 1100 px) | Terbuka semua, tanpa error; tampilan yang terpotong/melebar diperbaiki |
| Rekrutmen dari lamaran sampai Pass Onboarding | Selesai: CAND2026120019 -> NE #983, surat PKWTT/J05/2026/0003, PTK2026120014 tertutup |
| Business Trip | Trip karyawan dan tamu: ajukan, setujui, book, issue, reschedule, refund, realisasi, laporan, batal |
| Medical | Klaim ESS + HRIS, atasan, verify/reject, template, generate, recap |
| Cuti, izin, koreksi, Mass Leave | HRIS dan ESS sama, termasuk hari libur Mass Leave |
| Development | IDP dan Talent Development, file entri, cancel |
| Mobile ESS | Semua menu, termasuk trip tamu, PTK, MSS, Face Card, PTKP, bahasa, ukuran huruf, Download data |
| web-career | Lamar, login, lupa password, form lamaran, dokumen, offering, MCU, notifikasi |
| Temuan | 99 (F-1 s.d. F-99), semua di bawah ini sudah diperbaiki kecuali yang ditulis di bagian 6 |

## 2. Temuan terpenting (Sebelum -> Sesudah)

| # | Bagian | Sebelum | Sesudah |
|---|---|---|---|
| F-89 | web-career lupa password | Selalu gagal: token dianggap teks terenkripsi (`udecode`) | Password berhasil diganti |
| F-71, F-72 | Form Template (Administration Form, Application Form) | Tidak pernah bisa disimpan | Bisa disimpan |
| F-48 | Form lamaran portal | Jawaban yang belum lengkap hilang tanpa pemberitahuan | Diberi tahu dan tidak hilang |
| F-36 | Trip tamu buatan HRIS | Hilang dari kotak persetujuan atasan sponsor | Tetap di atasan yang benar |
| F-37 | Business Trip | OM tidak bisa mengubah trip selama ada penerbangan lain yang bandaranya belum dipilih | Bisa; bandara wajib hanya saat Book |
| F-38 | Refund ditolak OM | Pemohon tidak melihat jawabannya | Alasan tampil di HRIS dan ESS, plus notifikasi |
| F-24 | ESS Medical Claims | Selalu kosong | Berisi klaim yang disetujui |
| F-4 | Holiday | Libur yang sudah dihapus tetap menolak cuti | Tidak lagi |
| F-14 | Attendance Report, Work Schedule | Tidak mengenal Mass Leave (tampil Absent) | Tampil Holiday, karyawan pengecualian tetap kerja |
| F-77 | Development | File entri dari mobile tidak bisa dibuka di HRIS | Bisa dibuka |
| F-97 | api-ess `get_hotel` | Gagal (500) bila ada hotel tanpa level jabatan | Hotel tanpa level terbuka untuk semua, sama dengan form trip |

## 3. Kecepatan

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Layar Recruitment (panggilan portal -> HRIS per layar) | 13-24 | 1-7 |
| Seluruh sapuan GET api-ess (462 rute) | 1.473 panggilan HRIS, 121 dtk | 1.131 panggilan, 95 dtk; 456 respons identik, 6 beda karena perbaikan |
| Schedule Leave | GET yang sama 4 kali | 1 kali |
| Adjust/Leave (saldo) | Memuat saldo semua karyawan | Hanya karyawan di layar |
| Candidate Database, halaman step, My Task ESS | Panggilan ganda | 1 kali |

Angka sekarang: Business Trip 24-126 ms, Recruitment 30-500 ms, ESS 25-320 ms, Pass Onboarding 671 ms. Yang tetap lama: kirim GL hotel 5,8 dtk (menunggu login Gmail; hasil kirim harus diketahui OM), riwayat approval ESS sekitar 600 ms.

## 4. Temuan lain yang sudah diperbaiki

- **Leave/Time:** F-5 pengajuan baru di luar periode daftar tidak terlihat; F-6 penolakan libur menyebut tanggal; F-7 pesan "Not saved" palsu; F-8 daftar "No record" sesudah simpan; F-10 detail Adjust salah sesudah Post; F-11 "Start empty instead" menutup form; F-12 pemilih karyawan "no access"; F-13 pesan error lama di Mass Leave; F-15 Attendance Report buntu saat periode salah; F-16 keterangan kalender terpotong; F-17 jam Daily Wages dalam UTC; F-18 kolom Max Day kosong.
- **Medical:** F-23 klaim ESS terbaru di atas; F-25 nama tipe, bukan kode; F-26 teks, tampilan, dan error lama form klaim.
- **Business Trip:** F-27, F-30 teks penolakan dan drop-off; F-28 layar basi setelah pindah menu; F-29 email/HP driver divalidasi; F-31 reschedule ke jadwal yang sama ditolak; F-33 hotel batal dihitung menunggu; F-34 KTP tamu 16 angka; F-35 error panel tamu; F-40 ikon kosong di 21+ tombol.
- **Recruitment:** F-44 nomor dan kecepatan Candidate Database; F-45 panggilan ganda halaman step; F-46 kriteria Interview Form terpotong; F-47 tanggal lahir anak 11 tahun diterima; F-49 pilihan relasi keluarga; F-50, F-51, F-54, F-56 s.d. F-70 teks dan pesan; F-53 "Sent to users" terbuka di PTK lain; F-55 hasil MCU default "Fit"; F-74 s.d. F-76 Form Template.
- **Semua daftar transaksi HRIS:** F-99 tombol View menulis "0 record(s)" padahal ada isinya, dan membaca server dua kali. Sekarang jumlahnya benar dan satu panggilan (`181`).
- **Development:** F-79 target IDP yang tidak bisa diisi siapa pun ditolak; F-80 IDP terbaru di atas; F-81 error "required" menempel; F-82 "Not saved" palsu di Training History.
- **Mobile ESS:** F-20, F-95 form menggulir ke isian yang salah; F-21, F-32 jam 24 jam; F-22 koreksi absensi; F-39 urutan riwayat; F-52 perusahaan terakhir kandidat; F-83 s.d. F-88 tampilan dan ukuran Download data; F-92 teks belum diterjemahkan; F-93 My Task dimuat dua kali; F-94 trip menulis dua penyetuju padahal hanya satu; F-96 tulisan tombol terpotong saat huruf besar, "Simpan perjalanan" menjadi "Jangan batalkan".
- **web-career:** F-41 s.d. F-43, F-90, F-91 teks, pesan login, halaman 404, logo.
- **F-98 kerapian:** Medical Request melebar ke luar layar dan kolom Progress terpotong; Business Trip Dashboard dan Recruitment Dashboard (angka rupiah terpotong, judul menabrak); tabel Contract Letters berantakan karena nama CSS `cl-*` sama dengan `194-hris-closing-steps.js` (diganti `rcl-*`; Shortlist `shl-*`, kotak catatan Process `rpc-box`); teks yang memang dipotong "..." sekarang tampil penuh saat ditunjuk mouse.

## 5. Perubahan field & kontrak data (untuk developer / AI)

| Bagian | Perubahan |
|---|---|
| API v1 `GET masters-bundle` (baru) | Banyak master dalam satu panggilan. Batas panggilan key `portal` 1.200 -> 6.000/menit |
| api-ess `hris/time_rows` | + `mass_leave: [{kode_perusahaan, kode_lokasi, tanggal, nama, exception:[nik]}]` |
| `leave/balances` | Menerima daftar `employee_no` |
| `claims-payroll` (medical) | + `medical_type_name` |
| Detail trip (HRIS + api-ess) | + `refund_rejected: {id, reason, request_reason, at}` atau null per baris transport/hotel |
| `GET development/idp_file/{id}`, `GET development/talent_development_file/{id}` (baru) | File entri mobile. Daftar IDP urut id terbaru |
| Bridge New Employee | + `tax.ktp_as_npwp` = Yes hanya bila NPWP = 16 angka KTP |
| Candidate Database | + `tempat_lahir_nama`, `kewarganegaraan_nama` |
| MSS review kandidat | + `perusahaan_terakhir` |
| `udecode()` di 6 API | Teks biasa 25+ karakter tidak lagi dianggap terenkripsi (iv harus 16 byte) |
| Validasi baru | KTP tamu 16 angka; email/HP driver rental; reschedule jadwal sama ditolak; `tahun_pengalaman` maks. 60; tanggal lahir kandidat min. 17 tahun; key isian form builder |
| Penyetuju trip | Trip baru = atasan `nik`; trip yang diubah = atasan pengubah. Tidak dikosongkan bila atasan tidak ditemukan |
| api-ess `get_hotel` | Memakai `DinasRuleService::hotel_fits_level` |

Deploy hris-backend harus sebelum atau bersamaan dengan api-ess dan portal.

File rekan yang diubah: `58`, `72`, `140`, `160`, `181` (frontend), `AttendanceStatus.php`, `MedicalClaimPayrollController.php`.

## 6. Belum diperbaiki / perlu keputusan

1. **Form C&B (rekrutmen): pemetaan komponen gaji salah.** Tunjangan Makan masuk ke I25 Bantuan Transport, Tunjangan Transportasi ke I27 Bantuan Uang Makan, THR ke I57 yang tidak ada (seharusnya T01). Akibatnya template C&B Form juga tidak bisa disimpan ulang (F-73).
2. OM tidak mengirim pemberitahuan ke karyawan saat memutuskan klaim Medical, juga untuk klaim yang dibuat di HRIS.
3. Data kandidat di Candidate Personal Data Center masih bisa diubah sesudah dikirim ke HRIS; nomor KTP di profil boleh berbeda dari dokumen KTP tanpa peringatan.
4. 581 nama lokasi transport luar negeri rusak tulisannya (data lama).
5. Process Reschedule terisi "Available" sejak awal dengan biaya kosong.
6. Form ESS yang setengah terisi hilang tanpa peringatan bila ditinggalkan dengan tombol kembali.
7. Untuk rekan: Mass Leave dihitung HOLIDAY di Daily Wages; `/payroll_process` mengirim 2 GET dua kali.
8. Hasil upload Attendance di HRIS tidak terlihat di mobile ESS.

## 7. Yang tidak dites pada putaran ini

- Reschedule "Not available", wizard Create untuk karyawan/kandidat, dan Export Business Trip (terakhir dites 10-12 Desember).
- Hapus shift. Push notifikasi iOS (setting Firebase iOS belum ada).
- Dilihat di kode dan test, belum di layar: F-16, F-17, F-54, F-55, F-76.

## 8. Test otomatis

| Bagian | Hasil |
|---|---|
| hris-backend, 13 file modul kita | Semua OK |
| hris-backend `Dinas*Test` | Jumlah gagal sama persis dengan kode sebelum perubahan (dibandingkan per file) |
| api-ess | 743 test OK, 3 dilewati |
| Portal | 137 OK; 8 error semuanya `ExampleApiTest` (contoh bawaan, butuh migration lintas DB) |
| api-users-new, recruitment-login, psikotes | OK |
| Mobile | `flutter analyze` bersih, 238 test OK |
| web-career | `tsc` dan eslint bersih |

Test baru: Mass Leave di Attendance Report, `ktp_as_npwp`, `udecode`, refund ditolak, satu penyetuju trip.

## 9. Data uji

Trip DNS/2026/12/00042 (ditutup), 00043 (tamu, disetujui), 00044 (dibatalkan); NE #983; IDP202612006 dan TD2026120006 (dibatalkan); cuti ANISA 18-30 Des, sakit, dan izin; klaim TEGUH 000031; deskripsi lowongan JOB-0012 terisi. Klaim Medical ANISA/PUTRA 16-12 dan trip 00041, 00027, 00026 milik UAT pengguna tidak disentuh.

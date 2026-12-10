# Analisa Pagination: muat halaman pertama saja (server paging)

- Tanggal: 07-12-2026
- Status: **tahap 1 dikerjakan 07-12-2026** (daftar transaksi), lihat bagian 6.

## 1. Kondisi sekarang (port 3200)

| Saat | Yang dimuat | Kode |
|---|---|---|
| Login (boot) | Semua master (`GET masters/bundle`) + semua karyawan versi ringkas (`GET employees/options`) | `prototype/server/39-hris-server.js` → `srvLists()`, `srvEmps()` |
| Buka layar list | **Semua baris** layar itu, diambil 200 baris per request secara berurutan sampai habis (maksimal 5.000 request) | `srvAll()` → `srvLoad(route)` |
| Pindah halaman, cari, sortir, filter kolom | Diproses di browser dari data yang sudah dimuat, **tanpa request**. Karena itu tidak ada loading. | Tabel bersama prototype (`DB[...]`) |

**Contoh dampak di production** (5.000 karyawan, 100 ribu+ transaksi):
- Membuka layar dengan 100.000 baris = **500 request berurutan** sebelum layar tampil. Waktunya puluhan detik sampai menit, dan memakan memori browser ratusan MB.
- Data yang tampil bisa basi: perubahan oleh user lain tidak terlihat sampai layar dimuat ulang.
- Keamanan: seluruh data layar (termasuk isi terenkripsi yang sudah dibuka server) dikirim ke browser, walau user hanya melihat 10 baris.

## 2. Kemampuan backend yang sudah ada

| Endpoint | Sudah ada | Belum ada |
|---|---|---|
| `GET transactions?type=` | `page`, `limit` (maks 200), `search` (nomor, NIK, nama, subjek), `status`, `period`, `date_from/to`, `employee_no`, `counts` (jumlah per status), `total` | Sortir per kolom (sekarang selalu tanggal terbaru), filter per field isi (`data`) |
| `GET masters?collection=` | `page`, `limit`, `search`, `status`, `total` | Sortir per kolom, filter per field |
| `GET employees/options` | Semua karyawan versi ringkas | Paging (dipakai untuk pilihan karyawan dan nama di semua layar) |

**Kendala penting:** isi transaksi (`transactions.data`) **terenkripsi**, sehingga database tidak bisa mencari, menyortir atau memfilter berdasarkan field di dalamnya (contoh: komponen gaji, nilai, lokasi di dalam data). Yang bisa dicari di SQL hanya kolom biasa: nomor, NIK, nama, status, periode, tanggal.

## 3. Hal di layar yang bergantung pada "semua data ada di browser"

1. **Search dan filter kolom** di tabel bekerja pada semua field. Dengan server paging, hanya field yang bisa dicari server yang tetap jalan.
2. **Sortir per kolom**: perlu dukungan sortir di server.
3. **Export Excel**: tetap boleh mengambil semua data, tetapi hanya saat tombol Export ditekan, dengan progress.
4. **Lookup antar layar**: nama dari kode (`nmOf`), dropdown referensi dan perhitungan (payroll preview, laporan, saldo cuti) membaca `DB[...]`. Master dan daftar karyawan ringkas tetap dimuat di awal (ukurannya kecil). Transaksi besar tidak boleh menjadi sumber lookup.
5. **Total/ringkasan** di atas tabel (jumlah per status, total nilai) harus dihitung server (`counts` sudah ada untuk status).
6. **Bulk action** (Approve/Post banyak baris, "pilih semua"): perlu aturan baru, yaitu "pilih semua di halaman ini" atau "semua hasil filter" dikerjakan server.
7. **Cek perubahan lokal** (`srvCheck`/`srvKeep`) membandingkan seluruh isi `DB[...]`; perlu disesuaikan supaya cukup per halaman.

## 4. Usulan bertahap

| Tahap | Isi | Risiko |
|---|---|---|
| 1. Tabel transaksi besar | Layar list transaksi (upload Other Income, absensi, cuti, SK gaji, hasil payroll, dll.) memuat **halaman 1 saja** (20–50 baris). Pindah halaman, cari, filter status/periode dan ganti jumlah baris = request baru, dengan **indikator loading**. Total dan jumlah per status dari server. | Sedang: search hanya pada nomor/NIK/nama/subjek |
| 2. Sortir dan filter server | Backend menerima `sort` dan `dir` untuk kolom biasa. Kolom terenkripsi tidak bisa disortir di server, dan ini ditandai di layar. | Rendah |
| 3. Export dan bulk | Export = ambil semua hasil filter saat ditekan (dengan progress). Bulk = "semua hasil filter" dikerjakan server. | Sedang |
| 4. Karyawan | `employees/options` tetap ringkas di awal (5.000 baris kecil, masih aman). Layar Personal Data Center memakai server paging. | Rendah |
| 5. Master | Tetap dimuat di awal (kecil, dipakai di semua dropdown). Hanya master besar (kalau ada > 5.000 baris) yang dipaging. | Rendah |
| 6. Uji beban | 5.000 karyawan, 100 ribu+ transaksi: ukur waktu buka layar, pindah halaman, export. Targetnya < 1–2 detik per halaman. | — |

**Field terenkripsi yang perlu dicari/difilter:** solusinya adalah kolom indeks terpisah yang tidak rahasia (contoh: periode, kode komponen, lokasi) yang diisi saat simpan. Nilai uang tetap terenkripsi.

## 5. Keputusan yang dibutuhkan dari user

1. Jumlah baris default per halaman: 20, 50 atau 100.
2. Search di server cukup nomor/NIK/nama/subjek, atau perlu field lain? Field lain butuh kolom indeks.
3. "Pilih semua" pada bulk action berarti halaman ini saja, atau semua hasil filter?
4. Layar mana yang paling dulu (urutan tahap 1)?

## 6. Yang sudah dikerjakan (07-12-2026)

- **Semua daftar transaksi** (PCN, Personal Salary, Salary by Schedule, Salary Adjustment, Leave, Loan, Warning, Award, Termination, PTKP Change, New Employee) memuat **satu halaman saja** dari server.
  - Status, periode, rentang tanggal, pencarian, halaman dan jumlah baris dikirim ke server.
  - Server menjawab baris halaman itu, total dan jumlah per status. Angka di filter status berasal dari server.
  - Pindah halaman atau ganti filter mengambil data lagi, ditandai **Loading…** di pager. Saat mengetik di pencarian, ada jeda 0,25 detik sebelum data diambil.
  - Pager menampilkan maksimal 7 tombol dengan "…". Sebelumnya semua nomor halaman ditampilkan.
  - **Export** mengambil semua data hasil filter saat tombol ditekan.
  - Filter **Type** (isinya terenkripsi) masih membaca seluruh data hasil filter lain; ini pengecualian.
  - "Pilih semua" = baris di halaman ini.
- Backend: filter `status` menerima beberapa status, dipisah koma (`Open,Approved` = To process).
- Kode:
  - `prototype/server/75-hris-pagination.js`
  - `TransactionController::index`, `NewEmployeeController::index`

### Tambahan (07-12-2026, sore)

| Daftar | Paging server | Search di server | Sortir kolom di server |
|---|---|---|---|
| Transaksi (11 jenis + New Employee) | Ya | Nomor, NIK, nama, subjek | No., Employee, tanggal, Status, Created (Type/Summary hanya per halaman, terenkripsi) |
| Personal Data Center | Ya (filter Company/Organization/Job Title/Level/Location/Type/Status dikirim sebagai kode) | (kotak cari = saran karyawan) | Semua kolom (kolom nama disortir per kode) |
| Daftar master (menu list) | Ya, kecuali layar yang punya tab, filter field, Advance Filter atau filter periode | Kode, nama dan isi data. **Nama dari master lain (contoh nama provinsi) tidak ikut dicari; cari dengan kodenya.** | Semua kolom data |
| Modul generik | Ya, 50 per halaman | NIK dan nama (isi modul terenkripsi) | - |

- Dropdown dan daftar ringkas karyawan tetap dimuat sekali di awal (dipakai semua layar).
- **Belum:** layar modul khusus (Medical Process, Business Trip, Offboarding/Exit Interview, Clearance, THR, Recruitment, Report Category, Exit Question) masih memuat semua datanya. Datanya masih kecil (< 500), tetapi Medical dan Business Trip akan bertambah.
- Uji di 3300 (data penuh): Personal Salary 8.180, PCN 1.773, PDC 4.184, Kota 2.138. Pindah halaman, filter, cari dan sortir, masing-masing 0,1–0,5 detik per request.
- Kode backend: `TransactionController`, `NewEmployeeController`, `EmployeeController`, `MasterController`, `ModuleController` (parameter `sort`, status/filter dengan koma, `search`).

### Status semua daftar berpaging (07-12-2026, malam)

| Layar | Paging server |
|---|---|
| Transaksi (11 jenis + New Employee) | ✅ |
| Personal Data Center | ✅ |
| Daftar master (menu list) | ✅ (kecuali yang punya tab/filter field) |
| Modul generik (Medical Process/Request, Business Trip, Training, IDP, Recruitment Request/Vacancy, dll.) | ✅ 50 per halaman |
| Offboarding Clearance, Exit Interview | ✅ |
| Generate Leave, Medical Generate (saldo) | ✅ 50 per halaman (sebelumnya hanya 500 pertama) |
| Hasil payroll per run | ✅ sudah dari dulu |
| Attendance (upload/hasil) | ✅ sudah dari dulu |
| Audit Log | ✅ sudah dari dulu (100 per muat) |
| Recruitment Process (kanban), Dashboard | ✅ hanya kandidat yang tampil (pool In Process; Dashboard + Applicants), disaring server setelah dibuka (`where[pool]`) |
| Candidate Database | ✅ sudah dari dulu (portal kandidat, paging server) |
| Contract Letter | ✅ 50 per halaman; cari nama/kode kandidat di isi surat (server) |
| Accommodation & Transport | ✅ hanya status tab yang dibuka (Approved / Closed), disaring server |
| Business Trip Purchase Report | ✅ hanya pembelian di periode (purchase date), disaring server (`where[purchase_date]=a..b`) |
| Personal Data Change | ✅ 50 per halaman, jumlah per tab dari server, cari nomor/NIK/nama |
| User Management | ❌ tidak perlu: hanya user HRIS (3200 dan 3300 masing-masing 1 user) |
| Setup kecil (Exit Clearance/Interview Setup, THR Setup) | ❌ tidak perlu (data konfigurasi) |
| Laporan, Loan Elimination, BPJS/PPh per periode | ❌ per periode, dihitung server untuk semua karyawan |

**Backend baru:** `GET modules/records?where[field]=a,b` (salah satu nilai) atau `where[field]=a..b` (rentang). Isi modul terenkripsi, jadi server membuka per 1.000 baris lalu menyaring. Hanya field milik modul itu yang diterima; field lain diabaikan.

**Cari di modul tanpa karyawan** (Contract Letter, kandidat, setup THR/Exit, dll.): `search` mencari di isi field yang sudah dibuka server. Sebelumnya pencarian di modul ini selalu kosong karena hanya mencari NIK/nama karyawan.

### Layar yang masih membaca atau menggambar semua data (09-12-2026, port 3300)

| Layar | Sebelum | Sesudah | Perbaikan |
|---|---|---|---|
| Daftar master (Organization - Job Title, Organization - Location, Job Title, Organization, City, Education Institution) | Semua halaman master dibaca ulang saat dibuka (Job Title: 43 request, 2,9 MB) | 1 request, 7–10 KB | Daftar berpaging hanya membaca halamannya lagi; master lengkap untuk dropdown tetap dari awal login dan setelah simpan (`39-hris-server.js`) |
| PCN | `salaries?date=` gaji semua karyawan, 452 KB | 1 request | Panggilan sisa `xSal(TODAY)` dihapus; kolom gaji memakai paket per baris di halaman (`48-hris-paging.js`) |
| C&B Diary Log | Sampai 2.000 log (10 request, 1,8 MB) | 1 request, 15 KB | Server: `audit-logs?page=&actions=&search=&search_routes=`; Excel membaca semua saat diklik. Tombol Next sebelumnya tidak jalan (nama aksi `xdpg` bentrok dengan Personal Data Change) |
| Reminders | Semua reminder, 425 KB | 1 request, 10 KB | Server: `reminders?page=&limit=&kind=&due=&search=`, jumlah per jenis dan overdue dari server; Excel membaca semua |
| Loan Elimination | 3.005 pinjaman, 1,1 MB, 7 dtk, 3.005 baris digambar | 1 request, 9 KB, 0,2 dtk, 25 baris | Server: `payroll/loans?page=&limit=&search=` (saldo hanya dihitung untuk halaman itu) |
| WLKP Report | 1.775 baris digambar | 25 baris per halaman, tetap di bawah judul perusahaan/lokasi | Paging di browser (data dihitung server); Excel semua |
| Exit Analysis | Tabel By organization 223 baris | 25 per halaman (juga By job level, Termination reason) | Paging di browser; Excel semua |
| KPP Master | 204 baris | 25 per halaman | Paging di browser (`src/37zb-pph.js`) |
| Salary by Schedule, Other Income & Deduction, Termination Policy | Diukur lambat (98 / 67 / 80 dtk) | 0,3–0,6 dtk, 1–2 request | Tidak bisa diulang: layar sudah berpaging. Waktu tunggu itu adalah antrean di belakang request layar lain (pembacaan ulang master di atas) |

Total, angka per status dan hasil cari sama dengan cara lama (dicek: Reminders 1.075 / overdue 821, C&B Diary 1.758, Loan 3.005).

# QA dampak kode rekan UAT A5 ke modul kita (19-12-2026)

| Hal | Hasil |
|---|---|
| Kode rekan | backend `6085dd4` (17 commit), frontend `2b18a6d` (16 commit), hris-ess-recruitment tidak ada yang baru |
| Bentrok git | tidak ada |
| Migration | 1: `2026_12_19_000500_attendance_log_direction` (`attendance_logs.direction`, boleh kosong); sudah dijalankan di lokal, backup lebih dulu |
| Modul kita yang terganggu | 2, sudah diperbaiki di file kita |
| Skema DB dari kita | tidak berubah |

## Perbaikan (Sebelum -> Sesudah)

1. **Medical Template (`104-hris-med-config.js`)**
   - Sebelum: layar baru Mass Termination (`245`) memakai nama aksi yang sama (`mtopen`, `mtedit`, `mtsave`, `mtact`) dan dimuat sesudahnya, jadi tombol Edit, pilihan kriteria, Save, dan Activate/Deactivate Medical Template menjalankan kode Mass Termination.
   - Sesudah: nama aksi kita diganti `medtplopen`, `medtpledit`, `medtplsave`, `medtplact`. File rekan tidak diubah.
2. **Cek penempatan Offering (`PlacementCheck`)**
   - Sebelum: template PPh 21 dicek dari perusahaan saja. Rekan menambah aturan per lokasi payroll dan tipe karyawan, jadi Send to VP HR bisa ditolak atau lolos dengan keliru.
   - Sesudah: lokasi payroll dan tipe karyawan ikut dicek; satu tipe yang cocok sudah cukup (sama dengan cek KPP/BPJS).

## Test

- phpunit: 17 file modul kita dan file yang disentuh rekan, semua OK (termasuk `PlacementCheckTest` 6). Aturan PPh per lokasi/tipe belum punya test khusus di `PlacementCheckTest`.
- Layar (uatadmin, 3390): 94 menu modul kita + terminasi dan PTKP dibuka satu per satu, tanpa error JavaScript atau pesan gagal. Hanya dibuka, tombolnya tidak dicoba semua.
- Medical Template: Edit dan daftar pilihan Location terbuka benar; Save dan Activate/Deactivate tidak ditekan.

## Observasi (belum diubah)

- Template BPJS TK dan BPJS Kesehatan kini punya Members milik rekan, sedangkan C&B Proposal masih membaca C&B Proposal Settings milik kita. Selama isinya sama tidak ada beda; bila beda, angka di proposal bisa berbeda dari payroll.
- Laporan mesin absen (tanpa IN/OUT) tetap memakai tap pertama dan terakhir.

## Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada field atau endpoint baru dari kita. Nama aksi frontend Medical Template berubah seperti di atas.
- Kode `PlacementCheck` tidak berubah (`pph`); teks pesannya kini menyebut lokasi payroll.

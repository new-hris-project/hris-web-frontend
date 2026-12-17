# QA: sumber atasan di Exit Clearance dan Face Card (16-12-2026)

Laporan rekan: "Jembatan login mencari tabel `mst_biodata`, padahal tabel itu tidak ada di `hr_access_api`."

| Hal | Hasil |
|---|---|
| Repo | `hris-backend` saja |
| Skema database / `.env` | Tidak berubah |
| Mobile ESS, api-ess | Tidak berubah |

## Sebelum → Sesudah

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Exit Clearance (`DirectSuperior`) | Atasan 1 dari `employees.manager_employee_id`. Atasan 2 dicari di `mst_biodata` lewat koneksi login: query gagal, hasil kosong | Atasan 1 dan atasan dari atasan 1, keduanya dari `employees`; sama dengan `superior_1` / `superior_2` API v1 |
| Face Card (`EssFaceCard`) | Bawahan dari `employees`, ditambah pencarian `mst_biodata` yang selalu gagal | Bawahan dari `employees` saja |

## Hasil test

| Test | Hasil |
|---|---|
| Karyawan aktif yang atasan 1-nya dikenali | 189 → 189 |
| Karyawan aktif yang atasan 2-nya dikenali (177 punya atasan 2) | 0 → 177 |
| Nama atasan di form, semua karyawan aktif | Sama |
| Daftar orang di Face Card, semua karyawan aktif | Sama |
| API ESS `offboarding/tasks`, clearance WAHYU: RINA (atasan 1) dan EKO (atasan 2) | Keduanya mendapat "Serah Terima Dengan Atasan Langsung" |
| Peringatan "superiors cannot be read" di log sesudah perbaikan | Tidak muncul lagi |
| `OffboardingTest` 7, `EssFaceCardTest` 1, `ApiVersionOneTest` 12 | Lolos |

Submit dan konfirmasi clearance tidak dicoba pada data WAHYU; alurnya diuji di `OffboardingTest`.

## Observasi

- 3 karyawan aktif di data lokal belum punya atasan di HRIS, jadi tetap tampil tanpa atasan. Isi Report To di HRIS.

## Perubahan field & kontrak data (untuk developer / AI)

- Config `hris_bridge.superiors_table` dan env `HRIS_BRIDGE_SUPERIORS_TABLE` dihapus. Env itu boleh dibuang bila ada.
- `DirectSuperior::ess()` dihapus. `is()`, `name()`, `forget()` tetap.
- `EssFaceCard::essTeam()` dihapus.
- Endpoint dan bentuk respons tidak berubah.

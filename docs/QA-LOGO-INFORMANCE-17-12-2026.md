# QA logo dan tulisan Informance (17-12-2026)

Permintaan pengguna: buat logo Informance, dan ganti warna tulisan INFORMANCE karena kurang terlihat.

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Logo bila perusahaan belum mengunggah logo (menu, layar Company Logo) | Huruf "i" di kotak ungu | Logo Informance: huruf "i" sekaligus grafik naik |
| Tulisan INFORMANCE di menu | Gradasi ungu ke merah muda | Nila tua `#312E81`, satu warna |
| Halaman login | Huruf "i" | Logo Informance (kotak putih di panel ungu, kotak nila di layar sempit) |

Logo yang diunggah perusahaan di System Manager › Company Logo tetap menggantikan logo Informance di menu.

## Hasil test

| Uji | Hasil |
|---|---|
| Menu (om.uji) dan layar Company Logo mode Edit (uatadmin) | Logo dan warna baru tampil |
| Perusahaan punya logo, lalu dikosongkan | Logo perusahaan tampil, lalu kembali ke logo Informance |
| Halaman login lebar 1200 dan 420 | Logo tampil, tidak ada yang diblokir aturan keamanan halaman |
| `BrandTest` backend | 1 lolos |

Observasi: halaman login (`server-ui/`) tidak menampilkan logo perusahaan yang diunggah. Sudah begitu sebelum perubahan ini.

## Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada perubahan field, endpoint, validasi, atau skema database.
- File milik tim System yang diubah: `prototype/server/62-hris-brand.js` (`INFLOGO`, `brandImg`, class `br62i`), `server-ui/app.js` (`logo()`), `server-ui/app.css`.
- Sumber logo: `docs/logo/informance.svg`. Bila diubah, samakan `INFLOGO` dan `logo()`.
- Data lokal tim Evan: logo unggahan (gambar pantai) dikosongkan lewat API supaya logo baru tampil. Di server lain, hapus logo di menu Company Logo bila ingin memakai logo Informance.

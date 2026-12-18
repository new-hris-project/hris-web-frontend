# QA Organization Structure: tombol Org Chart layar penuh (18-12-2026)

Permintaan pengguna: satu tombol di Organization Structure untuk melihat struktur dalam bentuk org chart layar penuh.

| # | Sebelum | Sesudah |
|---|---|---|
| 1 | Struktur hanya tampil sebagai daftar bertingkat | Tombol **Org Chart** di kanan atas. Ada posisi yang dipilih = posisi itu beserta bawahannya; tidak ada = seluruh struktur |
| 2 | Saat halaman baru dibuka, panel kanan kosong tanpa petunjuk (`xp().sel` awalnya `{}`) | Petunjuk "Choose a position…" tampil |

Isi layar: kartu per posisi (grup level, nama, "x of y filled", nama + NIK, jumlah vacant; kartu kuning = belum ada pegawai), garis atasan-bawahan (putus-putus = coordinated), buka/tutup cabang, Collapse all / Expand all, zoom (tombol atau Ctrl + scroll), Fit, geser dengan mouse, Close / Esc. Posisi tanpa atasan dan tanpa bawahan dikumpulkan di bawah bagan, tidak dibuang.

## Matriks test (layar 3390, user org.uji hanya lihat)

| Kasus | Hasil |
|---|---|
| Regional Head: 14 posisi, garis sesuai `id_parent` | OK |
| Seluruh struktur: 203 posisi unik = data, 14 garis, 0 kartu bertumpuk | OK |
| Tutup/buka cabang (14 → 6 → 14), Collapse all, Expand all | OK |
| Zoom, Fit (semua muat), geser dengan mouse, Ctrl + scroll | OK |
| Esc dan Close: kembali ke halaman, fokus ke tombol | OK |
| Bagan tetap ada saat halaman digambar ulang | OK |
| Mode layar penuh browser | Panel uji menolak izinnya (bagan tetap menutup seluruh jendela); penutupan saat keluar dari mode itu hanya diuji dengan simulasi |

## Skema DB

Tidak berubah.

## Perubahan field & kontrak data (untuk developer / AI)

- Tidak ada perubahan API; memakai data `GET organization/struktur_organisasi` yang sudah dimuat halaman.
- `prototype/server/106-hris-org.js`: aksi baru `ACT.orgfull`, kelas CSS `.ofc*`. Bagan digambar di luar `#root`.

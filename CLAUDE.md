# hris-web-frontend (branch `full-api`)

Dibaca oleh AI kedua tim.

**Sesudah `git pull`, baca dulu catatan perubahan di repo `hris-backend` (branch `full-api`):**

1. `hris-backend/CLAUDE.md`: kotak "SESUDAH `git pull`" di paling atas, lalu bagian 9 dari entri tanggal terbaru. Isinya apa yang berubah, keputusan, dan bagian yang perlu dikerjakan tiap tim.
2. `hris-backend/docs/PENAMBAHAN-FIELD-TIM-EVAN.md`: kolom dan tabel baru, file SQL, dan cara mengecek yang belum dijalankan.
3. `hris-backend/docs/TANYA-JAWAB-TIM.md`: pertanyaan antar tim. Jawab yang **Terbuka** untuk tim Anda. **Bila ada yang mau ditanyakan ke tim lain, catat di file itu**, lalu commit dan push.

Ketiga repo (`hris-backend`, `hris-web-frontend`, `hris-ess-recruitment`) ditarik bersama, karena perubahannya saling bergantung. Bila folder `hris-backend` tidak ada di komputer ini, tanyakan letaknya ke pengguna.

Di repo ini:
- Detail tiap perubahan: `docs/QA-<MODUL>-<tanggal>.md`, bagian "Perubahan field & kontrak data".
- Sesudah mengubah atau menarik `prototype/`, build ulang dengan `node scripts/build-hris-server.mjs`, lalu muat ulang halaman.

# Star Catcher - Rasendriya

Game HTML5 Canvas sederhana: tangkap bintang emas dan hindari meteor dalam 60 detik.

## Mainkan Online
- **GitHub Pages (HTML5):** https://rasendriya-2a7.github.io/StarCatcher/
- **Repository (HTML5):** https://github.com/rasendriya-2a7/StarCatcher
- **Repository Bonus (Unity Web):** https://github.com/rasendriya-2a7/StarCatcherUnity

## Fitur Tambahan dari Game Awal
- Judul kustom **Star Catcher - Rasendriya** dan skor bintang digandakan (`starScore: 20`).
- **High Score persisten (`localStorage`)** — ditampilkan di HUD (`Rekor`) dan layar selesai (`Rekor baru!`).
- **Efek suara Web Audio API** tanpa file eksternal (suara tangkap bintang, tabrak meteor, dan rekor baru) lengkap dengan tombol **Suara ON/OFF**.
- **Efek partikel percikan** saat menangkap bintang emas atau terkena meteor.
- **Tiga mode permainan berbasis branch** (`easy-mode`, `boss-mode`, dan `master`).

## Kontrol & Aturan (`master`)
- Gerak kiri/kanan: tombol panah `←` / `→`, `A` / `D`, atau tombol `◀ Kiri` / `Kanan ▶` di layar
- Mulai ulang: `Enter` atau tombol **Mulai ulang**
- Suara: tombol **Suara: ON/OFF** di bilah HUD
- Durasi: 60 detik, Nyawa: 3, Skor bintang: +20 poin

## Branch Tersedia
- `master` — versi standar yang ditayangkan di GitHub Pages (telah di-merge dari `feature/high-score-sound`)
- `feature/high-score-sound` — fitur high score `localStorage`, efek suara Web Audio API, partikel, dan pembaruan README
- `easy-mode` — meteor lebih jarang (`0.12`) dan pemain lebih cepat (`520`)
- `boss-mode` — tantangan cepat 30 detik dengan meteor lebih sering (`0.40`)
- `demo-mode` — branch latihan dari `boss-mode`

# Apex Pyramid Football Director (v2 — IndexedDB & Editable Names)

Aplikasi simulasi manajemen sepak bola **Modular HTML** dengan **16 file JavaScript terpisah**, penyimpanan **IndexedDB** untuk skala **10 Tier (`1.800 klub` lintas 36 zona, masing-masing 50 klub)**, **Turnamen Shield** ala MLS untuk kuota promosi/degradasi **6 klub**, **Pembangkit Liga Fiksi** berbasis **26 rumpun toponomik budaya**, serta fitur **Edit Nama Klub & Pemain** langsung dari antarmuka.

## Pembaruan pada Versi Ini (v2)
- **Penyimpanan IndexedDB (`ApexPyramidDirectorDB`):** Menggantikan batas kecil `LocalStorage` agar seluruh data 1.800 klub dan ~44.000 pemain tersimpan penuh dan terisolasi per `leagueId`.
- **Edit Nama Klub & Pemain:**
  - Klik ikon **✎** di kartu klub aktif (sidebar), pada baris klasemen (**Menu 21**), atau lewat form di **Menu 19 (Fasilitas & Stadion)** untuk mengubah nama klub dan stadion secara otomatis.
  - Klik tombol **Detail / Edit** pada pemain di **Menu 6 (Tim Utama)**, **Menu 8 (Akademi)**, atau **Menu 11 (Pencarian Pemain)** untuk mengubah nama pemain.
  - Setiap perubahan nama otomatis tersimpan ke **IndexedDB** dan ikut terekspor saat Anda mengunduh file `.json` liga terpadu.

## Cara Menjalankan
1. **VS Code Live Server:** Klik kanan `index.html` -> *Open with Live Server*.
2. **Python:** Jalankan `python -m http.server 8000` di folder proyek, lalu buka `http://localhost:8000`.
3. **GitHub Pages:** Ekstrak ZIP dan unggah seluruh isi folder ke repository GitHub, lalu aktifkan *Settings -> Pages*.

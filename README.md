# Cari Perbedaannya

Isi folder:
- index.html : halaman utama
- style.css  : tampilan
- script.js  : logika permainan, suara, dan efek
- gambar.jpg : gambar permainan (ganti dengan gambar lain jika perlu)

## Cara menjalankan di VS Code
1. File > Open Folder, pilih folder ini.
2. Pasang ekstensi "Live Server" (Ritwick Dey), klik kanan index.html, pilih "Open with Live Server".
   (Atau cukup buka index.html langsung di browser.)

## Mengubah area klik
Di script.js, array `H` berisi [x, y, radius-x, radius-y] tiap perbedaan, dihitung pada panel atas
dengan ukuran gambar 1162 x 1122. `OFF` (570) adalah jarak panel bawah dari panel atas.

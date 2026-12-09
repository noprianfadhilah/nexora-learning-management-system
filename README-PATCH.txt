NEXORA - PATCH RESPONSIVE

Isi ZIP:
- TeacherSidebar.tsx: menambahkan drawer navigasi untuk HP, tombol buka/tutup, overlay, dan tutup saat pindah halaman.
- Halaman siswa yang memakai margin lg:ml-64/lg:ml-72 disesuaikan agar offset sidebar desktop mulai breakpoint md, sama dengan sidebar siswa.

Cara menerapkan:
1. Ekstrak ZIP ini di folder project NEXORA (folder yang berisi package.json).
2. Izinkan Windows menggabungkan folder src dan menimpa file yang sama.
3. Jalankan npm run build untuk memeriksa hasil.
4. Jika build berhasil, commit dan push perubahan.

Catatan:
Patch ini mempertahankan logika data dan fitur. Ini adalah perbaikan bersama untuk navigasi/sidebar dan offset layout; tetap perlu diuji pada halaman-halaman di HP.

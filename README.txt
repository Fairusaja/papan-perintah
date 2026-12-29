PAPAN PERINTAH — UI UPDATE

Isi paket:
- style.css : stylesheet redesign baru.
- script.js : salinan script.js yang diberikan, tidak diubah.

Cara menerapkan:
1. Buat commit/backup terlebih dahulu di GitHub.
2. Ganti file style.css di repository dengan style.css dari paket ini.
3. Biarkan script.js dan index.html tetap seperti semula.
4. Commit perubahan, lalu buka website dan lakukan hard refresh.

Catatan:
Redesign ini mengubah CSS saja untuk menghindari perubahan pada perhitungan,
penyimpanan, pencarian, favorit, riwayat, tabel periodik, dan interaksi JavaScript.

Validasi yang dilakukan:
- CSS diperiksa dengan parser; tidak ditemukan kesalahan sintaks.
- script.js diperiksa dengan node --check; tidak ditemukan kesalahan sintaks.
- Preview browser otomatis di lingkungan kerja tidak berhasil dijalankan, jadi
  tampilan akhir tetap perlu diperiksa di browser perangkat setelah diterapkan.

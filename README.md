# Portfolio Website - Danish Ubaidillah Ramadhan

Portofolio profesional dan responsif untuk Danish Ubaidillah Ramadhan, seorang Software Developer dengan spesialisasi Full-Stack Development.

## Fitur Utama

- **Responsif & Modern**: Tampilan optimal di semua perangkat (mobile, tablet, desktop)
- **Dark/Light Mode**: Toggle tema gelap/terang dengan preferensi tersimpan
- **Single Page Application**: Navigasi smooth scroll antar section
- **Form Kontak**: Formulir kontak yang mengirim email langsung ke urneizzhe@gmail.com
- **Proyek Interaktif**: Filter proyek berdasarkan teknologi dan tombol "Read More"
- **Animasi**: Animasi subtle pada scroll dan hover effects
- **SEO Friendly**: Struktur HTML semantik dan meta tags
- **Aksesibilitas**: Memenuhi standar aksesibilitas web (keyboard navigation, contrast ratio)

## Struktur File

## Mengelola konten (Projects & Experience)

Data project dan experience ada di `data.js` dan di-render oleh `assets/render.js`.

- Buka `/admin.html` untuk tambah / edit / hapus / urutkan item (4 bahasa, upload gambar).
- Klik **Simpan & Publish** untuk commit `data.js` ke GitHub (butuh fine-grained token, lihat tab Pengaturan).
- Tanpa token: edit lalu **Unduh data.js** dan timpa file `data.js` di repo.
- Beranda menampilkan N item teratas, sisanya ada di `projects.html` dan `experience.html`.

CSS: `assets/site.css`, terjemahan: `assets/i18n.js`, animasi: `assets/motion.js`.

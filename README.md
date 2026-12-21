
# Sunday Cafe Management

Milestone 1 Proyek UAS Pemrograman Web  
Kelompok 7

## 1. Identitas Tim

| Nama Lengkap | NIM |
|---|---|
| Ardelia Naenda Ahmadi | 42530022 |
| Ladhisya Izyafa Faiqatuzihni | 42530032 |
| Komang Widya Paramitha | 42530005 |
| Diandra Maharani | 42530031 |
| Sendhy Nabila Pramesty | 42530011 |

## 2. Pembagian Modul Frontend

| Anggota | Modul | File JavaScript | Fitur |
|---|---|---|---|
| Ardelia | Kategori | `public/js/modul-kategori.js` | Custom Modal, Toast, Event Delegation, Live Search, Regex, dan Anti-XSS |
| Ladhisya | Menu | `public/js/modul-menu.js` | Custom Modal, Toast, Event Delegation, Live Search, Regex, Anti-XSS |
| Widya | Meja | `public/js/modul-meja.js` | Custom Modal, Toast, Event Delegation, Live Search, penghitung data, Regex, Anti-XSS |
| Diandra | Pelanggan | `public/js/modul-pelanggan.js` | Custom Modal, Toast, Event Delegation, Live Search, Regex, Anti-XSS |
| Sendhy | Pesanan | `public/js/modul-pesanan.js`, `public/js/modul-pesanan-form.js` | Custom Modal, Toast, Event Delegation, Live Search, subtotal real-time, Regex, Anti-XSS |

## 3. Panduan Instalasi Lokal

1. Clone repository.

   ```bash
   git clone https://github.com/ardelianaenda/pemweb-uas-kelompok-7.git
   cd pemweb-uas-kelompok-7
   ```

2. Instal dependency.

   ```bash
   npm install
   ```

3. Salin `.env.example` menjadi `.env` jika belum tersedia,
   kemudian sesuaikan konfigurasi MySQL lokal.

4. Impor `database.sql` ke MySQL apabila database belum tersedia.

5. Jalankan aplikasi.

   ```bash
   npm run dev
   ```

6. Buka http://localhost:3000 pada browser.

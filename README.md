# Sunday Cafe Management

Milestone 1 dan Milestone 2 Proyek UAS Pemrograman Web  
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

3. Salin `.env.example` menjadi `.env` jika belum tersedia, kemudian sesuaikan konfigurasi MySQL lokal.

4. Impor `database.sql` ke MySQL apabila database belum tersedia.

5. Jalankan aplikasi.

   ```bash
   npm run dev
   ```

6. Buka http://localhost:3000 pada browser.


## 4. Dokumentasi REST API — Milestone 2

### Pembagian Modul

| Penanggung Jawab | NIM | Base URL |
|---|---|---|
| Ardelia Naenda Ahmadi | 42530022 | `/api/kategori` |
| Ladhisya Izyafa Faiqatuzihni | 42530032 | `/api/menu` |
| Komang Widya Paramitha | 42530005 | `/api/meja` |
| Diandra Maharani | 42530031 | `/api/pelanggan` |
| Sendhy Nabila Pramesty | 42530011 | `/api/pesanan` |

### Endpoint REST API

Endpoint berikut berlaku untuk setiap Base URL.

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/{modul}` | Mengambil seluruh data |
| GET | `/api/{modul}?q=keyword` | Mencari data |
| GET | `/api/{modul}/:id` | Mengambil detail data |
| POST | `/api/{modul}` | Menambahkan data |
| PUT | `/api/{modul}/:id` | Memperbarui data |
| DELETE | `/api/{modul}/:id` | Menghapus data |
| GET | `/api/pesanan/options` | Mengambil pilihan menu, pelanggan, dan meja |

### Contoh Request Body POST dan PUT

Content-Type: application/json

**Kategori**
```json
{
  "nama": "Makanan Ringan",
  "deskripsi": "Makanan pendamping"
}
```

**Menu**
```json
{
  "nama": "Matcha Latte",
  "kategori_id": 2,
  "harga": 22000,
  "stok": 15,
  "gambar": "/images/matcha-latte.jpg"
}
```

**Meja**
```json
{
  "nomor_meja": "A1",
  "kapasitas": 4,
  "status": "tersedia"
}
```

**Pelanggan**
```json
{
  "nama": "Dean Testing",
  "no_hp": "081234567899"
}
```

**Pesanan**
```json
{
  "menu_id": 1,
  "pelanggan_id": 1,
  "meja_id": 1,
  "jumlah": 2,
  "status": "baru"
}
```

### Contoh Response JSON

GET `/api/kategori` — 200 OK

```json
{
  "sukses": true,
  "pesan": "Data kategori berhasil dimuat.",
  "total": 0,
  "data": []
}
```

POST `/api/pesanan` — 400 Bad Request

```json
{
  "sukses": false,
  "pesan": "Data pesanan tidak valid."
}
```

### HTTP Status Code

- 200: Permintaan berhasil.
- 201: Data berhasil ditambahkan.
- 400: Input tidak valid.
- 404: Data tidak ditemukan.
- 409: Konflik relasi data.
- 500: Kesalahan server.

### Implementasi Frontend

- Fetch API menggunakan async/await dan try-catch.
- CRUD tanpa full-page reload.
- Idle, Loading, Success, Empty, dan Error State.
- Dynamic DOM rendering, validasi input, dan penanganan error.

## 5. Public REST API

- API: Open-Meteo
- URL: https://api.open-meteo.com/v1/forecast
- Fungsi: Menampilkan informasi cuaca Denpasar pada dashboard Sunday Cafe sebagai informasi pendukung bagi pengunjung.
- Integrasi: Direct Fetch menggunakan async/await.
- Penanganan: Loading, error, retry, dan rendering DOM tanpa reload halaman.

## 6. Pengujian

- REST API: Thunder Client atau Postman.
- Fetch API: Chrome DevTools pada tab Network (Fetch/XHR).
- Pengujian CRUD, validasi input, UI states, dan penanganan network error.

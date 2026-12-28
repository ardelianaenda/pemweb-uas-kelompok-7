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

### 4.1 Modul Pelanggan

- Penanggung jawab: Diandra Maharani
- NIM: 42530031
- Branch: `feature/api-pelanggan-dean`
- Base URL: `/api/pelanggan`

#### Endpoint REST API

| Method | Endpoint | Keterangan | Status HTTP |
|---|---|---|---|
| GET | `/api/pelanggan` | Mengambil seluruh data pelanggan | 200, 500 |
| GET | `/api/pelanggan?q=Dhea` | Mencari nama atau nomor HP | 200, 500 |
| GET | `/api/pelanggan/:id` | Mengambil detail pelanggan | 200, 404, 500 |
| POST | `/api/pelanggan` | Menambahkan pelanggan | 201, 400, 500 |
| PUT | `/api/pelanggan/:id` | Memperbarui pelanggan | 200, 400, 404, 500 |
| DELETE | `/api/pelanggan/:id` | Menghapus pelanggan | 200, 404, 500 |

#### Contoh Request Body (POST dan PUT)

Content-Type: application/json

```json
{
  "nama": "Dean Testing",
  "no_hp": "081234567899"
}
```

#### Contoh Response GET (200 OK)

```json
{
  "sukses": true,
  "pesan": "Data pelanggan berhasil dimuat.",
  "total": 0,
  "data": []
}
```

#### Contoh Response POST (201 Created)

```json
{
  "sukses": true,
  "pesan": "Pelanggan berhasil ditambahkan.",
  "total": 1,
  "insertId": 7,
  "data": {
    "id": 7,
    "nama": "Dean Testing",
    "no_hp": "081234567899"
  }
}
```

#### Contoh Response PUT (200 OK)

```json
{
  "sukses": true,
  "pesan": "Pelanggan berhasil diperbarui.",
  "total": 1,
  "data": {
    "id": 7,
    "nama": "Dean Testing Edit",
    "no_hp": "081234567888"
  }
}
```

#### Contoh Response DELETE (200 OK)

```json
{
  "sukses": true,
  "pesan": "Pelanggan berhasil dihapus.",
  "total": 1,
  "data": {
    "id": 7
  }
}
```

#### Contoh Response Error (400 Bad Request)

```json
{
  "sukses": false,
  "pesan": "Nama harus 2-100 karakter yang valid dan nomor HP harus diawali 08 dengan panjang 10-15 digit."
}
```

#### Contoh Response Error (404 Not Found)

```json
{
  "sukses": false,
  "pesan": "Pelanggan tidak ditemukan."
}
```

#### Implementasi Frontend

- Fetch API menggunakan async/await.
- CRUD dan live search tanpa reload halaman.
- Lima UI states: Idle, Loading, Success, Empty, dan Error.
- Tombol Retry ketika request gagal.
- Custom modal dan toast notification.
- Event delegation menggunakan closest().
- Rendering DOM menggunakan DocumentFragment, textContent, dan replaceChildren().
- Validasi regex secara real-time.
- Pencegahan double submit.
- Debounce dan AbortController pada pencarian.

#### Keamanan dan Pengujian

- Parameterized query untuk mencegah SQL Injection.
- Validasi input pada frontend dan backend.
- Penggunaan textContent untuk mencegah eksekusi HTML.
- Pengujian REST API menggunakan Postman.
- Pengujian Fetch API menggunakan Chrome DevTools pada tab Network (Fetch/XHR).

#### File Implementasi

- `app.js`
- `models/pelangganModel.js`
- `controllers/pelangganApiController.js`
- `routes/pelangganApiRoutes.js`
- `views/pelanggan/index.ejs`
- `public/js/modul-pelanggan-api.js`
- `public/css/pelanggan-api.css`

### 4.2 Modul Menu

- Penanggung jawab: Ladhisya Izyafa Faiqatuzihni
- NIM: 42530032
- Branch: `feature/api-menu-disya`
- Base URL: `/api/menu`

#### Endpoint REST API

| Method | Endpoint | Fungsi | Status Sukses |
|---|---|---|---|
| GET | `/api/menu` | Menampilkan daftar menu | 200 |
| GET | `/api/menu?q=matcha` | Pencarian menu | 200 |
| GET | `/api/menu/:id` | Menampilkan detail menu | 200 |
| POST | `/api/menu` | Menambahkan menu | 201 |
| PUT | `/api/menu/:id` | Memperbarui menu | 200 |
| DELETE | `/api/menu/:id` | Menghapus menu | 200 |

#### Contoh Request Body POST dan PUT

```json
{
  "nama": "Matcha Latte",
  "kategori_id": 2,
  "harga": 22000,
  "stok": 15,
  "gambar": "/images/matcha-latte.jpg"
}
```

#### Contoh Response JSON

```json
{
  "sukses": true,
  "pesan": "Data menu berhasil dimuat.",
  "total": 1,
  "data": [
    {
      "id": 7,
      "nama": "Matcha Latte",
      "kategori_id": 2,
      "harga": "22000.00",
      "stok": 15,
      "gambar": "/images/matcha-latte.jpg"
    }
  ]
}
```

#### HTTP Status Code

- 200: Permintaan berhasil.
- 201: Data berhasil ditambahkan.
- 400: Data input tidak valid.
- 404: ID tidak valid atau data tidak ditemukan.
- 409: Menu masih digunakan pada pesanan.
- 500: Kesalahan internal server.

#### Implementasi Frontend

- Fetch API menggunakan async/await dan try-catch-finally.
- CRUD dan Live Search tanpa full-page reload.
- Idle, Loading, Success, Empty, dan Error State.
- Tombol Retry dan pencegahan double-submit.
- Custom Modal, Toast Notification, dan Event Delegation.
- Validasi Regex secara real-time.
- Rendering DOM menggunakan DocumentFragment, replaceChildren(), dan textContent.

#### Keamanan

- Prepared Statements menggunakan parameter SQL (?).
- Validasi input pada frontend dan backend.
- Penggunaan textContent untuk rendering data dinamis.
- Respons error tidak membocorkan detail query SQL.

#### File Implementasi

- `controllers/menuApiController.js`
- `models/menuModel.js`
- `routes/menuApiRoutes.js`
- `public/js/modul-menu-api.js`
- `public/css/menu-api.css`
- `views/menu/index.ejs`
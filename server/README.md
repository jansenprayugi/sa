# JSONut API

Node.js + Express + SQLite API untuk aplikasi mobile dan Web Admin.

## Menjalankan server

1. Salin `.env.example` menjadi `.env`.
2. Isi `JWT_SECRET` dengan secret acak yang panjang (minimal 32 karakter). Jangan commit file `.env`.
3. Jalankan `npm install`, lalu `npm start`.
4. Web Admin berjalan dengan `VITE_API_BASE_URL` yang mengarah ke server API.

## Autentikasi

Semua endpoint admin mengharuskan header `Authorization: Bearer <token>`.
- `POST /api/users/login` — login admin.
- `POST /api/users/customer-login` — login pelanggan untuk aplikasi mobile.
- `POST /api/users` — registrasi pelanggan (role selalu `pelanggan`).
- `POST /api/users/logout` — logout dan pencabutan token.

Katalog produk `GET /api/products` tetap publik untuk aplikasi mobile. Perubahan produk memerlukan token admin. Endpoint pengguna, transaksi, detail transaksi, dan pengelolaan pesanan dilindungi autentikasi dan role.

## Alur pesanan pelanggan

Pelanggan yang sudah login mengirim:
`POST /api/orders` dengan body JSON `{"items":[{"product_id":1,"quantity":2}]}`.
Harga dan total dihitung dari database server; jangan mengirim harga dari perangkat.
- `GET /api/orders/my` — riwayat pesanan pelanggan.
- `PATCH /api/orders/:id/cancel` — membatalkan pesanan milik sendiri yang masih `diproses`.
- Admin melihat pesanan di menu Transaksi Web Admin melalui `GET /api/orders`.
- Admin mengonversi pesanan menjadi transaksi melalui `POST /api/orders/:id/convert` dengan `{"payment_method":"qris"}`. Stok dikurangi secara atomik dan konversi ganda ditolak.

## Transaksi offline

Web Admin membuat transaksi offline melalui `POST /api/transactions/offline` dengan body:
`{"payment_method":"tunai","items":[{"product_id":1,"quantity":2}]}`.
Harga dihitung dari database dan stok diperiksa serta dikurangi dalam transaksi database.

Status transaksi yang digunakan: `diproses`, `selesai`, dan `dibatalkan`.

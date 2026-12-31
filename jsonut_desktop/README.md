# JSONut Desktop POS

Aplikasi kasir desktop JSONut menggunakan C# Windows Forms dan .NET 10, mengikuti pola project `vehicle-desktop`.

## Fitur
- Login menggunakan akun admin JSONut.
- Mengambil daftar produk dan stok dari REST API.
- Pencarian produk.
- Keranjang belanja dengan tambah/kurangi jumlah dan hapus item.
- Pilihan pembayaran tunai, QRIS, atau transfer.
- Menyimpan transaksi offline melalui `POST /api/transactions/offline`.
- Stok diperbarui oleh server setelah transaksi berhasil.

## Menjalankan
1. Jalankan backend JSONut pada komputer server.
2. Buka `jsonut-desktop.slnx` atau folder ini menggunakan Visual Studio 2026 / .NET 10 SDK.
3. Jalankan project `jsonut-desktop.csproj`.
4. Pada halaman login, isi alamat server (default `http://localhost:3000`), email admin, dan password.
5. Pilih produk, atur jumlah, lalu selesaikan transaksi.

Jika server berjalan di komputer lain pada jaringan lokal, ganti alamat server dengan IP komputer server, misalnya `http://192.168.1.10:3000`.

Desktop POS menggunakan REST API, bukan membuka file SQLite secara langsung. Dengan begitu transaksi kasir dan Mobile/Web Admin tetap menggunakan database serta validasi stok yang sama.

## Catatan
Metode pembayaran dicatat sebagai metode transaksi pada sistem. Aplikasi ini tidak mengintegrasikan payment gateway atau pemindaian QRIS bank.

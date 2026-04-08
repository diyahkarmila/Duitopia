# Proyek Website Pencatatan Keuangan

Struktur file utama:
- login.html
- register.html
- dashboard.html
- firebase.js
- auth.js
- crud.js
- style.css

## Fitur
- Register dan login menggunakan Firebase Authentication
- CRUD transaksi keuangan menggunakan Firebase Realtime Database
- Tampilan modern dengan Bootstrap + CSS custom
- Filter dan pencarian transaksi
- Ringkasan total pemasukan, pengeluaran, dan saldo

## Data yang disimpan
Node `users`:
- uid
- fullName
- email
- createdAt

Node `transactions`:
- userId
- userEmail
- title
- amount
- type
- category
- transactionDate
- paymentMethod
- status
- priority
- location
- note
- createdAt
- updatedAt

## Cara pakai
1. Buat project Firebase
2. Aktifkan Authentication (Email/Password)
3. Aktifkan Realtime Database
4. Isi konfigurasi Firebase di `firebase.js`
5. Buka `register.html` atau `login.html`

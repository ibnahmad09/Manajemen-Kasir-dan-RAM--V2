# Blueprint Migrasi: RAM Sawit HND Jaya (React to Laravel)

Dokumen ini disiapkan untuk membantu AI Assistant melakukan migrasi dari sistem berbasis React/Firebase ke Laravel/SQL.

## 1. Arsitektur Data (SQL Schema)
Konversikan skema NoSQL Firebase ke tabel-tabel relasional berikut:

### Tabel: `users`
- id (UUID/Primary)
- name (string)
- email (string, unique)
- password (hash)
- role (enum: 'super_admin', 'cashier', 'owner')
- status (enum: 'active', 'inactive')

### Tabel: `farmers`
- id (UUID/Primary)
- name (string)
- phone (string, nullable)
- address (text, nullable)
- balance (decimal 15,2) - Saldo hutang/piutang saat ini

### Tabel: `palm_prices`
- id (increment)
- price_per_kg (decimal 10,2)
- effective_date (timestamp)
- created_by (user_id)

### Tabel: `weighing_transactions`
- id (UUID/Primary)
- transaction_number (string, unique) - Format: HND-YYYYMMDD-XXXX
- farmer_id (foreign key)
- gross_weight (decimal 10,2) - Berat Bruto
- tare_weight (decimal 10,2) - Berat Tara
- net_weight (decimal 10,2) - Berat Netto (Bruto - Tara)
- potongan_persen (decimal 5,2) - Persen Potongan (misal 3%)
- weight_after_potongan (decimal 10,2) - Netto - Potongan
- price_per_kg (decimal 10,2) - Harga saat transaksi
- total_payout (decimal 15,2) - (Weight After Potongan * Price)
- cashier_id (foreign key)
- status (enum: 'completed', 'cancelled')
- created_at (timestamp)

### Tabel: `debts`
- id (UUID/Primary)
- farmer_id (foreign key)
- amount (decimal 15,2)
- type (enum: 'loan', 'repayment')
- description (text)
- transaction_id (foreign key, nullable) - Jika bayar hutang lewat potong timbangan
- date (timestamp)

### Tabel: `cash_flows` (Arus Kas Kasir)
- id (UUID/Primary)
- type (enum: 'in', 'out')
- amount (decimal 15,2)
- category (string) - 'weighing', 'operational', 'initial_capital'
- description (text)
- user_id (foreign key)
- date (timestamp)

## 2. Logika Bisnis Utama (Core Logic)
Pastikan AI mengimplementasikan rumus ini di Laravel (Service Layer/Controller):

**Rumus Timbangan:**
1. `Netto = Bruto - Tara`
2. `Potongan (Kg) = Netto * (Persen_Potongan / 100)`
3. `Berat_Bersih = Netto - Potongan`
4. `Total_Bayar = Berat_Bersih * Harga_Per_Kg`

**Logika Hutang:**
- Jika transaksi timbangan melibatkan pembayaran hutang, maka `Total_Bayar` akan dikurangi `Potong_Hutang`.
- Sisa balance di tabel `farmers` harus selalu sinkron dengan riwayat di tabel `debts`.

## 3. Komponen UI (Frontend)
- **Framework:** Direkomendasikan menggunakan **Laravel Inertia.js + React**.
- Mengapa? Karena sebagian besar komponen di `src/pages/` dan `src/components/` bisa digunakan kembali dengan modifikasi minimal pada cara pengambilan data (API).

## 4. Keamanan
- Middleware Laravel untuk membatasi akses URL berdasarkan `role`.
- `super_admin`: Full access.
- `cashier`: Transaksi, Data Petani, Harga.
- `owner`: Laporan Keuangan saja.

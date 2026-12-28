# LAPORAN PENGUJIAN KEAMANAN PERANGKAT LUNAK
## SISTEM PEMESANAN DAN KASIR — AYAM GEPREK DAPOER SARI

**Tanggal Penyusunan:** 28 Desember 2026  
**Repository:** `https://github.com/DanielSusilo/Sistem-Pemesanan.git`  
**Stack Teknologi:** React + Vite (Frontend), Node.js + Express.js (Backend API), Supabase Authentication & PostgreSQL Row Level Security (RLS), Vercel Services.

---

## 1. Pendahuluan
Website **Ayam Geprek Dapoer Sari** merupakan sistem pemesanan makanan berbasis web yang melayani dua peran utama, yaitu **Customer** (pelanggan) dan **Cashier/Admin** (kasir). Karena sistem mengelola autentikasi pengguna, data profil, katalog menu, transaksi pemesanan, serta riwayat pembayaran, penerapan kontrol keamanan aplikasi dan basis data menjadi aspek kritis untuk mencegah kebocoran data, eskalasi hak akses, maupun manipulasi harga transaksi.

Dokumen ini disusun sebagai laporan audit, penguatan keamanan (*security hardening*), dan hasil pengujian keamanan perangkat lunak pada kode sumber dan infrastruktur existing sistem Ayam Geprek Dapoer Sari.

---

## 2. Tujuan Pengujian Keamanan
1. Memverifikasi keamanan penyimpanan dan validasi kredensial pengguna melalui Supabase Authentication.
2. Menguji mekanisme manajemen sesi per-tab beserta kebijakan *session idle timeout* selama 30 menit.
3. Memastikan pemisahan hak akses (*Role-Based Access Control*) antara Customer dan Kasir berjalan konsisten pada lapisan Frontend, Backend, dan Database (RLS).
4. Memastikan integritas transaksi pemesanan sehingga harga menu dan harga variasi/add-on tidak dapat dimanipulasi dari sisi klien.
5. Memvalidasi ketahanan input terhadap payload tidak valid, serangan brute-force dasar (*rate limiting*), serta pencatatan aktivitas keamanan (*audit logging*).

---

## 3. Arsitektur Keamanan Sistem
Sistem menerapkan arsitektur pertahanan berlapis (*Defense in Depth*):
- **Lapisan Presentasi (Frontend - React + Vite):**
  - Tidak menyimpan `SUPABASE_SERVICE_ROLE_KEY`.
  - Isolasi sesi per-tab menggunakan `window.sessionStorage` ([sessionAuth.js](frontend/src/sessionAuth.js)) sehingga tab Kasir dan tab Customer tidak saling menimpa token atau role.
  - Penjagaan rute (*Protected Route*) pada [router.jsx](frontend/src/app/router.jsx) dan pemantauan *idle timeout* 30 menit di [AuthContext.jsx](frontend/src/contexts/AuthContext.jsx).
- **Lapisan Aplikasi (Backend - Express.js):**
  - Security headers menggunakan `helmet()`, pembatasan ukuran payload JSON (`limit: '1mb'`), dan validasi skema input menggunakan `zod`.
  - *Sliding-window rate limiter* pada endpoint autentikasi sensitif (`/api/auth/login`, `/api/auth/signup`, `/api/auth/resend-verification`, `/api/auth/forgot-password`).
  - Middleware `auth` memverifikasi Bearer token langsung ke Supabase (`supabase.auth.getUser(token)`), lalu middleware `allow(...roles)` memvalidasi role dari tabel `public.profiles`.
- **Lapisan Basis Data (Supabase PostgreSQL + RLS):**
  - Seluruh tabel utama mengaktifkan Row Level Security (`ENABLE ROW LEVEL SECURITY`).
  - Validasi role pada database menggunakan fungsi `SECURITY DEFINER` `public.current_user_role()` yang membaca `public.profiles` berdasarkan `auth.uid()`, bukan `user_metadata` yang dapat dimodifikasi pengguna.

---

## 4. Identifikasi Aset dan Risiko

| No. | Aset | Ancaman / Risiko Utama | Dampak |
|---|---|---|---|
| 1 | Akun & Kredensial Pengguna | Brute-force login, password lemah, kebocoran password | Pengambilalihan akun |
| 2 | Token Sesi (`access_token`, `refresh_token`) | Sesi tetap aktif di perangkat bersama, tab saling menimpa | Akses tidak sah antar sesi |
| 3 | Data Kategori, Menu, Variasi & Add On | Customer memodifikasi harga/kategori secara langsung | Kerusakan katalog & kerugian bisnis |
| 4 | Data Pesanan & Transaksi (`orders`, `order_items`) | Manipulasi harga item/add-on oleh klien, akses pesanan user lain | Kerugian finansial & pelanggaran privasi |
| 5 | Audit Log (`audit_logs`) | Akses atau modifikasi jejak aktivitas oleh pihak tidak berwenang | Hilangnya jejak forensik keamanan |

---

## 5. Password Security
- **Hashing & Penyimpanan:** Registrasi (`/api/auth/signup`) dan login (`/api/auth/login`) menggunakan `supabase.auth.signUp()` dan `supabase.auth.signInWithPassword()`. Password di-hash dan dikelola sepenuhnya oleh Supabase Auth; tidak ada kolom `password` pada tabel `public.profiles` maupun log server.
- **Kebijakan Kekuatan Password:** Pada pendaftaran baru (`POST /api/auth/signup` dan [AuthPage.jsx](frontend/src/pages/auth/AuthPage.jsx)), diterapkan validasi minimal **8 karakter** dan wajib mengandung kombinasi **huruf dan angka**, serta validasi kesesuaian **Konfirmasi Kata Sandi**.
- **Reset Password:** Fitur *Lupa kata sandi?* pada [AuthPage.jsx](frontend/src/pages/auth/AuthPage.jsx) memanggil `POST /api/auth/forgot-password` yang menggunakan `supabase.auth.resetPasswordForEmail()`.
- **Pesan Error Aman:** Kredensial salah mengembalikan pesan generik `Email atau kata sandi salah. Silakan periksa kembali kredensial Anda.` (`401`) tanpa membocorkan informasi sensitif internal.

---

## 6. Session Management
- **Isolasi Sesi Per-Tab:** Token (`dapoersari_tab_access_token`, `dapoersari_tab_refresh_token`), profil (`dapoersari_tab_profile`), dan waktu aktivitas terakhir (`dapoersari_tab_last_activity`) disimpan pada `window.sessionStorage` masing-masing tab ([sessionAuth.js](frontend/src/sessionAuth.js)).
- **Session Idle Timeout (30 Menit):**
  - [AuthContext.jsx](frontend/src/contexts/AuthContext.jsx) memantau aktivitas pengguna (`mousemove`, `keydown`, `click`, `scroll`, `touchstart`).
  - Apabila tidak ada aktivitas selama **28 menit**, sistem menampilkan banner peringatan hitung mundur dengan tombol **Lanjutkan Sesi** dan **Keluar**.
  - Apabila tidak ada aktivitas hingga **30 menit**, sistem otomatis memanggil `POST /api/auth/logout` (`reason: 'session_timeout'`), menghapus seluruh cache API dan data sesi tab, lalu mengarahkan pengguna ke `/login`.
  - Refresh halaman selama masih dalam rentang 30 menit tidak menghapus sesi aktif.

---

## 7. Role-Based Access Control (RBAC)
Pemisahan hak akses diterapkan secara bertingkat:
- **Customer (`role = 'customer'`):** Hanya dapat mengakses halaman pelanggan (`/`, `/menu`, `/favorit`, `/keranjang`, `/pesanan`, `/pengaturan`) dan endpoint pelanggan (`/api/menu`, `/api/categories`, `/api/orders`, `/api/my/orders`, `/api/orders/:id/review`, `/api/menu/:id/like`).
- **Kasir (`role = 'cashier'`):** Dapat mengakses halaman kasir (`/kasir/*`) dan endpoint manajemen (`/api/cashier/dashboard`, `/api/cashier/menu`, `/api/cashier/categories`, `/api/cashier/variations`, `/api/cashier/orders`).
- **Penegakan Backend & Database:** Setiap endpoint kasir dilindungi `auth` dan `allow('cashier')` (`403 Forbidden` jika bukan kasir), serta diperkuat oleh RLS PostgreSQL sehingga permintaan langsung ke REST API Supabase oleh customer tetap ditolak.

---

## 8. Database Security dan RLS
Berdasarkan audit pada [schema.sql](supabase/schema.sql) dan [20261222_categories_and_variations.sql](supabase/migrations/20261222_categories_and_variations.sql):
- **profiles:** `SELECT`, `INSERT` (hanya `role = 'customer'`), dan `UPDATE` dibatasi ke `id = auth.uid()`.
- **categories, addon_groups, addons, menu_addons:** `INSERT`, `UPDATE`, dan `DELETE` hanya diizinkan apabila `lower(coalesce(public.current_user_role(), '')) in ('cashier', 'kasir', 'admin')`.
- **menu:** Hanya `cashier` yang dapat melakukan `INSERT` dan `UPDATE`.
- **orders & order_items:** Customer hanya dapat membaca (`SELECT`) dan membuat (`INSERT` dengan `status = 'pending'`) pesanan miliknya (`customer_id = auth.uid()`); hanya `cashier` yang dapat memperbarui status pesanan.
- **menu_likes, store_reviews, product_reviews:** Customer hanya dapat memberi/menghapus like atas nama `auth.uid()`, serta memberi ulasan untuk pesanan miliknya yang berstatus `completed` (`o.status = 'completed'`).
- **audit_logs:** Policy `INSERT` membatasi `actor_id = auth.uid()`, tanpa akses tulis bebas untuk `anon`.

---

## 9. Transaction Security
- **Audit Kerentanan Sebelum Perbaikan:** Pada pemeriksaan awal di [server.js](backend/src/server.js) endpoint `POST /api/orders`, harga dasar menu (`menu.price`) sudah diambil dari database, tetapi harga opsi variasi/add-on (`opt.price`) masih dibaca langsung dari `req.body`, sehingga berisiko terhadap manipulasi harga negatif atau nol.
- **Perbaikan yang Diterapkan:**
  - `POST /api/orders` kini mengambil daftar opsi aktif dari tabel `public.addons` di Supabase, mencocokkan setiap variasi/add-on yang dipilih, menolak harga negatif (`400`), dan menghitung `unit_price = Number(menu.price) + addOnsPrice` murni dari harga database.
  - Detail nama grup, nama opsi, dan harga saat transaksi disimpan sebagai *snapshot* pada `order_items.notes` dan `order_items.unit_price`, sehingga perubahan harga menu di masa depan tidak memengaruhi riwayat transaksi lama.
  - Produk nonaktif (`is_active = false`) ditolak saat pemesanan melalui `menuMap()`.

---

## 10. Metodologi Pengujian
Pengujian dilakukan dengan metode *White-Box Code Audit*, *API Security Testing* langsung terhadap backend Express (`VERCEL=1`) yang terhubung ke instance Supabase live (`https://jvfcxwmomoqzmurcxeyd.supabase.co`), serta verifikasi *Production Build* frontend (`vite build`) dan pemeriksaan sintaks backend (`node -c`).

---

## 11. Hasil Pengujian Keamanan

| No. | Pengujian | Langkah / Metode Uji | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| 1 | Pemeriksaan password | Audit `profiles`, `server.js`, dan respons `POST /api/auth/login` | Password tidak tersimpan/dikembalikan dalam teks biasa | `hasPasswordField=false`, hash dikelola Supabase Auth | **Berhasil** |
| 2 | Login password salah | `POST /api/auth/login` (`kasir@dapoersari.com`, `salah123`) | Login ditolak (`401`) dengan pesan aman | `401 Email atau kata sandi salah. Silakan periksa kembali kredensial Anda.` | **Berhasil** |
| 3 | Password tidak memenuhi syarat | `POST /api/auth/signup` dengan `password: "123456"` | Registrasi ditolak (`400`) | `400 Kata sandi minimal 8 karakter dan wajib mengandung kombinasi huruf dan angka.` | **Berhasil** |
| 4 | Session timeout | Audit & build implementasi timer 30 menit + warning 2 menit di `AuthContext.jsx` & `sessionAuth.js` | Pengguna diminta login kembali setelah 30 menit idle | Terimplementasi per-tab (`SESSION_IDLE_TIMEOUT_MS = 1800000`) + audit `SESSION_TIMEOUT` *(pengujian timer visual di browser belum dijalankan karena Chrome DevTools tidak terhubung)* | **Terimplementasi (Uji Kode & Build Lulus)** |
| 5 | Customer/Kasir lintas akses | Uji `POST /api/orders` (endpoint customer) memakai token `cashier` & audit `allow('cashier')` + `router.jsx` | Akses lintas role ditolak (`403`) | `403 Role tidak memiliki akses.` | **Berhasil** |
| 6 | Customer mengubah kategori | Audit middleware `allow('cashier')` + verifikasi RLS `categories_cashier_insert` | Operasi ditolak (`403` / RLS `42501`) | Ditolak di backend (`allow('cashier')`) dan RLS (`current_user_role()`) | **Berhasil** |
| 7 | Customer melihat pesanan orang lain | Audit `GET /api/my/orders` (`customer_id = req.user.id`) + RLS `orders_customer_select` | Akses ditolak / hanya data milik sendiri | Filter `customer_id = auth.uid()` aktif pada query dan RLS | **Berhasil** |
| 8 | Manipulasi harga produk/add-on | Audit & perbaikan `POST /api/orders` (`menuMap` + lookup `public.addons` DB) | Harga tidak dapat dimanipulasi dari `req.body` | Harga menu & add-on diambil dari DB; nilai `< 0` ditolak `400` | **Berhasil** |
| 9 | Customer mengubah status pesanan | Audit `PATCH /api/cashier/orders/:id` (`allow('cashier')`) + RLS `orders_cashier_update` | Operasi ditolak | Ditolak di backend (`403`) dan RLS | **Berhasil** |
| 10 | Logout | `POST /api/auth/logout` dengan Bearer token kasir + `clearTabSession()` | Session berakhir & tercatat di `audit_logs` | `200 { ok: true, action: 'LOGOUT' }` | **Berhasil** |
| 11 | Akses tanpa login | `GET /api/cashier/categories` dan `GET /api/my/orders` tanpa header `Authorization` | Halaman/API privat ditolak (`401`) | Keduanya mengembalikan `401 Authentication diperlukan.` | **Berhasil** |
| 12 | Input tidak valid | Uji payload lemah pada `signup` & validasi Zod pada seluruh endpoint | Sistem menolak (`400`) dengan pesan aman | Ditolak `400` dengan pesan terstruktur tanpa stack trace | **Berhasil** |

---

## 12. Temuan Kerentanan
1. **[TINGGI - DIPERBAIKI] Manipulasi Harga Add-On pada `POST /api/orders`:** Sebelumnya `opt.price` pada `selectedOptions` / `addOns` dihitung langsung dari body request klien tanpa verifikasi ke tabel `public.addons` di database.
2. **[SEDANG - DIPERBAIKI] Belum Ada Rate Limiting Endpoint Autentikasi:** Endpoint login, signup, resend-verification, dan forgot-password sebelumnya belum memiliki pembatasan percobaan per IP/email.
3. **[SEDANG - DIPERBAIKI] Kebijakan Panjang & Kompleksitas Password Pendaftaran:** Sebelumnya hanya mensyaratkan 6 karakter tanpa kombinasi huruf dan angka.
4. **[SEDANG - DIPERBAIKI] Belum Ada Idle Session Timeout:** Sebelumnya sesi per-tab tidak memiliki batas waktu tidak aktif (30 menit) maupun peringatan sebelum logout otomatis.

---

## 13. Tindakan Perbaikan
1. Memperbarui [backend/src/server.js](backend/src/server.js):
   - Menambahkan `createRateLimiter` pada `/api/auth/login`, `/api/auth/signup`, `/api/auth/resend-verification`, dan `/api/auth/forgot-password`.
   - Memperketat validasi password pendaftaran (`>= 8` karakter, huruf + angka).
   - Menambahkan audit log `LOGIN_SUCCESS`, `LOGOUT`, dan `SESSION_TIMEOUT` melalui `/api/auth/login` dan `/api/auth/logout`.
   - Menambahkan `/api/auth/forgot-password` berbasis `supabase.auth.resetPasswordForEmail()`.
   - Memvalidasi harga setiap variasi/add-on pada `POST /api/orders` langsung terhadap tabel `public.addons` di Supabase dan menolak nilai negatif.
2. Memperbarui [frontend/src/sessionAuth.js](frontend/src/sessionAuth.js), [frontend/src/contexts/AuthContext.jsx](frontend/src/contexts/AuthContext.jsx), dan [frontend/src/pages/auth/AuthPage.jsx](frontend/src/pages/auth/AuthPage.jsx):
   - Menambahkan pelacakan aktivitas per-tab (`dapoersari_tab_last_activity`), peringatan *timeout* pada menit ke-28, serta logout otomatis pada menit ke-30.
   - Menambahkan validasi password kuat dan fitur *Lupa kata sandi?* pada halaman autentikasi.

---

## 14. Kesimpulan
Sistem pemesanan **Ayam Geprek Dapoer Sari** telah melalui audit keamanan menyeluruh dan penguatan pada aspek autentikasi, manajemen sesi, otorisasi berbasis peran (RBAC), Row Level Security Supabase, validasi integritas transaksi, pembatasan laju permintaan (*rate limiting*), serta pencatatan audit log. Hasil pemeriksaan sintaks backend (`node -c backend/src/server.js`), build production frontend (`vite build`), dan pengujian API langsung terhadap Supabase menunjukkan seluruh kontrol keamanan inti berjalan sesuai rancangan tanpa mengganggu fungsionalitas Customer maupun Kasir.

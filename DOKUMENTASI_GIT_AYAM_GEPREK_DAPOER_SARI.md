# DOKUMENTASI RIWAYAT PENGEMBANGAN & GIT LOG
## SISTEM PEMESANAN AYAM GEPREK DAPOER SARI (SEPTEMBER – DESEMBER 2026)

---

## 1. Identitas Project

| Atribut | Keterangan |
|---|---|
| **Nama Project** | Sistem Pemesanan Ayam Geprek Dapoer Sari |
| **Periode Pengembangan** | September 2026 – Desember 2026 |
| **Direktori Lokal** | `C:\Kerja Praktek\project-kasir-magang` |
| **Repository GitHub** | https://github.com/DanielSusilo/Sistem-Pemesanan.git |
| **Branch Aktif** | `main` |
| **Teknologi Utama** | React 19, Vite 7, React Router DOM, Lucide React, Node.js, Express 5, Supabase (Auth, PostgreSQL, Storage, RLS) |

---

## 2. Deskripsi Project

**Ayam Geprek Dapoer Sari** adalah aplikasi web sistem pemesanan makanan dan manajemen kasir (*Point of Sale*) berbasis peran (*role-based*). Sistem ini memisahkan antarmuka dan hak akses antara **Customer (Pelanggan)** dan **Cashier/Admin (Kasir)** menggunakan autentikasi Supabase yang terisolasi per tab browser (`window.sessionStorage`), dilengkapi pengelolaan menu, kategori, variasi & Add On, keranjang & checkout, pelacakan pesanan, riwayat pesanan berbasis filter periode `Asia/Jakarta`, fitur Like/Favorit, penilaian toko & menu, serta sistem rekomendasi menu.

---

## 3. Ringkasan Audit Riwayat Git

Berdasarkan audit `git log --all --reverse`, `git log --all --stat`, dan `git rev-list --count --all` sebelum penulisan dokumentasi ini:

- **Total Commit Sebelum Dokumentasi:** `22` commit (termasuk 15 commit pembaruan/penghapusan file `CNAME` pada repository GitHub pada 11 Desember 2026, serta commit perbaikan `.gitignore` dan pembersihan file sensitif/dependensi).
- **Commit Pertama:** `acbb0cbd0a4714b01df8d48c0ff2481aac2b62b6` (*Initial project kasir magang*, 4 September 2026).
- **Commit Terakhir (sebelum dokumentasi):** `11e806d` (*chore: update gitignore and untrack sensitive and dependency files*, 21 Desember 2026).
- **Distribusi Commit per Bulan:**
  - **September 2026:** 3 commit (`acbb0cb`, `7442919`, `79b2579`)
  - **Oktober 2026:** 0 commit historis tercatat di Git (aktivitas pengembangan/perancangan lanjutan terdokumentasi sebagai pekerjaan terverifikasi pada struktur source code).
  - **November 2026:** 1 commit (`15be4b7`)
  - **Desember 2026:** 18 commit (15 commit `CNAME` di GitHub pada 11 Desember 2026, ditambah `fa01854`, `844ff09`, dan `11e806d` pada 21 Desember 2026).

---

## 4. Riwayat Pengembangan per Bulan

### A. September 2026 — Inisialisasi dan Perancangan Awal
1. **Inisialisasi Repository & Struktur Project (`acbb0cb`, 4 September 2026):**
   - Persiapan repository awal `project-kasir-magang` dengan `README.md`, struktur `frontend/` (React + Vite), `backend/` (Express + Supabase SDK), serta skema awal `supabase/schema.sql`.
2. **Pembaruan Tampilan Responsif & Aset Brand (`7442919`, 5 September 2026):**
   - Penambahan aset logo `frontend/public/logo-dapoersari.png`, pembaruan `frontend/src/App.jsx`, dan perluasan aturan layout responsif pada `frontend/src/styles.css`.
3. **Redesain Antarmuka & Peningkatan Layout (`79b2579`, 30 September 2026):**
   - Penambahan `frontend/vite.config.js`, `frontend/public/favicon-dapoersari.png`, pembaruan `backend/src/server.js`, `frontend/index.html`, dan penyesuaian tampilan responsif pada `frontend/src/App.jsx`.

### B. Oktober 2026 — Pengembangan Fitur Customer *(Pekerjaan Terverifikasi pada Source Code)*
Tidak terdapat commit terpisah pada bulan Oktober 2026 dalam riwayat Git; pengembangan modul Customer yang terverifikasi pada `frontend/src/App.jsx` dan `backend/src/server.js` (yang kemudian tercatat dalam commit gabungan `15be4b7`) mencakup:
- Layout utama Customer (`CustomerStoreSidebar`, `CustomerStoreHeader`, `CustomerBottomNav`).
- Halaman Beranda Customer, Katalog Menu, Kategori Menu dinamis, Pencarian Menu, Keranjang Belanja (`normalizeCart`, kontrol kuantitas), Checkout, serta Riwayat & Pelacakan Status Pesanan Customer.
- Integrasi autentikasi Supabase (`signInWithPassword`, `signUp`), pengelolaan profil, dan alamat/koordinat pelanggan.

### C. November 2026 — Pengembangan Fitur Kasir & Variasi Menu
1. **Integrasi Sistem Ayam Geprek Dapoer Sari (`15be4b7`, 16 November 2026):**
   - Penambahan `package.json` root dan pembaruan besar pada `backend/src/server.js`, `frontend/src/App.jsx`, `frontend/src/styles.css`, serta `supabase/schema.sql`.
   - Penambahan modul variasi menu terpusat: `frontend/src/CashierVariations.jsx` dan `frontend/src/VariationModal.jsx`.
   - Implementasi Dashboard Kasir, Kelola Pesanan, Input Manual Order/POS, Kelola Menu, Manajemen Kategori Menu, serta pengelolaan variasi (Level Pedas, Topping, Add On, Menu Pendamping) lengkap dengan relasi produk dan perhitungan harga otomatis.

### D. Desember 2026 — Penyempurnaan Sistem, Fitur Baru & Refactoring
1. **Konfigurasi Domain GitHub Pages (`e7edc2d` s.d. `bd07bcf`, 11 Desember 2026):**
   - 15 commit pengelolaan berkas `CNAME` langsung pada GitHub.
2. **Penyempurnaan Fitur & Refactoring Arsitektur Frontend (`fa01854`, 21 Desember 2026):**
   - **Perbaikan Kelola Variasi & Dropdown Kategori:** Perbaikan duplikasi tabel/card melalui kelas responsif `.var-desktop-table` dan `.var-mobile-cards`, serta komponen `CategoryDropdown` yang tidak terpotong oleh modal.
   - **Sistem Rekomendasi, Like/Favorit & Penilaian:** Penambahan tabel `menu_likes`, `store_reviews`, `product_reviews`, dan RPC `get_completed_order_item_counts()` di `supabase/schema.sql`; endpoint `/api/recommendations/summary`, `/api/menu/:id/like`, `/api/orders/:id/review` di `backend/src/server.js`; serta UI Beranda, Halaman Favorit, dan `OrderReviewModal`.
   - **Filter Periode Riwayat Pesanan (`Asia/Jakarta`):** Penambahan `getJakartaDateRange` pada `backend/src/server.js`, `OrderPeriodFilterBar` dan pengelompokan tanggal pada Riwayat Pesanan Customer serta pemisahan tab **Pesanan Aktif** dan **Riwayat Pesanan** pada Kasir.
   - **Icon Picker Terintegrasi:** Penambahan `frontend/src/IconPicker.jsx` menggunakan `lucide-react` untuk Kategori dan Variasi/Add On.
   - **Session Isolation Antar-Tab Browser:** Penambahan `frontend/src/sessionAuth.js` (`window.sessionStorage`) dan endpoint `POST /api/auth/refresh` agar Tab Kasir dan Tab Customer dapat berjalan bersamaan tanpa saling menimpa session.
   - **Refactoring Arsitektur Frontend:** Pemecahan file monolitik `App.jsx` dan `styles.css` menjadi struktur modular: `app/`, `layouts/`, `pages/auth/`, `pages/customer/`, `pages/cashier/`, `components/`, `contexts/`, `hooks/`, `services/`, `utils/`, dan `styles/`.
3. **Sinkronisasi Remote GitHub (`844ff09`, 21 Desember 2026):**
   - Penggabungan riwayat remote `origin/main` secara aman tanpa `--force`.
4. **Keamanan & Pembersihan Index Git (`11e806d`, 21 Desember 2026):**
   - Pembaruan `.gitignore` untuk mengecualikan `node_modules/`, `dist/`, `.env`, `.env.*`, `.vite/`, `coverage/`, dan `*.log`, serta menghapus tracking `backend/.env`, `backend/node_modules`, dan `frontend/node_modules` dari index Git.

---

## 5. Logbook Riwayat Pengembangan Berdasarkan Commit

| No | Tanggal | Jenis Commit | Kegiatan | Uraian Pekerjaan | Hasil | Hash |
|---|---|---|---|---|---|---|
| 1 | 2026-09-04 | `chore` | Inisialisasi Project | Membuat repository awal `project-kasir-magang`, backend Node.js, frontend React/Vite, dan skema database awal. | Struktur dasar project terbentuk dan berjalan lokal. | `acbb0cb` |
| 2 | 2026-09-05 | `style` | Tampilan Responsif & Brand | Menambahkan logo `logo-dapoersari.png` serta aturan CSS responsif pada `App.jsx` dan `styles.css`. | Antarmuka awal menyesuaikan layar desktop dan mobile. | `7442919` |
| 3 | 2026-09-30 | `style` | Redesain UI Awal | Memperbarui layout, `vite.config.js`, favicon, `index.html`, dan penyesuaian backend. | Tampilan UI lebih rapi dengan konfigurasi build Vite. | `79b2579` |
| 4 | 2026-10 *(Terverifikasi tanpa commit terpisah)* | `feat` | Pengembangan Modul Customer | Pembuatan layout customer, katalog menu, kategori, keranjang, checkout, profil, dan riwayat pesanan. | Seluruh alur pemesanan customer terverifikasi pada kode. | *(Tercakup di `15be4b7`)* |
| 5 | 2026-11-16 | `feat` | Pengembangan Modul Kasir & Variasi | Penambahan dashboard kasir, kelola menu, kategori, manual order, `CashierVariations.jsx`, dan `VariationModal.jsx`. | Sistem Kasir, POS, dan Variasi/Add On berfungsi penuh. | `15be4b7` |
| 6 | 2026-12-11 | `chore` | Konfigurasi Domain GitHub | Pengelolaan file `CNAME` pada repository GitHub (15 commit berurutan). | Konfigurasi domain `CNAME` tercatat pada remote `main`. | `e7edc2d`..`bd07bcf` |
| 7 | 2026-12-21 | `refactor` | Penyempurnaan Sistem & Refactoring Frontend | Implementasi Rekomendasi/Like/Rating, Filter Periode `Asia/Jakarta`, Icon Picker, Session Isolation per-tab, dan pemisahan modul Customer/Kasir/Services/CSS. | Kode frontend modular, build bersih, fitur lengkap berjalan. | `fa01854` |
| 8 | 2026-12-21 | `merge` | Sinkronisasi Remote | Menggabungkan riwayat lokal dengan `origin/main` menggunakan merge aman. | Branch lokal dan remote tersinkronisasi tanpa konflik. | `844ff09` |
| 9 | 2026-12-21 | `chore` | Keamanan & Pembersihan Git | Memperbarui `.gitignore` serta menghapus tracking `backend/.env` dan `node_modules` dari repository. | Tidak ada file rahasia atau dependensi yang terunggah. | `11e806d` |

---

## 6. Kesimpulan Pengembangan

Seluruh tahapan pengembangan sistem **Ayam Geprek Dapoer Sari** dari September hingga Desember 2026 telah terdokumentasi dan tersinkronisasi pada repository GitHub pribadi. Riwayat historis tetap dipertahankan secara utuh tanpa penulisan ulang riwayat (`--force`), file sensitif (`.env`, `node_modules/`, `dist/`) telah dikecualikan dari tracking Git, dan arsitektur frontend kini terstruktur secara modular sehingga mudah dipelihara maupun dikembangkan lebih lanjut.

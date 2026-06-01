# 📚 APLIKASI AKADEMIK TUGAS BACKEND
### Integrasi Next.js (App Router), Tailwind CSS v4, Firebase (Auth & Firestore) & JWT API Auth

Proyek ini dikembangkan khusus untuk memenuhi kriteria tugas akademik pengembangan web *Full-Stack* modern yang aman, dinamis, dan terstruktur.

---

## 📂 1. STRUKTUR FILE PROYEK & PENJELASAN
Berikut adalah daftar file yang telah dibuat dan diperbaiki beserta penjelasan fungsinya untuk keperluan laporan tugas akademik:

### A. Konfigurasi & Lingkungan
* **`c:\backend\tugas-backend\.env.local`**
  * *Fungsi:* Menyimpan kredensial API Firebase (`NEXT_PUBLIC_FIREBASE_*`) dan kunci rahasia JWT (`JWT_SECRET`) secara aman agar tidak ter-expose di source code publik.
* **`c:\backend\tugas-backend\src\lib\firebase.js`**
  * *Fungsi:* Menginisialisasi koneksi SDK Firebase. Mengekspor instance `auth` (untuk otentikasi) dan `db` (untuk Firestore Database) secara global menggunakan proteksi pencegahan inisialisasi ganda (*hot reload safety*).

### B. State Management & Keamanan Halaman
* **`c:\backend\tugas-backend\src\context\AuthContext.js`**
  * *Fungsi:* React Context Global untuk mengelola status login user secara real-time (`onAuthStateChanged` Firebase Auth). Menyediakan data pengguna (`user`), status memuat (`loading`), dan metode `logout` ke seluruh komponen anak.
* **`c:\backend\tugas-backend\src\components\ProtectedRoute.js`**
  * *Fungsi:* Komponen pelindung rute (*Route Guard*) di sisi klien. Jika pengguna belum login mencoba mengakses Dashboard privat, sistem akan langsung me-redirect pengguna ke halaman `/login`.

### C. Halaman Antarmuka (Web UI)
* **`c:\backend\tugas-backend\src\app\layout.js`**
  * *Fungsi:* Root layout utama yang menyetel optimasi font Google Geist dan membungkus seluruh aplikasi dengan `<AuthProvider>` agar state login dapat diakses di semua halaman.
* **`c:\backend\tugas-backend\src\app\page.js`**
  * *Fungsi:* Landing page interaktif yang secara otomatis mendeteksi status login pengguna. Jika terdeteksi sudah login, halaman ini akan otomatis mengalihkan pengguna ke `/dashboard`.
* **`c:\backend\tugas-backend\src\app\login\page.js`**
  * *Fungsi:* Halaman login modern dengan UI *glassmorphism*. Terhubung dengan Firebase `signInWithEmailAndPassword` dan dilengkapi error handling interaktif berbahasa Indonesia.
* **`c:\backend\tugas-backend\src\app\register\page.js`**
  * *Fungsi:* Halaman pendaftaran akun baru menggunakan Firebase `createUserWithEmailAndPassword` serta fitur pembaruan profil nama pengguna (`updateProfile`).
* **`c:\backend\tugas-backend\src\app\dashboard\page.js`**
  * *Fungsi:* Halaman utama CRUD yang terintegrasi dengan Firebase Firestore. Menyediakan form tambah data, tabel tampil data dinamis dengan timestamp, tombol edit, dan modal konfirmasi hapus data.

### D. RESTful API Endpoint (Backend Router)
* **`c:\backend\tugas-backend\src\app\api\login\route.js`**
  * *Fungsi:* API Route Handler untuk penukaran kredensial dengan token JWT. Mendukung login menggunakan **Akun Web Asli** yang terdaftar di Firebase Auth (melalui `signInWithEmailAndPassword` di server) **DAN** akun khusus Dosen (`dosen@tugas.com`) sebagai *fallback*.
* **`c:\backend\tugas-backend\src\app\api\data\route.js`**
  * *Fungsi:* API Route Handler terproteksi JWT. Hanya menyajikan data nyata dari koleksi database Firestore `data_tugas` apabila dikirimi header `Authorization: Bearer <token_jwt>` yang valid.

---

## 🌐 2. PANDUAN PENGUJIAN DI APLIKASI WEB
Ikuti langkah-langkah di bawah ini untuk menguji fungsionalitas antarmuka web:

1. **Jalankan Proyek**:
   Akses terminal di folder proyek dan ketik: `npm run dev`
2. **Pendaftaran Akun Baru (Register)**:
   * Buka browser dan akses `http://localhost:3000/register`.
   * Masukkan **Nama Lengkap**, **Email**, **Password** (min. 6 karakter), dan **Konfirmasi Password**.
   * Klik tombol **Daftar**. Sistem akan memproses pendaftaran dan mengalihkan Anda ke halaman login secara otomatis jika sukses.
3. **Autentikasi Pengguna (Login)**:
   * Pada halaman `http://localhost:3000/login`, masukkan email dan password yang baru saja Anda daftarkan di atas.
   * Klik **Masuk**. Setelah otentikasi berhasil, Anda akan dialihkan ke **Dashboard**.
4. **Manajemen Data (CRUD Firestore)**:
   * **CREATE (Tambah Data):** Pada formulir "Tambah Data Baru", ketik Nama Tugas dan Deskripsi Tugas, lalu klik **Simpan Data**. Data akan ditambahkan ke database Firestore dan langsung tampil di tabel bawah secara instan.
   * **READ (Membaca Data):** Tabel akan menampilkan nomor, nama tugas, deskripsi tugas, dan waktu pembuatan (*timestamp*) yang diambil langsung dari Firestore.
   * **UPDATE (Mengubah Data):** Klik tombol **Edit** (ikon biru) pada baris data. Formulir atas akan berubah menjadi mode edit. Ubah isi data sesuai keinginan, lalu klik **Perbarui Data**.
   * **DELETE (Menghapus Data):** Klik tombol **Hapus** (ikon merah) pada baris data. Sebuah modal konfirmasi akan muncul. Klik **Hapus** untuk menghapus data secara permanen dari Firestore.
5. **Keluar Sistem (Logout)**:
   * Klik tombol **Keluar** pada pojok kanan atas Navbar untuk menghancurkan sesi otentikasi. Anda akan dikembalikan ke halaman login.

---

## 🚀 3. PANDUAN PENGUJIAN RESTful API DI POSTMAN
Gunakan Postman untuk memvalidasi keamanan endpoint API berbasis JWT yang sudah didelegasikan dari sesi web biasa:

> [!TIP]
> **PENGUJIAN PRODUKSI (VERCEL ONLINE)**
> Karena proyek ini sudah di-hosting di **Vercel**, Pak Joko (Dosen) dapat menguji endpoint API secara langsung tanpa perlu menjalankan server lokal.
> Gunakan domain Vercel Anda yang aktif untuk pengujian langsung:
> 
> *   **Login API:** `https://backend-chi-three-41.vercel.app/api/login`
> *   **GET Data API:** `https://backend-chi-three-41.vercel.app/api/data`

---

### Langkah A: Mendapatkan Token JWT (Login API)
1. Buka Postman dan buat Request baru.
2. Atur Method menjadi `POST` dan masukkan URL:
   * **Lokal:** `http://localhost:3000/api/login`
   * **Online (Vercel):** `https://backend-chi-three-41.vercel.app/api/login`
3. Klik tab **Headers** dan pastikan ada key: `Content-Type: application/json`
4. Klik tab **Body**, pilih **raw**, pilih format **JSON**, lalu masukkan data login.

👉 **Pilihan 1: Menguji dengan Akun Web Asli Anda (Terintegrasi Firebase Auth)**
```json
{
  "email": "email_anda_yang_dibuat_di_web@example.com",
  "password": "password_anda"
}
```

👉 **Pilihan 2: Menguji dengan Akun Penguji/Dosen (Fallback)**
```json
{
  "email": "dosen@tugas.com",
  "password": "password123"
}
```

5. Klik **Send**. Anda akan menerima respon sukses `200 OK` yang berisi token JWT:
   ```json
   {
     "success": true,
     "message": "Otentikasi berhasil! Gunakan token ini untuk mengakses endpoint terproteksi.",
     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     "expiresIn": "1h",
     "user": { ... }
   }
   ```
6. **Salin** string `"token"` tersebut (tanpa tanda kutip).

---

### Langkah B: Mengambil Data dengan Token Terproteksi (GET Data API)
1. Buka Postman dan buat Request baru.
2. Atur Method menjadi `GET` dan masukkan URL:
   * **Lokal:** `http://localhost:3000/api/data`
   * **Online (Vercel):** `https://backend-chi-three-41.vercel.app/api/data`
3. Klik tab **Headers** dan tambahkan header baru:
   * **Key:** `Authorization`
   * **Value:** `Bearer <PASTE_TOKEN_JWT_YANG_TADI_DISALIN>`
   *(Contoh Value: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)*
4. Klik **Send**.
5. Jika token valid, Anda akan menerima status `200 OK` yang berisi data tugas asli dari Firebase Firestore secara dinamis dari server internet.
6. **Uji Keamanan (Eror Skenario):**
   * Cobalah hapus satu karakter di token JWT pada header lalu klik **Send** -> Respon akan menolak dengan status `401 Unauthorized` ("Token tidak valid").
   * Cobalah panggil tanpa menyertakan header `Authorization` -> Respon akan menolak dengan status `401 Unauthorized` ("Token tidak ditemukan").

---

## 📚 4. LANDASAN TEORI: MENGAPA MENGGUNAKAN JWT?
*(Sangat berguna untuk disalin langsung ke Bab II atau Bab III Laporan Tugas Akademik Anda)*

1. **Arsitektur Tanpa State (Stateless)**:
   Sistem JWT tidak menyimpan informasi sesi (*session*) pengguna di memori server. Hal ini berbeda dengan sistem cookie-session tradisional yang memakan RAM server. Seluruh informasi penting (*payload*) disimpan langsung di sisi klien dalam bentuk token terenkripsi.
2. **Kinerja & Skalabilitas Tinggi (Scalability)**:
   Karena bersifat *stateless*, server Next.js tidak perlu melakukan pencarian basis data (*database lookup*) yang berulang-ulang untuk memverifikasi identitas user pada setiap request API. Cukup memverifikasi integritas tanda tangan kriptografi token secara instan di CPU, sehingga menghemat sumber daya sistem secara signifikan.
3. **Keamanan Integritas Data (Tanda Tangan Kriptografi)**:
   Setiap token JWT ditandatangani secara kriptografis menggunakan algoritma HMAC-SHA256 dengan kunci rahasia server (`JWT_SECRET`). Apabila ada pihak ketiga yang mencoba memanipulasi isi *payload* (seperti mengubah *role* pengguna menjadi administrator), server akan mendeteksi ketidakcocokan tanda tangan saat verifikasi dan menolak request tersebut secara otomatis.

---

## 🛠️ 5. LANGKAH-LANGKAH PEMBUATAN APLIKASI (METODOLOGI SDLC)
*(Gunakan bab ini untuk mengisi bagian **"Metodologi Penelitian"** atau **"Implementasi Proyek"** di Bab III Laporan Tugas Akhir/Tugas Kuliah Anda)*

Proyek ini dibangun melalui 10 tahapan sistematis untuk menjamin keamanan, efisiensi kode, dan integrasi mulus antara backend (Firebase) dan frontend (Next.js):

### Langkah 1: Inisialisasi Proyek Next.js
Membuat fondasi aplikasi Next.js berbasis React menggunakan terminal:
```bash
npx create-next-app@latest tugas-backend
```
*   Opsi yang dipilih: `src/ directory` aktif, `App Router` aktif, dan menggunakan `Tailwind CSS`.

### Langkah 2: Instalasi Dependensi Eksternal
Menginstal dua pustaka utama: `firebase` (untuk integrasi database & otentikasi) dan `jsonwebtoken` (untuk pengamanan RESTful API).
```bash
npm install firebase jsonwebtoken
```

### Langkah 3: Konfigurasi Keamanan Lingkungan (.env.local)
Membuat file `.env.local` untuk menyimpan API Key Firebase dan `JWT_SECRET` agar tidak bocor secara hardcode di repositori git publik.

### Langkah 4: Inisialisasi SDK Firebase (src/lib/firebase.js)
Membuat file konfigurasi pusat untuk menginisialisasi Firebase Auth (`getAuth`) dan Cloud Firestore Database (`getFirestore`) dengan mekanisme pencegahan inisialisasi ganda saat *hot reload* di mode pengembangan.

### Langkah 5: Pembuatan Manajemen State Global (src/context/AuthContext.js)
Menerapkan React Context API untuk memantau status login pengguna secara *real-time* menggunakan fungsi penangkap *state* bawaan Firebase `onAuthStateChanged`. State global ini mendistribusikan data pengguna aktif ke seluruh halaman aplikasi.

### Langkah 6: Pembuatan Pelindung Rute / Route Guard (src/components/ProtectedRoute.js)
Membuat komponen *Higher-Order* yang membatasi hak akses halaman. Jika pengguna belum login mencoba mengakses `/dashboard`, sistem secara paksa me-redirect pengguna ke halaman `/login`.

### Langkah 7: Perancangan Antarmuka UI Modern (HTML & Tailwind CSS)
*   **Landing Page (`src/app/page.js`):** Desain visual menyambut pengguna dengan dekorasi animasi gradasi warna ungu-biru.
*   **Login & Register (`src/app/login` & `src/app/register`):** Menerapkan desain *Glassmorphism* modern dengan efek kabur latar belakang (`backdrop-blur`) dan input form yang dilengkapi ikon responsif.
*   **Dashboard CRUD (`src/app/dashboard`):** Membuat tata letak navigasi *sticky*, form input dinamis, tabel data yang terintegrasi, dan modal konfirmasi untuk menghapus data.

### Langkah 8: Pemrograman Logika CRUD Firestore
Mengintegrasikan modul-modul Firestore di halaman Dashboard untuk berinteraksi dengan database *no-SQL* Cloud Firestore di collection `"data_tugas"`:
*   **Create:** `addDoc()` menyisipkan data beserta *serverTimestamp()* dan *userId*.
*   **Read:** `getDocs()`, `query()`, dan `orderBy()` menarik data terbaru.
*   **Update:** `updateDoc()` memperbarui isi dokumen spesifik berdasarkan *id*.
*   **Delete:** `deleteDoc()` menghapus data secara permanen.

### Langkah 9: Pemrograman RESTful API & Keamanan JWT
*   **Sign-in API (`src/app/api/login`):** Membuat endpoint POST yang memverifikasi kredensial. Jika data cocok dengan akun dosen atau akun web asli (diverifikasi via Firebase server-side), JWT ditandatangani menggunakan kunci rahasia dan dikembalikan ke klien.
*   **Protected Data API (`src/app/api/data`):** Membuat endpoint GET terproteksi yang memotong String Header `Bearer <token>`, memvalidasi keaslian tanda tangan token JWT menggunakan `jwt.verify()`, lalu mengembalikan data terenkripsi dari Firestore.

### Langkah 10: Hosting dan Deployment ke Vercel (Produksi)
1. Menghubungkan repositori lokal ke akun GitHub.
2. Melakukan commit dan push repositori ke GitHub.
3. Menghubungkan repositori GitHub ke akun Vercel Dashboard.
4. Mengonfigurasi seluruh variabel lingkungan (Environment Variables) di Vercel Settings.
5. Vercel secara otomatis melakukan kompilasi (*build*) dan mempublikasikan aplikasi secara global ke URL aktif: **`https://backend-chi-three-41.vercel.app/`**.

---

## 🌐 6. PANDUAN ALTERNATIF: DEPLOYMENT KE FIREBASE HOSTING
*(Gunakan bab ini jika dosen Anda secara khusus mewajibkan deployment via Firebase Hosting murni)*

Ikuti langkah-langkah di bawah ini untuk meng-hosting proyek Next.js Anda secara online di Firebase Hosting agar dosen Anda dapat mengaksesnya lewat internet:

1. **Instal Firebase Tools secara Global**:
   `npm install -g firebase-tools`
2. **Login ke Firebase CLI**:
   `firebase login`
3. **Inisialisasi Proyek**:
   `firebase init`
   * Pilih `Hosting: Configure files for Firebase Hosting...` (Tekan Spasi lalu Enter).
   * Pilih `Use an existing project` lalu pilih ID proyek Anda: `backend-34358`.
   * **What do you want to use as your public directory?** Ketik `out`
   * **Configure as a single-page app (rewrite all urls to /index.html)?** Ketik `y`
   * **Set up automatic builds and deploys with GitHub?** Ketik `n`
4. **Aktifkan Output Ekspor Statis Next.js**:
   Buka file `next.config.mjs` dan ubah isinya menjadi:
   ```javascript
   /** @type {import('next').NextConfig} */
   const nextConfig = {
     output: 'export',
     images: { unoptimized: true }
   };
   export default nextConfig;
   ```
5. **Kompilasi & Build Aplikasi**:
   Jalankan kompilasi Next.js untuk menghasilkan folder statis `/out`:
   `npm run build`
6. **Publikasikan / Deploy**:
   `firebase deploy`
   *Firebase akan memberikan tautan publik online Anda, contoh:* **`https://backend-34358.web.app`**

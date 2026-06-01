# 📝 LANGKAH-LANGKAH PEMBUATAN APLIKASI WEB
## (Bab Metodologi Penelitian & Implementasi Perangkat Lunak)

Dokumen ini berisi dokumentasi sekuensial langkah-demi-langkah pengembangan sistem aplikasi web **tugas-backend** yang mengintegrasikan framework **Next.js (App Router)**, **Tailwind CSS v4**, **Firebase Authentication**, **Cloud Firestore Database**, dan **JSON Web Token (JWT) RESTful API**.

---

### TAHAP 1: INISIALISASI PROYEK NEXT.JS
Langkah awal adalah menginisialisasi kerangka kerja (*scaffolding*) proyek Next.js versi terbaru yang sudah menggunakan struktur modern:
1. Buka terminal (PowerShell atau Command Prompt) pada folder utama penyimpanan proyek Anda.
2. Eksekusi perintah berikut untuk membangun struktur proyek Next.js:
   ```bash
   npx create-next-app@latest tugas-backend
   ```
3. Pilih opsi-opsi konfigurasi berikut selama proses pembuatan:
   *   **TypeScript?** `No` (Menggunakan JavaScript standar).
   *   **ESLint?** `Yes` (Untuk validasi kualitas kode otomatis).
   *   **Tailwind CSS?** `Yes` (Untuk styling sistem).
   *   **`src/` directory?** `Yes` (Untuk menjaga folder root tetap bersih).
   *   **App Router?** `Yes` (Standar routing Next.js versi terbaru).
   *   **Customize default import alias (@/*)?** `Yes` (Untuk memudahkan import dependensi path absolut).

---

### TAHAP 2: INSTALASI DEPENDENSI EKSTERNAL
Menginstal pustaka (*libraries*) tambahan yang diperlukan untuk integrasi database awan (Cloud Database) dan pengamanan token API:
1. Masuk ke direktori proyek:
   ```bash
   cd tugas-backend
   ```
2. Instal pustaka **Firebase** dan **JSON Web Token (JWT)**:
   ```bash
   npm install firebase jsonwebtoken
   ```

---

### TAHAP 3: KONFIGURASI ENVIRONMENT VARIABLES SISI SERVER (.env.local)
Untuk mencegah kebocoran kredensial sensitif proyek Firebase ke repositori publik, dibuat file rahasia di folder utama proyek:
1. Buat file baru bernama `.env.local` pada direktori root (`tugas-backend/`).
2. Masukkan konfigurasi kredensial Firebase dan kunci rahasia enkripsi JWT:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyA4G3oqsgTypSuIHMrTWlC5wAblOd68vKw
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=backend-34358.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=backend-34358
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=backend-34358.firebasestorage.app
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=644434234851
   NEXT_PUBLIC_FIREBASE_APP_ID=1:644434234851:web:88b2df377d8b2d1ea9e4d6

   JWT_SECRET=super_secret_key_akademik_tugas_backend_2026
   ```

---

### TAHAP 4: INISIALISASI SDK FIREBASE UTAMA (src/lib/firebase.js)
Membuat pintu gerbang koneksi Next.js ke Firebase Auth dan basis data Firestore:
1. Buat folder baru bernama `src/lib/`.
2. Buat file `firebase.js` di dalam folder tersebut untuk mendefinisikan objek koneksi:
   *   *Fungsi:* Menggunakan logika `getApps().length` untuk mencegah insiden inisialisasi ganda aplikasi Firebase saat *Hot Module Replacement* (HMR) berjalan di lingkungan *development*.
   *   *Ekspor:* Mengekspor instance `auth` (untuk modul pendaftaran & login) dan `db` (untuk modul penyimpanan Firestore).

---

### TAHAP 5: MANAJEMEN STATE OTENTIKASI GLOBAL (src/context/AuthContext.js)
Membangun sistem pemantauan global agar status login pengguna tidak hilang saat berpindah halaman:
1. Buat folder `src/context/`.
2. Buat file `AuthContext.js` di dalamnya.
3. Terapkan **React Context API** (`createContext`, `useContext`) bersama dengan listener real-time bawaan Firebase SDK yaitu `onAuthStateChanged`.
   *   *Alur Kerja:* Setiap kali status pengguna berubah (masuk/keluar/refresh), *listener* ini akan menangkap objek pengguna secara otomatis, mengubah state `user` di memori global, dan mematikan state `loading` jika pengecekan selesai.

---

### TAHAP 6: PROTEKSI RUTE PRIVAT KLIEN / ROUTE GUARD (src/components/ProtectedRoute.js)
Membuat sistem keamanan untuk memblokir akses ilegal langsung ke Dashboard:
1. Buat folder `src/components/`.
2. Buat file `ProtectedRoute.js` di dalamnya.
3. Buat komponen pelindung yang mengevaluasi nilai variabel `user` dan status `loading` dari `AuthContext`.
   *   *Alur Kerja:* Jika pengecekan selesai (`!loading`) dan data pengguna kosong (`!user`), modul Next.js `useRouter` secara paksa akan mengalihkan (*redirect*) alamat halaman browser pengguna ke `/login`. Jika pengguna terdaftar, komponen akan langsung merender komponen anak (`{children}`).

---

### TAHAP 7: PEMBUATAN HALAMAN ANTARMUKA PENGGUNA (FRONTEND UI)
Mengembangkan file layout dan halaman-halaman antarmuka dengan tema modern *Glassmorphism* menggunakan **Tailwind CSS v4**:
1. **Root Layout (`src/app/layout.js`):** Membungkus seluruh elemen aplikasi dengan tag `<AuthProvider>` agar fitur otentikasi siap digunakan di halaman mana pun.
2. **Landing Page (`src/app/page.js`):** Halaman pembuka yang menyajikan deskripsi tugas backend dan dua tombol CTA (Masuk & Daftar) bernuansa futuristik dengan animasi pulse. Jika pengguna sudah login, sistem otomatis me-redirect ke `/dashboard`.
3. **Halaman Register (`src/app/register/page.js`):** Menyajikan formulir pendaftaran dinamis (Nama Lengkap, Email, Password, Konfirmasi Password) terintegrasi dengan Firebase `createUserWithEmailAndPassword()` dan `updateProfile()`.
4. **Halaman Login (`src/app/login/page.js`):** Menyajikan formulir login interaktif dengan Firebase `signInWithEmailAndPassword()`. Dilengkapi tombol toggle untuk menampilkan/menyembunyikan password serta penanganan kode eror (*error handling*) terjemahan Bahasa Indonesia.

---

### TAHAP 8: PEMBUATAN DASHBOARD CRUD FIREBASE FIRESTORE (src/app/dashboard/page.js)
Membangun halaman operasional utama yang dilindungi oleh komponen `ProtectedRoute` untuk berinteraksi langsung dengan database Firestore koleksi `"data_tugas"`:
1. **CREATE (Tambah Data):** Menggunakan fungsi Firestore `addDoc()` untuk merekam dokumen baru yang otomatis memiliki ID unik dari server Firebase.
2. **READ (Membaca Data):** Menggunakan fungsi `getDocs()`, `query()`, dan `orderBy("createdAt", "desc")` untuk menarik data tugas secara real-time dan mengurutkannya dari yang terbaru.
3. **UPDATE (Mengubah Data):** Menggunakan fungsi `updateDoc()` yang mereferensikan ID dokumen menggunakan modul `doc()` untuk mengubah isi field `nama` dan `deskripsi` yang sudah ada di basis data.
4. **DELETE (Menghapus Data):** Menggunakan fungsi `deleteDoc()` yang dilengkapi dengan modul konfirmasi berbasis *Modal Dialog Overlay* untuk mencegah kesalahan klik pengguna.

---

### TAHAP 9: PEMROGRAMAN API BACKEND DENGAN OTENTIKASI JWT
Mengamankan RESTful API dengan JSON Web Token (JWT) yang terlepas dari otentikasi browser standar:
1. **Endpoint Login JWT (`src/app/api/login/route.js`):**
   *   *Fungsi:* Endpoint POST yang menerima body request JSON berupa email dan password.
   *   *Logika Verifikasi:* Pertama, mengecek apakah kredensial yang dikirim adalah milik Dosen (`dosen@tugas.com`). Jika bukan, sistem memanggil Firebase Auth `signInWithEmailAndPassword` di sisi server untuk memvalidasi user yang terdaftar dari web. Jika sukses, server menandatangani data tersebut menjadi sebuah token JWT terenkripsi dengan masa berlaku 1 jam menggunakan `jwt.sign()` dan mengembalikannya ke klien.
2. **Endpoint Terproteksi Firestore (`src/app/api/data/route.js`):**
   *   *Fungsi:* Endpoint GET yang menyajikan data dari Firestore.
   *   *Logika Verifikasi:* Membaca Header `Authorization`. Mengekstrak nilai token setelah kata `Bearer `. Memverifikasi keabsahan tanda tangan token JWT menggunakan `jwt.verify()`. Jika lolos, data dari Firestore ditarik dan dikembalikan dalam format JSON. Jika gagal atau token tidak ditemukan, respon otomatis mengirimkan status `401 Unauthorized`.

---

### TAHAP 10: HOSTING DAN DEPLOYMENT KE VERCEL (PRODUKSI ONLINE)
Langkah akhir mempublikasikan proyek Next.js ini ke internet agar tautan dapat diakses bebas secara global:
1. Hubungkan direktori lokal proyek Next.js Anda ke repositori baru di akun **GitHub** Anda menggunakan git CLI.
2. Lakukan *push* commit utama ke cabang `main` di GitHub.
3. Buka **Vercel Dashboard** (`vercel.com`), lakukan login menggunakan akun GitHub Anda.
4. Klik tombol **Add New Project**, kemudian pilih repositori proyek `backend` Anda.
5. Pada bagian **Environment Variables** di Vercel Settings, salin dan masukkan seluruh isi berkas `.env.local` (variabel Firebase dan `JWT_SECRET`).
6. Klik tombol **Deploy**. Vercel akan otomatis melakukan kompilasi backend & frontend, lalu memberikan URL publik aktif Anda: **`https://backend-chi-three-41.vercel.app/`**.
7. Repositori GitHub Anda kini secara otomatis terhubung dengan sistem CICD Vercel; setiap kali Anda melakukan *push* perubahan kode di komputer lokal, situs online Vercel akan langsung ter-update secara otomatis!

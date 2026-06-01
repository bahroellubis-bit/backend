// ============================================================
// File: src/app/api/login/route.js
// Fungsi: Route Handler API Next.js untuk menangani proses login
// eksternal (misalnya melalui Postman).
// Endpoint ini menerima request POST dengan body JSON berisi email
// dan password. Jika kredensial valid, server akan menandatangani
// (sign) token JWT menggunakan JWT_SECRET yang diset di .env.local
// dan mengembalikannya ke client untuk digunakan pada request berikutnya.
// ============================================================

import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";

// Mengambil JWT_SECRET dari environment variable
const JWT_SECRET = process.env.JWT_SECRET || "default_secret_fallback_key";

export async function POST(request) {
  try {
    // Membaca data JSON dari body request
    const body = await request.json();
    const { email, password } = body;

    // Validasi input email dan password dasar
    if (!email || !password) {
      return NextResponse.json(
        { 
          success: false, 
          message: "Email dan password wajib diisi." 
        },
        { status: 400 }
      );
    }

    // Kredensial khusus Dosen untuk kemudahan testing di Postman (Pak Joko)
    const KREDENSIAL_DOSEN = {
      email: "dosen@tugas.com",
      password: "password123"
    };

    let payload = null;

    // 1. Pengecekan Kredensial Dosen (Statis)
    if (email === KREDENSIAL_DOSEN.email && password === KREDENSIAL_DOSEN.password) {
      payload = {
        email: email,
        role: "dosen",
        nama: "Pak Joko (Dosen Penguji)",
        uid: "dosen_joko_uid"
      };
    } else {
      // 2. Pengecekan Kredensial Firebase (Dinamis)
      // Mencoba login menggunakan email & password dari Firebase Authentication
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        payload = {
          email: user.email,
          role: "mahasiswa",
          nama: user.displayName || "User Tugas Backend",
          uid: user.uid
        };
      } catch (firebaseError) {
        // Jika Firebase mendeteksi email/password salah
        return NextResponse.json(
          { 
            success: false, 
            message: "Email atau password salah. Silakan daftarkan akun baru di web terlebih dahulu atau gunakan kredensial Dosen." 
          },
          { status: 401 }
        );
      }
    }

    // Jika salah satu pengecekan di atas lolos, buat token JWT
    if (payload) {
      // Menandatangani JWT dengan masa kedaluwarsa 1 jam (3600 detik)
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });

      // Mengembalikan response sukses berisi token JWT
      return NextResponse.json(
        {
          success: true,
          message: "Otentikasi berhasil! Gunakan token ini untuk mengakses endpoint terproteksi.",
          token: token,
          expiresIn: "1h",
          user: {
            email: payload.email,
            nama: payload.nama,
            role: payload.role
          }
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { 
        success: false, 
        message: "Email atau password salah. Silakan coba lagi." 
      },
      { status: 401 }
    );
    
  } catch (error) {
    console.error("Login API Error:", error);
    return NextResponse.json(
      { 
        success: false, 
        message: "Terjadi kesalahan internal pada server." 
      },
      { status: 500 }
    );
  }
}

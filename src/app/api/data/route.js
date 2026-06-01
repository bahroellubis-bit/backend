// ============================================================
// File: src/app/api/data/route.js
// Fungsi: Route Handler API Next.js terproteksi yang menyajikan
// data dari Firebase Firestore. Endpoint ini mengimplementasikan
// otentikasi berbasis JSON Web Token (JWT).
// Hanya mengizinkan akses jika klien mengirimkan header 'Authorization'
// dengan format 'Bearer <token_jwt_yang_sah>'.
// Jika valid, mengembalikan data dari Firestore; jika tidak,
// mengembalikan respon 401 Unauthorized.
// ============================================================

import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";

// Mengambil JWT_SECRET dari environment variable
const JWT_SECRET = process.env.JWT_SECRET || "default_secret_fallback_key";
const COLLECTION_NAME = "data_tugas";

export async function GET(request) {
  try {
    // 1. Membaca Header Authorization dari request
    const authHeader = request.headers.get("authorization");

    // Validasi keberadaan header Authorization dan format 'Bearer '
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        {
          success: false,
          message: "Akses ditolak. Token Authorization tidak ditemukan atau format salah. Gunakan format: Bearer <token_jwt>."
        },
        { status: 401 }
      );
    }

    // 2. Ekstraksi token dari string 'Bearer <token>'
    const token = authHeader.split(" ")[1];

    try {
      // 3. Verifikasi tanda tangan token JWT menggunakan JWT_SECRET
      const decoded = jwt.verify(token, JWT_SECRET);

      // Jika verifikasi lolos, ambil data dari Firebase Firestore
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // 4. Mengembalikan respon sukses 200 beserta data dari Firestore
      return NextResponse.json(
        {
          success: true,
          message: "Otentikasi token berhasil! Data Firestore berhasil diambil.",
          authorizedUser: {
            email: decoded.email,
            nama: decoded.nama,
            role: decoded.role
          },
          totalItems: items.length,
          data: items
        },
        { status: 200 }
      );

    } catch (err) {
      // Menangani error spesifik verifikasi JWT
      if (err.name === "TokenExpiredError") {
        return NextResponse.json(
          { success: false, message: "Akses ditolak. Token JWT telah kedaluwarsa." },
          { status: 401 }
        );
      }
      return NextResponse.json(
        { success: false, message: "Akses ditolak. Token JWT tidak valid atau telah dimodifikasi." },
        { status: 401 }
      );
    }

  } catch (error) {
    console.error("Protected API Error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan internal pada server." },
      { status: 500 }
    );
  }
}

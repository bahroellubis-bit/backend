// ============================================================
// File: src/components/ProtectedRoute.js
// Fungsi: Komponen Higher-Order yang melindungi halaman agar
// hanya bisa diakses oleh user yang sudah login.
// Jika user belum login, akan otomatis diarahkan (redirect)
// ke halaman /login.
// Digunakan untuk membungkus halaman yang membutuhkan
// autentikasi seperti Dashboard dan halaman CRUD.
// ============================================================

"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedRoute({ children }) {
  // Mengambil data user dan status loading dari AuthContext
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Jika loading sudah selesai dan tidak ada user yang login,
    // redirect ke halaman login
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // Tampilkan loading spinner saat mengecek status autentikasi
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="flex flex-col items-center gap-4">
          <svg
            className="animate-spin h-10 w-10 text-purple-400"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <p className="text-gray-400 text-sm">Memuat...</p>
        </div>
      </div>
    );
  }

  // Jika tidak ada user, jangan render apapun (sedang redirect)
  if (!user) {
    return null;
  }

  // Jika user sudah login, render halaman yang dilindungi
  return <>{children}</>;
}

// ============================================================
// File: src/context/AuthContext.js
// Fungsi: Membuat Context untuk Authentication menggunakan
// React Context API. Context ini menyimpan data user yang
// sedang login dan menyediakan fungsi logout.
// onAuthStateChanged dari Firebase akan memantau perubahan
// status autentikasi secara real-time (login/logout).
// Semua komponen anak (children) dapat mengakses data user
// melalui hook useAuth().
// ============================================================

"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

// Membuat context baru untuk menyimpan data autentikasi
const AuthContext = createContext({});

// Custom hook untuk mengakses AuthContext dari komponen manapun
// Contoh penggunaan: const { user, logout } = useAuth();
export const useAuth = () => useContext(AuthContext);

// AuthProvider: Komponen pembungkus (wrapper) yang menyediakan
// data autentikasi ke seluruh aplikasi
export function AuthProvider({ children }) {
  // State untuk menyimpan data user yang sedang login
  const [user, setUser] = useState(null);
  // State loading untuk menunggu pengecekan status auth selesai
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // onAuthStateChanged: listener Firebase yang otomatis
    // terpanggil setiap kali status autentikasi berubah
    // (user login, logout, atau refresh halaman)
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Jika user terdeteksi login, simpan datanya ke state
        setUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
        });
      } else {
        // Jika tidak ada user (logout), set state ke null
        setUser(null);
      }
      setLoading(false);
    });

    // Cleanup: menghapus listener saat komponen di-unmount
    // untuk mencegah memory leak
    return () => unsubscribe();
  }, []);

  // Fungsi logout: mengeluarkan user dari Firebase Auth
  const logout = async () => {
    setUser(null);
    await signOut(auth);
  };

  return (
    // Menyediakan nilai user, loading, dan logout ke semua
    // komponen anak melalui Context Provider
    <AuthContext.Provider value={{ user, loading, logout }}>
      {/* Hanya render children setelah loading selesai
          untuk mencegah flash of unauthenticated content */}
      {!loading && children}
    </AuthContext.Provider>
  );
}

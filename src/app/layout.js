// ============================================================
// File: src/app/layout.js
// Fungsi: Root Layout untuk seluruh aplikasi Next.js.
// File ini membungkus semua halaman dengan:
// 1. Font Google (Geist Sans & Geist Mono)
// 2. AuthProvider - agar data autentikasi tersedia di semua halaman
// 3. Global CSS styles
// Metadata digunakan untuk SEO (title & description).
// ============================================================

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Tugas Backend — Aplikasi Akademik",
  description:
    "Aplikasi web untuk kebutuhan akademik dengan fitur Authentication dan CRUD Data menggunakan Firebase",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* AuthProvider membungkus seluruh aplikasi agar
            data user dapat diakses dari halaman manapun */}
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

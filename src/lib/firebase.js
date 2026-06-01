// ============================================================
// File: src/lib/firebase.js
// Fungsi: Menginisialisasi dan mengekspor instance Firebase App
// dan Firebase Authentication. File ini menjadi pusat konfigurasi
// Firebase yang digunakan di seluruh aplikasi.
// Menggunakan process.env (environment variables) agar API key
// dan kredensial lainnya tidak ter-expose di source code.
// ============================================================

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Konfigurasi Firebase menggunakan environment variables
// yang didefinisikan di file .env.local
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Inisialisasi Firebase App. Menggunakan getApps() untuk
// mencegah inisialisasi ganda (re-initialization) saat
// hot reload di development mode.
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Mengekspor instance Auth untuk digunakan di halaman
// Login dan Register
const auth = getAuth(app);

// Mengekspor instance Firestore untuk digunakan di
// fitur CRUD (Create, Read, Update, Delete) data
const db = getFirestore(app);

export { app, auth, db };

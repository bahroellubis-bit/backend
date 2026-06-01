// ============================================================
// File: src/app/dashboard/page.js
// Fungsi: Halaman Dashboard utama yang hanya bisa diakses
// oleh user yang sudah login (dilindungi oleh ProtectedRoute).
// Halaman ini menampilkan:
// 1. Navbar dengan info user dan tombol logout
// 2. Form untuk menambah/mengedit data (Create & Update)
// 3. Tabel untuk menampilkan data dari Firestore (Read)
// 4. Tombol Edit dan Hapus pada setiap baris data (Update & Delete)
// Semua operasi CRUD terhubung langsung ke Firebase Firestore.
// ============================================================

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function DashboardPage() {
  return (
    // Membungkus halaman dengan ProtectedRoute agar hanya
    // user yang sudah login yang bisa mengakses
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { user, logout } = useAuth();
  const router = useRouter();

  // ===== STATE MANAGEMENT =====
  // State untuk menyimpan daftar data dari Firestore
  const [items, setItems] = useState([]);
  // State untuk input form (nama dan deskripsi)
  const [formData, setFormData] = useState({ nama: "", deskripsi: "" });
  // State untuk menandai apakah sedang dalam mode edit
  const [editId, setEditId] = useState(null);
  // State untuk loading
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  // State untuk pesan sukses
  const [successMsg, setSuccessMsg] = useState("");
  // State untuk modal konfirmasi hapus
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, nama: "" });

  // Nama collection di Firestore
  const COLLECTION_NAME = "data_tugas";

  // ===== READ: Mengambil semua data dari Firestore =====
  // Fungsi ini dipanggil saat halaman pertama kali dimuat
  // dan setelah setiap operasi CRUD berhasil
  const fetchData = async () => {
    try {
      // Membuat query untuk mengambil data, diurutkan
      // berdasarkan waktu pembuatan (terbaru di atas)
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);

      // Mengubah snapshot Firestore menjadi array objek
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id, // ID unik dokumen dari Firestore
        ...doc.data(), // Spread semua field data
      }));

      setItems(data);
    } catch (error) {
      console.error("Error mengambil data:", error);
    } finally {
      setLoading(false);
    }
  };

  // useEffect: memanggil fetchData saat komponen dimuat
  useEffect(() => {
    fetchData();
  }, []);

  // Fungsi untuk menampilkan pesan sukses sementara
  const showSuccess = (message) => {
    setSuccessMsg(message);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // ===== CREATE & UPDATE: Menambah atau mengubah data =====
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editId) {
        // MODE UPDATE: Mengubah data yang sudah ada di Firestore
        // doc() mereferensikan dokumen spesifik berdasarkan ID
        const docRef = doc(db, COLLECTION_NAME, editId);
        await updateDoc(docRef, {
          nama: formData.nama,
          deskripsi: formData.deskripsi,
          updatedAt: serverTimestamp(), // Timestamp otomatis dari server
        });
        showSuccess("Data berhasil diperbarui!");
        setEditId(null); // Keluar dari mode edit
      } else {
        // MODE CREATE: Menambah data baru ke Firestore
        // addDoc() otomatis membuat ID unik untuk dokumen baru
        await addDoc(collection(db, COLLECTION_NAME), {
          nama: formData.nama,
          deskripsi: formData.deskripsi,
          createdAt: serverTimestamp(), // Timestamp pembuatan
          userId: user.uid, // Menyimpan ID user yang membuat data
        });
        showSuccess("Data berhasil ditambahkan!");
      }

      // Reset form dan ambil ulang data terbaru
      setFormData({ nama: "", deskripsi: "" });
      await fetchData();
    } catch (error) {
      console.error("Error menyimpan data:", error);
    } finally {
      setSubmitting(false);
    }
  };

  // ===== EDIT: Mengisi form dengan data yang akan diedit =====
  const handleEdit = (item) => {
    setFormData({ nama: item.nama, deskripsi: item.deskripsi });
    setEditId(item.id);
    // Scroll ke form agar user bisa langsung mengedit
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ===== DELETE: Menghapus data dari Firestore =====
  const handleDelete = async (id) => {
    try {
      // doc() mereferensikan dokumen yang akan dihapus
      await deleteDoc(doc(db, COLLECTION_NAME, id));
      showSuccess("Data berhasil dihapus!");
      setDeleteModal({ show: false, id: null, nama: "" });
      // Ambil ulang data setelah penghapusan
      await fetchData();
    } catch (error) {
      console.error("Error menghapus data:", error);
    }
  };

  // Fungsi untuk membatalkan mode edit
  const handleCancelEdit = () => {
    setEditId(null);
    setFormData({ nama: "", deskripsi: "" });
  };

  // Fungsi logout dan redirect ke halaman login
  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  // Fungsi helper untuk format tanggal
  const formatDate = (timestamp) => {
    if (!timestamp) return "-";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* ===== NAVBAR ===== */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-slate-900/80 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Nama Aplikasi */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-tr from-purple-500 to-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <span className="text-white font-bold text-lg hidden sm:block">Tugas Backend</span>
            </div>

            {/* User Info & Logout */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 text-sm text-gray-300">
                <div className="w-8 h-8 bg-gradient-to-tr from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                  {user?.displayName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <span>{user?.displayName || user?.email}</span>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm text-gray-300 hover:text-white border border-white/10 hover:border-white/30 rounded-lg transition-all duration-200 flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Keluar
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* ===== PESAN SUKSES ===== */}
        {successMsg && (
          <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 px-4 py-3 rounded-xl text-sm flex items-center gap-2 animate-fade-in">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {successMsg}
          </div>
        )}

        {/* ===== FORM INPUT DATA (CREATE & UPDATE) ===== */}
        <section className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-xl p-6">
          <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {editId ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              )}
            </svg>
            {editId ? "Edit Data" : "Tambah Data Baru"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Input Nama */}
              <div className="space-y-2">
                <label htmlFor="nama" className="block text-sm font-medium text-gray-300">
                  Nama
                </label>
                <input
                  id="nama"
                  type="text"
                  placeholder="Masukkan nama..."
                  value={formData.nama}
                  onChange={(e) =>
                    setFormData({ ...formData, nama: e.target.value })
                  }
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200"
                />
              </div>

              {/* Input Deskripsi */}
              <div className="space-y-2">
                <label htmlFor="deskripsi" className="block text-sm font-medium text-gray-300">
                  Deskripsi
                </label>
                <input
                  id="deskripsi"
                  type="text"
                  placeholder="Masukkan deskripsi..."
                  value={formData.deskripsi}
                  onChange={(e) =>
                    setFormData({ ...formData, deskripsi: e.target.value })
                  }
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200"
                />
              </div>
            </div>

            {/* Tombol Submit & Cancel */}
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Menyimpan...
                  </>
                ) : editId ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Perbarui Data
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    Simpan Data
                  </>
                )}
              </button>

              {/* Tombol Batal Edit (hanya tampil saat mode edit) */}
              {editId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-6 py-3 text-gray-300 hover:text-white border border-white/10 hover:border-white/30 rounded-xl transition-all duration-200"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </section>

        {/* ===== TABEL DATA (READ) ===== */}
        <section className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 border-b border-white/10">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
              Daftar Data
              <span className="ml-2 text-xs font-normal bg-white/10 text-gray-300 px-2.5 py-1 rounded-full">
                {items.length} item
              </span>
            </h2>
          </div>

          {loading ? (
            // Loading state
            <div className="flex items-center justify-center py-16">
              <div className="flex flex-col items-center gap-3">
                <svg className="animate-spin h-8 w-8 text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <p className="text-gray-400 text-sm">Memuat data...</p>
              </div>
            </div>
          ) : items.length === 0 ? (
            // Empty state
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mb-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p className="text-lg font-medium mb-1">Belum ada data</p>
              <p className="text-sm">Mulai tambahkan data melalui form di atas.</p>
            </div>
          ) : (
            // Tabel data
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-gray-400 bg-white/5">
                    <th className="px-6 py-4 font-medium">No</th>
                    <th className="px-6 py-4 font-medium">Nama</th>
                    <th className="px-6 py-4 font-medium">Deskripsi</th>
                    <th className="px-6 py-4 font-medium">Tanggal</th>
                    <th className="px-6 py-4 font-medium text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {items.map((item, index) => (
                    <tr
                      key={item.id}
                      className="hover:bg-white/5 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 text-sm text-white font-medium">
                        {item.nama}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300 max-w-xs truncate">
                        {item.deskripsi}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          {/* Tombol Edit */}
                          <button
                            onClick={() => handleEdit(item)}
                            className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-all duration-200"
                            title="Edit data"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          {/* Tombol Hapus */}
                          <button
                            onClick={() =>
                              setDeleteModal({ show: true, id: item.id, nama: item.nama })
                            }
                            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all duration-200"
                            title="Hapus data"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* ===== MODAL KONFIRMASI HAPUS ===== */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-800 border border-white/10 rounded-2xl shadow-2xl p-6 w-full max-w-sm space-y-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white">Hapus Data</h3>
            </div>
            <p className="text-sm text-gray-300">
              Apakah Anda yakin ingin menghapus{" "}
              <span className="font-semibold text-white">&quot;{deleteModal.nama}&quot;</span>?
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteModal({ show: false, id: null, nama: "" })}
                className="px-4 py-2 text-sm text-gray-300 hover:text-white border border-white/10 hover:border-white/30 rounded-xl transition-all duration-200"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteModal.id)}
                className="px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-500 rounded-xl shadow-lg shadow-red-500/25 transition-all duration-200"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

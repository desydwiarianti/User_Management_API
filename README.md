**Dokumentasi Postman:** 
https://documenter.getpostman.com/view/49186923/2sB3QRnSKz

---

## Ringkasan Fitur

- **Terdapat register**  
- **Autentikasi JWT**  
  Login yang menghasilkan Token JWT. Token melindungi semua endpoint CRUD.

- **CRUD Data User**  
  Implementasi lengkap Create, Read, Update, Delete data user. Data minimal: id, username, email, password (di-hash), role, avatar_url.

- **Kontrol Akses ID**  
  Fitur keamanan: User hanya dapat mengedit dan menghapus data profilnya sendiri yang harus menggunakan token dan ID milik pribadi.

- **Validasi Input**  
  Validasi format Email (Regex) dan panjang Password (minimal 8 karakter, harus ada huruf besar, huruf kecil, dan angka).

- **Kontrol Akses Admin** 
Endpoint untuk melihat semua user (get all users) hanya dapat diakses oleh user dengan role admin. User biasa hanya bisa melihat data dirinya sendiri.

- **Pencatatan Waktu**  
  Kolom created_at dicatat saat user dibuat, dan updated_at diperbarui otomatis setiap kali profil diubah.

- **Upload File**  
  Menggunakan Cloudinary untuk penyimpanan foto profil (avatar_url).

- **Keamanan Server**  
  Menggunakan Helmet (HTTP security headers) dan CORS (membatasi domain).

- **Konfigurasi Sensitif**  
  Menggunakan file `.env` untuk menyimpan semua secret key.

---

## Teknologi yang Digunakan

- Node.js v22+  
- Express.js  
- PostgreSQL  
- bcryptjs  
- jsonwebtoken (JWT)  
- multer  
- Cloudinary SDK  
- dotenv  
- Helmet & CORS  
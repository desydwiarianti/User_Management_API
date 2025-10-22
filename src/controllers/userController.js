import pool from '../config/db.js';
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';
import bcrypt from 'bcryptjs';

// Semua user
export const getUsers = async (req, res) => {
  try {
    // Hanya admin yang bisa lihat semua user
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: only admin can view all users' });
    }

    const { rows } = await pool.query(
      'SELECT id, username, email, role, avatar_url, created_at, updated_at FROM users ORDER BY id'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Fetch users failed', error: err.message });
  }
};

// User dari ID dengan kontrol akses
export const getUserById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    // Hanya user sendiri atau admin
    if (req.user.id !== id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: cannot view other user' });
    }

    const { rows } = await pool.query(
      'SELECT id, username, email, role, avatar_url, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );
    if (!rows.length) return res.status(404).json({ message: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Get user failed', error: err.message });
  }
};

// Update profil user
export const updateUser = async (req, res) => {
  try {
    const id = Number(req.params.id);

    // Hanya user sendiri atau admin
    if (req.user.id !== id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only edit your own profile' });
    }

    const { username, email, password } = req.body;
    if (!username && !email && !password) {
      return res.status(400).json({ message: 'No data to update' });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res.status(400).json({ message: 'Invalid email format' });
    if (password && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password))
      return res.status(400).json({ message: 'Password must be min 8 chars, include upper, lower, digit' });

    const parts = [];
    const values = [];
    let idx = 1;

    if (username) { parts.push(`username = $${idx++}`); values.push(username); }
    if (email) { parts.push(`email = $${idx++}`); values.push(email); }
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      parts.push(`password = $${idx++}`);
      values.push(hashed);
    }

    parts.push('updated_at = now()');
    const query = `UPDATE users SET ${parts.join(', ')} WHERE id = $${idx} RETURNING id, username, email, role, avatar_url, updated_at`;
    values.push(id);

    const { rows } = await pool.query(query, values);
    if (!rows.length) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'Profile updated', user: rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ message: 'Email or username already exists' });
    console.error(err);
    res.status(500).json({ message: 'Update failed', error: err.message });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const id = Number(req.params.id);

    // Hanya user sendiri atau admin
    if (req.user.id !== id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own account' });
    }

    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Delete failed', error: err.message });
  }
};

// Upload avatar (token user)
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const uploadStream = () => new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder: 'avatars' }, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
      streamifier.createReadStream(req.file.buffer).pipe(stream);
    });

    const result = await uploadStream();
    const userId = req.user.id; // token dipakai

    await pool.query('UPDATE users SET avatar_url = $1, updated_at = now() WHERE id = $2', [result.secure_url, userId]);

    res.json({ message: 'Avatar uploaded', url: result.secure_url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
};

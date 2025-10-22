import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import cloudinary from './src/config/cloudinary.js'; 
import authRoutes from './src/routes/authRoutes.js';
import userRoutes from './src/routes/userRoutes.js';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000; // 


console.log('✅ ENV CHECK:');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Exists' : '❌ Missing');
console.log('CLOUDINARY CONFIG:', {
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_KEY ? '✅ Exists' : '❌ Missing',
  api_secret: process.env.CLOUDINARY_SECRET ? '✅ Exists' : '❌ Missing',
});

cloudinary.api.ping()
  .then(res => console.log('✅ Cloudinary Connected:', res))
  .catch(err => console.error('❌ Cloudinary Error:', err.message));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
const corsOrigin = process.env.CORS_ORIGIN || '*';
const origins = corsOrigin === '*' ? '*' : corsOrigin.split(',').map(s => s.trim());
app.use(cors({
  origin: origins,
  methods: ['GET', 'POST', 'PUT', 'DELETE']
}));

// Keamanan
app.use(helmet());

// Routes
app.use('/api/auth', authRoutes);  // contoh: POST http://localhost:3000/api/auth/register
app.use('/api/users', userRoutes); // contoh: GET http://localhost:3000/api/users

// Tes route
app.get('/', (req, res) => {
  res.json({ message: '✅ API User Management running on port 3000', time: new Date() });
});

// Error Handler 
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

// Jalankan Server
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

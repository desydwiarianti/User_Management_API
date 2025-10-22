import express from 'express';
import {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  uploadAvatar
} from '../controllers/userController.js';
import { verifyToken, ensureOwnerOrAdmin } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();


router.get('/', verifyToken, getUsers);
router.get('/:id', verifyToken, getUserById);
router.put('/:id', verifyToken, ensureOwnerOrAdmin, updateUser);
router.delete('/:id', verifyToken, ensureOwnerOrAdmin, deleteUser);

// UPLOAD avatar 
router.post(
  '/avatar',                
  verifyToken,              
  upload.single('file'),    
  uploadAvatar              
);

export default router;

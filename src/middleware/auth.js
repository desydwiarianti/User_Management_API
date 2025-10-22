import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

export const verifyToken = (req, res, next) => {
  try {
    const header = req.headers['authorization'];
    const token = header && header.split(' ')[1];
    if (!token) return res.status(403).json({ message: 'Token missing' });

    jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
      if (err) return res.status(401).json({ message: 'Invalid or expired token' });
      req.user = payload; // { id, email, role, iat, exp }
      next();
    });
  } catch (err) {
    next(err);
  }
};


export const ensureOwnerOrAdmin = (req, res, next) => {
  const paramId = Number(req.params.id);
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  if (req.user.role === 'admin' || req.user.id === paramId) return next();
  return res.status(403).json({ message: 'Forbidden: not owner' });
};

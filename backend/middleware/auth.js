const jwt = require('jsonwebtoken');
const { User } = require('../models');

const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next); // async error wrapper

const protect = ah(async (req, res, next) => {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return res.status(401).json({ message: 'Please log in' });
  try {
    const { id } = jwt.verify(h.slice(7), process.env.JWT_SECRET);
    req.user = await User.findById(id).select('-password');
    if (!req.user) throw new Error();
    next();
  } catch { res.status(401).json({ message: 'Session expired, please log in again' }); }
});

const adminOnly = (req, res, next) =>
  req.user?.role === 'admin' ? next() : res.status(403).json({ message: 'Admin access only' });

module.exports = { ah, protect, adminOnly };

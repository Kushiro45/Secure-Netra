// backend/authMiddleware.js

// backend/authMiddleware.js

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'a_default_secret_for_dev';

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decodedPayload = jwt.verify(token, JWT_SECRET);
    req.user = decodedPayload;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Forbidden: Invalid or expired token' });
  }
};

// NEW: Add the adminOnly middleware for Role-Based Access Control (RBAC).
const adminOnly = (req, res, next) => {
  // This middleware should run *after* the authMiddleware.
  // It relies on `req.user` being set by the previous middleware.
  if (req.user && req.user.role === 'Admin') {
    // If the user's role is 'Admin', allow them to proceed.
    next();
  } else {
    // If the user is not an admin, deny access.
    return res.status(403).json({ message: 'Forbidden: Admin access required.' });
  }
};

// MODIFIED: Export both middleware functions as an object.
module.exports = {
  authMiddleware,
  adminOnly
};
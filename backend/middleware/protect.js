const jwt  = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect — verifies the Bearer token and attaches req.user.
 * Use on any route that requires a logged-in user.
 */
const protect = async (req, res, next) => {
  try {
    // Accept token from Authorization header or cookie
    let token;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authenticated. Please log in.' });
    }

    // Verify signature + expiry
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Confirm user still exists in DB
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists.' });
    }

    req.user = user;   // available to all downstream handlers
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired. Please log in again.' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token.' });
    }
    res.status(500).json({ message: err.message });
  }
};

/**
 * requireAdmin — must be used AFTER protect.
 * Rejects non-admin users with 403.
 */
const requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  res.status(403).json({ message: 'Access denied. Admins only.' });
};

module.exports = { protect, requireAdmin };

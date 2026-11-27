const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, staffCode: user.staffCode },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { identifier, email, password } = req.body;
    const loginKey = (identifier || email || '').trim();

    if (!loginKey || !password) {
      return res.status(400).json({ message: 'Email/Staff Code and password are required' });
    }

    const user = await User.findOne({
      $or: [
        { email: loginKey.toLowerCase() },
        { staffCode: loginKey.toUpperCase() },
      ],
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.status === 'terminated') {
      return res.status(403).json({
        message: 'Your account has been terminated and access is blocked. Please contact the administrator.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user);

    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        staffCode: user.staffCode,
        phone: user.phone,
        specialty: user.specialty,
        baseSalary: user.baseSalary,
        status: user.status,
        joinedAt: user.joinedAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};

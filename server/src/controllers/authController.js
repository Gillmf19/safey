const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(user) {
  return jwt.sign(
    { sub: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function register(req, res) {
  const { username, password } = req.body || {};

  if (!username || !password || typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Body must include non-empty username and password strings.',
    });
  }

  const u = username.trim();
  if (u.length < 2 || password.length < 4) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Username must be at least 2 characters; password at least 4.',
    });
  }

  try {
    const created = User.create(u, password);
    return res.status(201).json({
      message: 'User registered.',
      user: { id: created.id, username: created.username },
    });
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({
        error: 'Conflict',
        message: 'Username already taken.',
      });
    }
    throw e;
  }
}

function login(req, res) {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Body must include username and password.',
    });
  }

  const user = User.findByUsername(String(username).trim());
  if (!user || !User.verifyPassword(password, user.password_hash)) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid username or password.',
    });
  }

  const token = signToken({ id: user.id, username: user.username });
  return res.status(200).json({
    token,
    user: { id: user.id, username: user.username },
  });
}

module.exports = { register, login };

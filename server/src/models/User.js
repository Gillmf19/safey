const bcrypt = require('bcryptjs');
const { db } = require('../config/database');

const rounds = 10;

function create(username, password) {
  const passwordHash = bcrypt.hashSync(password, rounds);
  const stmt = db.prepare(
    'INSERT INTO users (username, password_hash) VALUES (?, ?)'
  );
  const result = stmt.run(username, passwordHash);
  return { id: Number(result.lastInsertRowid), username };
}

function findByUsername(username) {
  return db
    .prepare('SELECT id, username, password_hash FROM users WHERE username = ?')
    .get(username);
}

function verifyPassword(plain, passwordHash) {
  return bcrypt.compareSync(plain, passwordHash);
}

module.exports = {
  create,
  findByUsername,
  verifyPassword,
};

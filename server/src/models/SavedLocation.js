const { db } = require('../config/database');

const SELECT =
  'SELECT id, user_id AS userId, lat, lon, address, label, type, saved_at AS savedAt, updated_at AS updatedAt FROM locations';

function listByUserId(userId) {
  return db
    .prepare(
      `${SELECT} WHERE user_id = ? ORDER BY saved_at DESC`
    )
    .all(userId);
}

function findByIdForUser(userId, id) {
  return db
    .prepare(`${SELECT} WHERE user_id = ? AND id = ?`)
    .get(userId, id);
}

function create(userId, { lat, lon, address, label, type }) {
  const now = Date.now();
  const stmt = db.prepare(
    `INSERT INTO locations (user_id, lat, lon, address, label, type, saved_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const r = stmt.run(userId, lat, lon, address, label, type, now, now);
  return findByIdForUser(userId, Number(r.lastInsertRowid));
}

function updateForUser(userId, id, patch) {
  const row = findByIdForUser(userId, id);
  if (!row) return null;

  const lat = patch.lat !== undefined ? patch.lat : row.lat;
  const lon = patch.lon !== undefined ? patch.lon : row.lon;
  const address = patch.address !== undefined ? patch.address : row.address;
  const label = patch.label !== undefined ? patch.label : row.label;
  const type = patch.type !== undefined ? patch.type : row.type;

  const now = Date.now();
  db.prepare(
    `UPDATE locations SET lat = ?, lon = ?, address = ?, label = ?, type = ?, updated_at = ?
     WHERE user_id = ? AND id = ?`
  ).run(lat, lon, address, label, type, now, userId, id);

  return findByIdForUser(userId, id);
}

function deleteForUser(userId, id) {
  const r = db
    .prepare('DELETE FROM locations WHERE user_id = ? AND id = ?')
    .run(userId, id);
  return r.changes > 0;
}

module.exports = {
  listByUserId,
  findByIdForUser,
  create,
  updateForUser,
  deleteForUser,
};

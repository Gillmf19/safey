const SavedLocation = require('../models/SavedLocation');

const TYPES = new Set(['safe', 'unsafe', 'favorite']);

function list(req, res) {
  const rows = SavedLocation.listByUserId(Number(req.user.id));
  const locations = rows.map(
    ({ id, lat, lon, address, label, type, savedAt }) => ({
      id,
      lat,
      lon,
      address,
      label,
      type,
      savedAt,
    })
  );
  res.status(200).json({ locations });
}

function create(req, res) {
  const { lat, lon, address, label, type } = req.body || {};

  if (
    lat === undefined ||
    lon === undefined ||
    address === undefined ||
    label === undefined ||
    type === undefined
  ) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Body must include lat, lon, address, label, and type.',
    });
  }

  const latitude = Number(lat);
  const longitude = Number(lon);
  if (
    Number.isNaN(latitude) ||
    Number.isNaN(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid lat or lon.',
    });
  }

  if (typeof address !== 'string' || typeof label !== 'string') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'address and label must be strings.',
    });
  }

  if (!TYPES.has(type)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'type must be safe, unsafe, or favorite.',
    });
  }

  const row = SavedLocation.create(Number(req.user.id), {
    lat: latitude,
    lon: longitude,
    address: address.trim(),
    label: label.trim() || 'Unnamed Location',
    type,
  });

  return res.status(201).json({
    id: row.id,
    lat: row.lat,
    lon: row.lon,
    address: row.address,
    label: row.label,
    type: row.type,
    savedAt: row.savedAt,
  });
}

function update(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid location id.',
    });
  }

  const patch = req.body || {};
  const out = {};

  if (patch.lat !== undefined) {
    const v = Number(patch.lat);
    if (Number.isNaN(v) || v < -90 || v > 90) {
      return res.status(400).json({ error: 'Bad Request', message: 'Invalid lat.' });
    }
    out.lat = v;
  }
  if (patch.lon !== undefined) {
    const v = Number(patch.lon);
    if (Number.isNaN(v) || v < -180 || v > 180) {
      return res.status(400).json({ error: 'Bad Request', message: 'Invalid lon.' });
    }
    out.lon = v;
  }
  if (patch.address !== undefined) {
    if (typeof patch.address !== 'string') {
      return res.status(400).json({ error: 'Bad Request', message: 'address must be a string.' });
    }
    out.address = patch.address.trim();
  }
  if (patch.label !== undefined) {
    if (typeof patch.label !== 'string') {
      return res.status(400).json({ error: 'Bad Request', message: 'label must be a string.' });
    }
    out.label = patch.label.trim() || 'Unnamed Location';
  }
  if (patch.type !== undefined) {
    if (!TYPES.has(patch.type)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'type must be safe, unsafe, or favorite.',
      });
    }
    out.type = patch.type;
  }

  if (Object.keys(out).length === 0) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Provide at least one field to update (lat, lon, address, label, type).',
    });
  }

  const row = SavedLocation.updateForUser(Number(req.user.id), id, out);
  if (!row) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'Location not found.',
    });
  }

  return res.status(200).json({
    id: row.id,
    lat: row.lat,
    lon: row.lon,
    address: row.address,
    label: row.label,
    type: row.type,
    savedAt: row.savedAt,
    updatedAt: row.updatedAt,
  });
}

function destroy(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid location id.',
    });
  }

  const ok = SavedLocation.deleteForUser(Number(req.user.id), id);
  if (!ok) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'Location not found.',
    });
  }

  return res.status(204).send();
}

module.exports = { list, create, update, destroy };

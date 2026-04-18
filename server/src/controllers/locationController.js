/**
 * Reverse geocode via Photon (Komoot) — sin API key; uso razonable según su documentación.
 * Respaldo: Nominatim OSM con User-Agent identificable (puede fallar en algunas redes).
 */
async function reverseGeocodePhoton(lat, lon) {
  const params = new URLSearchParams({ lat: String(lat), lon: String(lon) });
  const url = `https://photon.komoot.io/reverse?${params.toString()}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Photon error ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  const p = data.features?.[0]?.properties;
  if (!p) return null;
  const parts = [
    p.housenumber && p.street ? `${p.housenumber} ${p.street}` : p.street || p.name,
    p.city || p.town || p.district,
    p.state,
    p.country,
  ].filter(Boolean);
  const line = parts.join(', ');
  return line || p.name || null;
}

async function reverseGeocodeNominatim(lat, lon) {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    format: 'json',
  });
  const url = `https://nominatim.openstreetmap.org/reverse?${params.toString()}`;
  const ua =
    process.env.NOMINATIM_USER_AGENT ||
    'LocationApp/1.0 (educational; +https://github.com/)';

  const res = await fetch(url, {
    headers: {
      'User-Agent': ua,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Nominatim error ${res.status}: ${text.slice(0, 200)}`);
  }

  const data = await res.json();
  if (data.display_name) return data.display_name;
  const a = data.address || {};
  return [a.road, a.city || a.town || a.village, a.country].filter(Boolean).join(', ') || null;
}

async function reverseGeocode(lat, lon) {
  const fromPhoton = await reverseGeocodePhoton(lat, lon);
  if (fromPhoton) return fromPhoton;
  return reverseGeocodeNominatim(lat, lon);
}

async function resolveLocation(req, res) {
  const { lat, lon } = req.body || {};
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
      message: 'Body must include valid lat (-90..90) and lon (-180..180).',
    });
  }

  try {
    const address = await reverseGeocode(latitude, longitude);
    if (!address) {
      return res.status(502).json({
        error: 'Bad Gateway',
        message: 'Geocoding service returned no address.',
      });
    }
    return res.status(200).json({ address });
  } catch (err) {
    return res.status(502).json({
      error: 'Bad Gateway',
      message: err.message || 'Geocoding failed.',
    });
  }
}

module.exports = { resolveLocation };

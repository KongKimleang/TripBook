import * as Location from "expo-location";

// Free search based on OpenStreetMap (no key needed). Fine for a course project's light use.
export async function searchPlaces(q, near) {
  const bias = near ? `&lat=${near.latitude}&lon=${near.longitude}` : "";
  const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lang=en${bias}`);
  if (!res.ok) throw new Error("search failed");
  const json = await res.json();
  return json.features.map((f) => {
    const p = f.properties;
    const parts = [p.name, p.street, p.district || p.city || p.county, p.state, p.country].filter(Boolean);
    const unique = parts.filter((x, i) => parts.indexOf(x) === i);
    return {
      id: `${p.osm_type}${p.osm_id}`,
      name: unique[0] || "Pinned place",
      label: unique.join(", "),
      latitude: f.geometry.coordinates[1],
      longitude: f.geometry.coordinates[0],
    };
  });
}

const NUM = "(-?\\d{1,3}(?:\\.\\d+)?)";

// reads coordinates from "11.55, 104.92" or from a Google Maps link
export function parseCoords(text) {
  let t = String(text);
  try { t = decodeURIComponent(t); } catch {}
  const patterns = [
    new RegExp(`!3d${NUM}!4d${NUM}`),                       // the exact place in a Google link
    new RegExp(`@${NUM},${NUM}`),                           // the map centre in a Google link
    new RegExp(`[?&](?:q|ll|query|destination)=${NUM},\\s*${NUM}`),
    new RegExp(`^\\s*${NUM}\\s*,\\s*${NUM}\\s*$`),         // plain coordinates
  ];
  for (const re of patterns) {
    const m = t.match(re);
    if (m) {
      const latitude = parseFloat(m[1]);
      const longitude = parseFloat(m[2]);
      if (Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180) return { latitude, longitude };
    }
  }
  return null;
}

// also follows short Google links (maps.app.goo.gl) to find where they lead
export async function coordsFromText(text) {
  const t = text.trim();
  const direct = parseCoords(t);
  if (direct) return direct;
  if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps)/i.test(t)) {
    try {
      const res = await fetch(t);
      return parseCoords(res.url);
    } catch {}
  }
  return null;
}

// a readable address for a pin, using the phone's own geocoder
export async function reverseLabel({ latitude, longitude }) {
  try {
    const [a] = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (!a) return "";
    const parts = [a.name, a.street, a.district || a.city, a.country].filter(Boolean);
    return parts.filter((x, i) => parts.indexOf(x) === i).join(", ");
  } catch {
    return "";
  }
}
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 86400000;

export const pad = (n) => String(n).padStart(2, "0");
export const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayStr = () => toDateStr(new Date());
export const strToDate = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const toIso = (s) => `${s}T00:00:00.000Z`;
export const dateOnly = (iso) => iso.slice(0, 10);
export const daysBetween = (a, b) =>
  Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DAY_MS);

export function formatDate(s) {
  const [y, m, d] = s.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function formatRange(trip) {
  const a = dateOnly(trip.startDate);
  const b = dateOnly(trip.endDate);
  if (a === b) return formatDate(a);
  const [ya, ma, da] = a.split("-").map(Number);
  const [yb, mb, db] = b.split("-").map(Number);
  if (ya === yb) return `${da} ${MONTHS[ma - 1]} – ${db} ${MONTHS[mb - 1]} ${yb}`;
  return `${formatDate(a)} – ${formatDate(b)}`;
}

export const tripDuration = (trip) =>
  daysBetween(dateOnly(trip.startDate), dateOnly(trip.endDate)) + 1;

export const STATUS_LABEL = {
  upcoming: "Upcoming",
  ongoing: "Ongoing",
  past: "Past",
  cancelled: "Cancelled",
};

// The status rule:
// - cancelled flag set by the organizer -> cancelled
// - dates passed and nothing was recorded (no spending, no photos) -> cancelled
// - dates passed with activity -> past
export function getTripStatus(trip, hasActivity) {
  if (trip.cancelled) return "cancelled";
  const today = todayStr();
  const start = dateOnly(trip.startDate);
  const end = dateOnly(trip.endDate);
  if (end < today) return hasActivity ? "past" : "cancelled";
  if (start > today) return "upcoming";
  return "ongoing";
}

export function formatTime(t) {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h >= 12 ? "PM" : "AM"}`;
}

export function addDays(s, n) {
  const [y, m, d] = s.split("-").map(Number);
  return toDateStr(new Date(y, m - 1, d + n));
}
import { ID, Query } from "react-native-appwrite";
import { databases } from "./appwrite";
import { DB_ID, TABLES } from "./config";
import { dateOnly, getTripStatus, todayStr } from "./dates";
import { deleteFile } from "./files";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function makeCode() {
  let code = "";
  for (let i = 0; i < 6; i++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return code;
}

export async function createTrip(user, data) {
  const trip = await databases.createDocument(DB_ID, TABLES.trips, ID.unique(), {
    ...data,
    ownerId: user.$id,
    inviteCode: makeCode(),
    cancelled: false,
  });
  // the creator is also a member, so the trip shows in their list
  await databases.createDocument(DB_ID, TABLES.members, ID.unique(), {
    tripId: trip.$id,
    userId: user.$id,
    name: user.name,
  });
  return trip;
}

// a finished trip is "past" only if something was recorded in it
async function hasActivity(tripId) {
  const q = [Query.equal("tripId", tripId), Query.limit(1)];
  const [s, p] = await Promise.all([
    databases.listDocuments(DB_ID, TABLES.spendings, q),
    databases.listDocuments(DB_ID, TABLES.photos, q),
  ]);
  return s.total > 0 || p.total > 0;
}

const RANK = { ongoing: 0, upcoming: 1, past: 2, cancelled: 3 };

export async function listMyTrips(userId) {
  const mine = await databases.listDocuments(DB_ID, TABLES.members, [
    Query.equal("userId", userId),
    Query.limit(100),
  ]);
  const ids = mine.documents.map((m) => m.tripId);
  if (ids.length === 0) return [];

  const res = await databases.listDocuments(DB_ID, TABLES.trips, [
    Query.equal("$id", ids),
    Query.limit(100),
  ]);
  const today = todayStr();
  const trips = await Promise.all(
    res.documents.map(async (t) => {
      const ended = dateOnly(t.endDate) < today && !t.cancelled;
      const active = ended ? await hasActivity(t.$id) : false;
      return { ...t, status: getTripStatus(t, active) };
    })
  );
  return trips.sort((a, b) => {
    const soonFirst = a.status === "ongoing" || a.status === "upcoming";
    return (
      RANK[a.status] - RANK[b.status] ||
      (soonFirst ? a.startDate.localeCompare(b.startDate) : b.startDate.localeCompare(a.startDate))
    );
  });
}

export const getTrip = (id) => databases.getDocument(DB_ID, TABLES.trips, id);

// total of all spendings in a trip (0 until Phase 7 adds spending)
async function getTripSpent(tripId) {
  const res = await databases.listDocuments(DB_ID, TABLES.spendings, [
    Query.equal("tripId", tripId),
    Query.limit(500),
  ]);
  return res.documents.reduce((sum, s) => sum + (s.amount || 0), 0);
}

// one trip plus its computed status and total spent, for the detail screen
export async function getTripDetail(id) {
  const trip = await getTrip(id);
  const ended = dateOnly(trip.endDate) < todayStr() && !trip.cancelled;
  const [spent, active] = await Promise.all([
    getTripSpent(id),
    ended ? hasActivity(id) : Promise.resolve(false),
  ]);
  return { ...trip, spent, status: getTripStatus(trip, active) };
}

export const updateTrip = (id, data) => databases.updateDocument(DB_ID, TABLES.trips, id, data);

// deletes the trip and everything that belongs to it
export async function deleteTrip(trip) {
  const children = [TABLES.spendings, TABLES.planlogs, TABLES.plans, TABLES.photos, TABLES.members];
  for (const table of children) {
    while (true) {
      const res = await databases.listDocuments(DB_ID, table, [
        Query.equal("tripId", trip.$id),
        Query.limit(100),
      ]);
      if (res.documents.length === 0) break;
      for (const d of res.documents) {
        if (table === TABLES.photos && d.fileId) await deleteFile(d.fileId).catch(() => {});
        await databases.deleteDocument(DB_ID, table, d.$id);
      }
    }
  }
  if (trip.coverFileId) await deleteFile(trip.coverFileId).catch(() => {});
  await databases.deleteDocument(DB_ID, TABLES.trips, trip.$id);
}
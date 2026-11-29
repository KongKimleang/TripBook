import { ID, Query } from "react-native-appwrite";
import { databases } from "./appwrite";
import { DB_ID, TABLES } from "./config";

export const QR_PREFIX = "TRIPBOOK:";
export const qrValue = (code) => QR_PREFIX + code;

// oldest first, so the organizer (who joined first) is on top
export async function listMembers(tripId) {
  const res = await databases.listDocuments(DB_ID, TABLES.members, [
    Query.equal("tripId", tripId),
    Query.orderAsc("$createdAt"),
    Query.limit(100),
  ]);
  return res.documents;
}

export async function joinTripByCode(user, raw) {
  let code = String(raw || "").trim().toUpperCase();
  if (code.startsWith(QR_PREFIX)) code = code.slice(QR_PREFIX.length);
  if (!/^[A-Z0-9]{6}$/.test(code)) throw new Error("An invite code has 6 letters and numbers.");

  const found = await databases.listDocuments(DB_ID, TABLES.trips, [
    Query.equal("inviteCode", code),
    Query.limit(1),
  ]);
  if (found.documents.length === 0) throw new Error("No trip found with that code.");
  const trip = found.documents[0];

  // joining twice must not create a duplicate member
  const already = await databases.listDocuments(DB_ID, TABLES.members, [
    Query.equal("tripId", trip.$id),
    Query.equal("userId", user.$id),
    Query.limit(1),
  ]);
  if (already.documents.length === 0) {
    await databases.createDocument(DB_ID, TABLES.members, ID.unique(), {
      tripId: trip.$id,
      userId: user.$id,
      name: user.name,
    });
  }
  return trip;
}

export async function leaveTrip(tripId, userId) {
  const res = await databases.listDocuments(DB_ID, TABLES.members, [
    Query.equal("tripId", tripId),
    Query.equal("userId", userId),
    Query.limit(5),
  ]);
  for (const m of res.documents) {
    await databases.deleteDocument(DB_ID, TABLES.members, m.$id);
  }
}
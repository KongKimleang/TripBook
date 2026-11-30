import { ID, Query } from "react-native-appwrite";
import { databases } from "./appwrite";
import { DB_ID, TABLES } from "./config";

export async function listSpendings(tripId) {
  const res = await databases.listDocuments(DB_ID, TABLES.spendings, [
    Query.equal("tripId", tripId),
    Query.orderAsc("$createdAt"),
    Query.limit(500),
  ]);
  return res.documents;
}

export const getSpending = (id) => databases.getDocument(DB_ID, TABLES.spendings, id);

export function createSpending(user, tripId, data) {
  return databases.createDocument(DB_ID, TABLES.spendings, ID.unique(), {
    ...data,
    tripId,
    createdBy: user.$id,
  });
}

export const updateSpending = (id, data) => databases.updateDocument(DB_ID, TABLES.spendings, id, data);

export const deleteSpending = (id) => databases.deleteDocument(DB_ID, TABLES.spendings, id);

// least privilege: who added it, who paid, or the trip organizer
export const canEditSpending = (s, trip, user) =>
  !!user && (user.$id === trip.ownerId || user.$id === s.createdBy || user.$id === s.payerId);
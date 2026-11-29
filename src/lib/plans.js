import { ID, Query } from "react-native-appwrite";
import { databases } from "./appwrite";
import { DB_ID, TABLES } from "./config";
import { deleteFile } from "./files";

export async function listPlans(tripId) {
  const res = await databases.listDocuments(DB_ID, TABLES.plans, [
    Query.equal("tripId", tripId),
    Query.limit(200),
  ]);
  return res.documents.sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
}

// total spent per plan: { planId: amount }. Phase 7 fills the spendings table.
export async function getPlanTotals(tripId) {
  const res = await databases.listDocuments(DB_ID, TABLES.spendings, [
    Query.equal("tripId", tripId),
    Query.limit(500),
  ]);
  const totals = {};
  for (const s of res.documents) {
    if (s.planId) totals[s.planId] = (totals[s.planId] || 0) + (s.amount || 0);
  }
  return totals;
}

export const getPlan = (id) => databases.getDocument(DB_ID, TABLES.plans, id);

export function createPlan(user, tripId, data) {
  return databases.createDocument(DB_ID, TABLES.plans, ID.unique(), {
    ...data,
    tripId,
    createdBy: user.$id,
    createdByName: user.name,
  });
}

export const updatePlan = (id, data) => databases.updateDocument(DB_ID, TABLES.plans, id, data);

// deletes a plan, its notes and photos. Its spendings are kept as "outside plan".
export async function deletePlan(plan) {
  const loop = async (table, each) => {
    while (true) {
      const res = await databases.listDocuments(DB_ID, table, [Query.equal("planId", plan.$id), Query.limit(100)]);
      if (res.documents.length === 0) break;
      for (const d of res.documents) await each(d);
    }
  };
  await loop(TABLES.planlogs, (d) => databases.deleteDocument(DB_ID, TABLES.planlogs, d.$id));
  await loop(TABLES.photos, async (d) => {
    if (d.fileId) await deleteFile(d.fileId).catch(() => {});
    await databases.deleteDocument(DB_ID, TABLES.photos, d.$id);
  });
  const sp = await databases.listDocuments(DB_ID, TABLES.spendings, [Query.equal("planId", plan.$id), Query.limit(100)]);
  for (const s of sp.documents) await databases.updateDocument(DB_ID, TABLES.spendings, s.$id, { planId: null });
  await databases.deleteDocument(DB_ID, TABLES.plans, plan.$id);
}

export async function listLogs(planId) {
  const res = await databases.listDocuments(DB_ID, TABLES.planlogs, [
    Query.equal("planId", planId),
    Query.orderAsc("$createdAt"),
    Query.limit(100),
  ]);
  return res.documents;
}

export function addLog(user, plan, text) {
  return databases.createDocument(DB_ID, TABLES.planlogs, ID.unique(), {
    tripId: plan.tripId,
    planId: plan.$id,
    userId: user.$id,
    userName: user.name,
    text,
  });
}

export const deleteLog = (id) => databases.deleteDocument(DB_ID, TABLES.planlogs, id);
import { Asset } from "expo-asset";
import { SUGGESTED } from "../data/suggested";
import { addDays, toIso } from "./dates";
import { uploadImage } from "./files";
import { createPlan } from "./plans";
import { createTrip } from "./trips";

export const getSuggested = (id) => SUGGESTED.find((s) => s.id === id);

export const sortedSuggested = () => [...SUGGESTED].sort((a, b) => a.rank - b.rank);

// upload the plan's bundled picture so the new trip gets it as its cover
async function uploadTemplateImage(mod) {
  if (!mod) return null;
  try {
    const asset = Asset.fromModule(mod);
    await asset.downloadAsync();
    return await uploadImage({
      uri: asset.localUri || asset.uri,
      fileName: `cover-${Date.now()}.jpg`,
      mimeType: "image/jpeg",
    });
  } catch {
    return null; // a trip without a cover is better than no trip
  }
}

// copy a template into the user's own trip, starting on the chosen date
export async function takeSuggestedPlan(user, s, startStr) {
  const trip = await createTrip(user, {
    title: s.title,
    fromPlace: s.fromPlace,
    destination: s.destination,
    startDate: toIso(startStr),
    endDate: toIso(addDays(startStr, s.days - 1)),
    note: s.summary,
    coverFileId: await uploadTemplateImage(s.image),
  });
  for (const item of s.items) {
    await createPlan(user, trip.$id, {
      day: item.day,
      title: item.title,
      time: item.time,
      note: item.note ?? "",
      placeName: item.placeName ?? "",
      latitude: item.latitude ?? null,
      longitude: item.longitude ?? null,
    });
  }
  return trip;
}
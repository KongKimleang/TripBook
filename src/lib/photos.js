import * as ImageManipulator from "expo-image-manipulator";
import * as Location from "expo-location";
import { ID, Query } from "react-native-appwrite";
import { databases } from "./appwrite";
import { DB_ID, TABLES } from "./config";
import { deleteFile, uploadImage } from "./files";
import { askPermission } from "./permissions";

export async function listPlanPhotos(planId) {
  const res = await databases.listDocuments(DB_ID, TABLES.photos, [
    Query.equal("planId", planId),
    Query.orderDesc("$createdAt"),
    Query.limit(100),
  ]);
  return res.documents;
}

// shrink big photos to 1600px wide and save as JPEG, so uploads are small and always accepted
async function compress(asset) {
  const actions = asset.width > 1600 ? [{ resize: { width: 1600 } }] : [];
  const r = await ImageManipulator.manipulateAsync(asset.uri, actions, {
    compress: 0.7,
    format: ImageManipulator.SaveFormat.JPEG,
  });
  return { uri: r.uri, fileName: `photo-${Date.now()}.jpg`, mimeType: "image/jpeg" };
}

export async function addPhoto(user, plan, asset, coords) {
  const file = await compress(asset);
  const fileId = await uploadImage(file);
  try {
    return await databases.createDocument(DB_ID, TABLES.photos, ID.unique(), {
      tripId: plan.tripId,
      planId: plan.$id,
      fileId,
      userId: user.$id,
      userName: user.name,
      latitude: coords ? coords.latitude : null,
      longitude: coords ? coords.longitude : null,
    });
  } catch (e) {
    await deleteFile(fileId).catch(() => {}); // don't leave an orphan file in storage
    throw e;
  }
}

export async function deletePhoto(photo) {
  await deleteFile(photo.fileId).catch(() => {});
  await databases.deleteDocument(DB_ID, TABLES.photos, photo.$id);
}

// least privilege: who added the photo, or the organizer
export const canDeletePhoto = (photo, trip, user) =>
  !!user && (user.$id === photo.userId || user.$id === trip.ownerId);

// GPS stored inside a photo (iPhone and Android store it differently)
export function gpsFromExif(exif) {
  if (!exif) return null;
  let lat;
  let lng;
  const g = exif["{GPS}"]; // iPhone
  if (g && g.Latitude != null) {
    lat = g.Latitude * (g.LatitudeRef === "S" ? -1 : 1);
    lng = g.Longitude * (g.LongitudeRef === "W" ? -1 : 1);
  } else if (exif.GPSLatitude != null) { // Android
    lat = Number(exif.GPSLatitude) * (exif.GPSLatitudeRef === "S" ? -1 : 1);
    lng = Number(exif.GPSLongitude) * (exif.GPSLongitudeRef === "W" ? -1 : 1);
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return null;
  return { latitude: lat, longitude: lng };
}

// the phone's location right now, or null if location is not allowed or not available
export async function currentCoords() {
  const status = await askPermission(
    Location.getForegroundPermissionsAsync,
    Location.requestForegroundPermissionsAsync
  );
  if (status !== "granted") return null;
  try {
    const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { latitude: p.coords.latitude, longitude: p.coords.longitude };
  } catch {
    return null;
  }
}
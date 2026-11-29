import { ID } from "react-native-appwrite";
import { storage } from "./appwrite";
import { BUCKET_ID } from "./config";

export async function uploadImage(asset) {
  let size = asset.fileSize;
  if (!size) {
    const blob = await (await fetch(asset.uri)).blob();
    size = blob.size;
  }
  const file = {
    name: asset.fileName || `photo-${Date.now()}.jpg`,
    type: asset.mimeType || "image/jpeg",
    size,
    uri: asset.uri,
  };
  const res = await storage.createFile(BUCKET_ID, ID.unique(), file);
  return res.$id;
}

export function imageUrl(fileId) {
  if (!fileId) return null;
  return `${process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/${BUCKET_ID}/files/${fileId}/view?project=${process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID}`;
}

export const deleteFile = (fileId) => storage.deleteFile(BUCKET_ID, fileId);
// lib/s3-helpers.ts
import { uploadToS3 } from "./s3";

export async function uploadMultiplePhotos(
  files: File[],
  userId: string,
  listingId: string,
  bucketName = "uploads-otd"
): Promise<string[]> {
  const photoUrls: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const buffer = Buffer.from(await file.arrayBuffer());
    const fileExtension = file.name.split(".").pop() || "jpg";

    const uploadParams = {
      Body: buffer,
      Bucket: bucketName,
      ContentType: file.type || "image/jpeg",
      Key: `users/${userId}/listings/${listingId}/images/photo-${i + 1}.${fileExtension}`,
    };

    const uploadResponse = await uploadToS3(uploadParams);
    photoUrls.push(uploadResponse.Location);
  }

  return photoUrls;
}

// Helper to convert base64 to File object
export function base64ToFile(base64String: string, filename: string): File {
  const arr = base64String.split(",");
  const mime = arr[0].match(/:(.*?);/)?.[1] || "image/jpeg";
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

import axios from "axios";
import { API } from "..";

export type CloudinaryUploadFolder = "Threads" | "Messages" | "Profiles";

export interface CloudinarySignatureData {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
}

export const getCloudinarySignature = async (
  folder: CloudinaryUploadFolder
): Promise<CloudinarySignatureData> => {
  const res = await API.post<{
    status: boolean;
    data: CloudinarySignatureData;
  }>(
    "uploads/signature",
    { folder },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
  return res.data.data;
};

export const uploadFilesDirectToCloudinary = async (
  files: File[],
  folder: CloudinaryUploadFolder,
  onProgress?: (percent: number) => void
): Promise<string[] | null> => {
  if (!files.length) return [];

  let signed: CloudinarySignatureData;
  try {
    signed = await getCloudinarySignature(folder);
    if (!signed?.cloudName || !signed?.apiKey || !signed?.signature) {
      return null;
    }
  } catch {
    return null;
  }

  const totalBytes = files.reduce((acc, f) => acc + Math.max(1, f.size), 0);
  let completedBytes = 0;
  const uploadedUrls: string[] = [];

  for (const file of files) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", signed.apiKey);
    formData.append("timestamp", String(signed.timestamp));
    formData.append("signature", signed.signature);
    formData.append("folder", signed.folder);

    const endpoint = `https://api.cloudinary.com/v1_1/${signed.cloudName}/auto/upload`;
    const response = await axios.post<{ secure_url: string }>(
      endpoint,
      formData,
      {
        onUploadProgress: (evt) => {
          if (!onProgress) return;
          const fileTotal = evt.total || file.size || 1;
          const fileLoaded = Math.min(fileTotal, evt.loaded);
          const ratio = fileLoaded / fileTotal;
          const overallLoaded = completedBytes + ratio * Math.max(1, file.size);
          const percent = Math.min(
            99,
            Math.round((overallLoaded * 100) / totalBytes)
          );
          onProgress(percent);
        },
      }
    );

    completedBytes += Math.max(1, file.size);
    uploadedUrls.push(response.data.secure_url);
  }

  onProgress?.(100);
  return uploadedUrls;
};

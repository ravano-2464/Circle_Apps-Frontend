import { useCallback, useState } from "react";
import {
  CloudinaryUploadFolder,
  uploadFilesDirectToCloudinary,
} from "@/libs/api/call/upload";

export const useDirectUpload = (folder: CloudinaryUploadFolder) => {
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const uploadFiles = useCallback(
    async (files: File[]) => {
      if (!files.length) return [];
      setUploadProgress(0);
      try {
        return await uploadFilesDirectToCloudinary(files, folder, (pct) => {
          setUploadProgress(pct);
        });
      } finally {
        setUploadProgress(null);
      }
    },
    [folder]
  );

  const resetProgress = useCallback(() => {
    setUploadProgress(null);
  }, []);

  return {
    uploadProgress,
    setUploadProgress,
    uploadFiles,
    resetProgress,
  };
};

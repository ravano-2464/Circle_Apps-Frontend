import {API} from "..";
import { uploadFilesDirectToCloudinary } from "./upload";
import { compressImageForUpload } from "@/utils/imageCompression";

export const getThreads = async (page = 1, limit = 10) => {
  return await API.get("threads", {
    params: { page, limit },
  });
};

export const getMyThreads = async () => {
  return await API.get("my-thread", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

export const createThread = async (body: {
  content: string;
  image: FileList | null;
  threadId?: number;
  pollOptions?: string[];
  pollDurationHours?: number;
  onUploadProgress?: (percent: number) => void;
}) => {
  if (body.image && body.image.length > 0) {
    const compressedFiles = await Promise.all(
      Array.from(body.image).map((f) => compressImageForUpload(f))
    );
    const directUrls = await uploadFilesDirectToCloudinary(
      compressedFiles,
      "Threads",
      body.onUploadProgress
    );
    if (directUrls) {
      return await API.post(
        "thread",
        {
          content: body.content,
          ...(body.threadId ? { threadId: body.threadId } : {}),
          ...(body.pollOptions && body.pollOptions.length >= 2
            ? {
                pollOptions: body.pollOptions,
                ...(body.pollDurationHours
                  ? { pollDurationHours: body.pollDurationHours }
                  : {}),
              }
            : {}),
          images: directUrls,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
    }
  }

  const formData = new FormData();

  if (body.image !== null) {
    for (let i = 0; i < body.image.length; i++) {
      formData.append("image", body.image[i]);
    }
  }

  if (body.threadId) {
    formData.append("threadId", body.threadId.toString());
  }

  if (body.pollOptions && body.pollOptions.length >= 2) {
    formData.append("pollOptions", JSON.stringify(body.pollOptions));
    if (body.pollDurationHours) {
      formData.append("pollDurationHours", String(body.pollDurationHours));
    }
  }

  formData.append("content", body.content);

  return await API.post("thread", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    onUploadProgress: (progressEvent) => {
      if (!body.onUploadProgress) return;
      const total = progressEvent.total ?? 0;
      if (total > 0) {
        const percent = Math.min(
          100,
          Math.round((progressEvent.loaded * 100) / total)
        );
        body.onUploadProgress(percent);
      }
    },
  });
};

export const getThreadByUserId = async (userId: number) => {
  return await API.get(`thread-user/${userId}`);
};

export const getReplies = async (threadId: number, page = 1, limit = 10) => {
  return await API.get(`replies/${threadId}`, {
    params: { page, limit },
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

export const getThreadById = async (id: number) => {
  return await API.get(`thread/${id}`);
};

export const deleteThread = async (threadId: number) => {
  return await API.delete(`thread/${threadId}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

export const getTrendingHashtags = async (limit = 5) => {
  return await API.get("threads/trending", {
    params: { limit },
  });
};

export const getThreadsByHashtag = async (tag: string) => {
  return await API.get(`threads/hashtag/${encodeURIComponent(tag)}`);
};

export const getFollowingThreads = async (page = 1, limit = 10) => {
  return await API.get("threads/following", {
    params: { page, limit },
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

export const searchThreads = async (
  query: string,
  mediaOnly = false,
  videoOnly = false
) => {
  return await API.get("search-threads", {
    params: { query, media: mediaOnly, video: videoOnly },
  });
};

export const updateThread = async (threadId: number, content: string) => {
  return await API.patch(
    `thread/${threadId}`,
    { content },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};

export const repostThread = async (threadId: number, content?: string) => {
  return await API.post(
    "thread/repost",
    { threadId, content },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};

export const togglePinThread = async (threadId: number) => {
  return await API.patch(
    `thread/${threadId}/pin`,
    {},
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};

export const votePoll = async (pollId: number, optionId: number) => {
  return await API.post(
    "thread/poll/vote",
    { pollId, optionId },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};

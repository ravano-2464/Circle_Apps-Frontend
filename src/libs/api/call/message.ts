import { API } from "..";
import { uploadFilesDirectToCloudinary } from "./upload";

export interface IDirectMessage {
  id: number;
  content: string;
  mediaUrl?: string | null;
  senderId: number;
  receiverId: number;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
  sender?: {
    id: number;
    username: string;
    fullname: string;
    isOnline?: boolean;
    lastSeen?: string | null;
    profile?: { avatar?: string | null } | null;
  };
}

export interface IConversationSummary {
  partner: {
    id: number;
    username: string;
    fullname: string;
    isOnline?: boolean;
    lastSeen?: string | null;
    profile?: { avatar?: string | null } | null;
  };
  lastMessage: {
    id: number;
    content: string;
    mediaUrl?: string | null;
    senderId: number;
    createdAt: string;
  };
  unreadCount: number;
}

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const getConversations = async () => {
  return await API.get<{
    status: boolean;
    message: string;
    data: IConversationSummary[];
    totalUnread: number;
  }>("messages/conversations", {
    headers: getAuthHeaders(),
  });
};

export const getMessagesWithUser = async (partnerId: number) => {
  return await API.get<{
    status: boolean;
    message: string;
    partner: IConversationSummary["partner"] | null;
    data: IDirectMessage[];
  }>(`messages/${partnerId}`, {
    headers: getAuthHeaders(),
  });
};

export const sendDirectMessage = async (
  receiverId: number,
  content: string,
  mediaFile?: File | null,
  onUploadProgress?: (percent: number) => void
) => {
  if (mediaFile) {
    const directUrls = await uploadFilesDirectToCloudinary(
      [mediaFile],
      "Messages",
      onUploadProgress
    );
    if (directUrls && directUrls[0]) {
      return await API.post(
        "messages",
        { receiverId, content, mediaUrl: directUrls[0] },
        {
          headers: getAuthHeaders(),
        }
      );
    }

    const formData = new FormData();
    formData.append("receiverId", String(receiverId));
    formData.append("content", content);
    formData.append("media", mediaFile);

    return await API.post("messages", formData, {
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (progressEvent) => {
        if (!onUploadProgress) return;
        const total = progressEvent.total ?? 0;
        if (total > 0) {
          onUploadProgress(
            Math.min(100, Math.round((progressEvent.loaded * 100) / total))
          );
        }
      },
    });
  }

  return await API.post(
    "messages",
    { receiverId, content },
    {
      headers: getAuthHeaders(),
    }
  );
};

export const deleteDirectMessage = async (messageId: number) => {
  return await API.delete(`messages/${messageId}`, {
    headers: getAuthHeaders(),
  });
};

export const toggleMessageReaction = async (messageId: number, emoji: string) =>
  API.post(
    `messages/${messageId}/reactions`,
    { emoji },
    { headers: getAuthHeaders() }
  );

export const searchConversationMessages = async (partnerId: number, q: string) =>
  API.get<{ status: boolean; data: IDirectMessage[] }>(
    `messages/${partnerId}/search`,
    { headers: getAuthHeaders(), params: { q } }
  );

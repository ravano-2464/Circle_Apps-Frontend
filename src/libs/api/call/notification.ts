import { API } from "..";

export interface INotificationItem {
  id: number;
  type: "LIKE" | "REPLY" | "FOLLOW" | "REPOST" | "FOLLOW_REQUEST" | "MENTION" | "SYSTEM";
  isRead: boolean;
  recipientId: number;
  actorId: number;
  threadId: number | null;
  createdAt: string;
  actor: {
    id: number;
    username: string;
    fullname: string;
    profile?: {
      avatar?: string | null;
    } | null;
  };
  thread?: {
    id: number;
    content?: string | null;
  } | null;
}

export interface INotificationsResponse {
  status: boolean;
  message: string;
  data: INotificationItem[];
  unreadCount: number;
}

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const getNotifications = async (category = "ALL") => {
  return await API.get<INotificationsResponse>("notifications", {
    headers: getAuthHeaders(),
    params: category !== "ALL" ? { category } : undefined,
  });
};

export const markNotificationAsRead = async (id: number) => {
  return await API.patch(
    `notifications/${id}/read`,
    {},
    {
      headers: getAuthHeaders(),
    }
  );
};

export const markAllNotificationsAsRead = async (category = "ALL") => {
  return await API.patch(
    "notifications/read-all",
    { category },
    {
      headers: getAuthHeaders(),
    }
  );
};

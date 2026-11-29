import { API } from "..";

export interface INotificationItem {
  id: number;
  type: "LIKE" | "REPLY" | "FOLLOW" | "REPOST";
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

export const getNotifications = async () => {
  return await API.get<INotificationsResponse>("notifications", {
    headers: getAuthHeaders(),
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

export const markAllNotificationsAsRead = async () => {
  return await API.patch(
    "notifications/read-all",
    {},
    {
      headers: getAuthHeaders(),
    }
  );
};

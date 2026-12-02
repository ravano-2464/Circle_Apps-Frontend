import { API } from "..";

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const toggleBlockUser = async (targetUserId: number) => {
  return await API.post<{
    status: boolean;
    message: string;
    data: { blocked: boolean };
  }>(
    "moderation/block",
    { targetUserId },
    { headers: getAuthHeaders() }
  );
};

export const toggleMuteUser = async (targetUserId: number) => {
  return await API.post<{
    status: boolean;
    message: string;
    data: { muted: boolean };
  }>(
    "moderation/mute",
    { targetUserId },
    { headers: getAuthHeaders() }
  );
};

export const getModerationStatus = async (targetUserId: number) => {
  return await API.get<{
    status: boolean;
    message: string;
    data: { isBlocked: boolean; isMuted: boolean };
  }>(`moderation/status/${targetUserId}`, {
    headers: getAuthHeaders(),
  });
};

export const reportThread = async (
  threadId: number,
  reason: string,
  details?: string
) => {
  return await API.post(
    "moderation/report",
    { threadId, reason, details },
    { headers: getAuthHeaders() }
  );
};


export interface IModeratedUser {
  id: number;
  username: string;
  fullname: string;
  profile?: {
    avatar?: string | null;
    bio?: string | null;
  } | null;
  blockedAt?: string;
  mutedAt?: string;
}

export const getBlockedUsers = async () => {
  return await API.get<{
    status: boolean;
    message: string;
    data: IModeratedUser[];
  }>("moderation/blocked", { headers: getAuthHeaders() });
};

export const getMutedUsers = async () => {
  return await API.get<{
    status: boolean;
    message: string;
    data: IModeratedUser[];
  }>("moderation/muted", { headers: getAuthHeaders() });
};

export const changePassword = async (
  currentPassword: string,
  newPassword: string
) => {
  return await API.patch<{
    status: boolean;
    message: string;
  }>(
    "auth/change-password",
    { currentPassword, newPassword },
    { headers: getAuthHeaders() }
  );
};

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

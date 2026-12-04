import { API } from "..";

export interface IBlockedWord {
  id: number;
  word: string;
  isActive: boolean;
  createdAt: string;
}

export interface IAdminReport {
  id: number;
  threadId: number;
  reason: string;
  details?: string | null;
  createdAt: string;
  reporter: {
    id: number;
    username: string;
    fullname: string;
  };
  thread: {
    id: number;
    content?: string | null;
    author: {
      id: number;
      username: string;
      fullname: string;
    };
  };
}

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const getBlockedWords = async () => {
  return await API.get<{
    status: boolean;
    message: string;
    data: IBlockedWord[];
  }>("admin/blocked-words", { headers: getAuthHeaders() });
};

export const addBlockedWord = async (word: string) => {
  return await API.post<{
    status: boolean;
    message: string;
    data: IBlockedWord;
  }>("admin/blocked-words", { word }, { headers: getAuthHeaders() });
};

export const toggleBlockedWord = async (id: number) => {
  return await API.patch<{
    status: boolean;
    message: string;
    data: IBlockedWord;
  }>(`admin/blocked-words/${id}/toggle`, {}, { headers: getAuthHeaders() });
};

export const deleteBlockedWord = async (id: number) => {
  return await API.delete<{
    status: boolean;
    message: string;
  }>(`admin/blocked-words/${id}`, { headers: getAuthHeaders() });
};

export const getAdminReports = async () => {
  return await API.get<{
    status: boolean;
    message: string;
    data: IAdminReport[];
  }>("admin/reports", { headers: getAuthHeaders() });
};

export const dismissReport = async (id: number) => {
  return await API.delete<{
    status: boolean;
    message: string;
  }>(`admin/reports/${id}`, { headers: getAuthHeaders() });
};

export const deleteReportedThread = async (threadId: number) => {
  return await API.delete<{
    status: boolean;
    message: string;
  }>(`admin/threads/${threadId}`, { headers: getAuthHeaders() });
};

export interface IAdminUser {
  id: number;
  username: string;
  fullname: string;
  email: string;
  role: "USER" | "ADMIN";
  suspendedUntil: string | null;
  suspendReason?: string | null;
  profile?: {
    avatar?: string | null;
  } | null;
}

export interface IBannedEmail {
  id: number;
  email: string;
  reason?: string | null;
  createdAt: string;
}

export type AdminUserStatusFilter = "all" | "active" | "suspended" | "admin";

export interface IAdminUsersResponse {
  items: IAdminUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const getAdminUsers = async (params?: {
  search?: string;
  status?: AdminUserStatusFilter;
  page?: number;
  limit?: number;
}) => {
  const query = new URLSearchParams();
  if (params?.search?.trim()) query.set("search", params.search.trim());
  if (params?.status && params.status !== "all") query.set("status", params.status);
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  const qs = query.toString();

  return await API.get<{
    status: boolean;
    message: string;
    data: IAdminUsersResponse;
  }>(`admin/users${qs ? `?${qs}` : ""}`, { headers: getAuthHeaders() });
};

export const suspendUserAccount = async (
  id: number,
  days: number,
  reason?: string
) => {
  return await API.patch<{
    status: boolean;
    message: string;
    data: IAdminUser;
  }>(
    `admin/users/${id}/suspend`,
    { days, reason: reason?.trim() || undefined },
    { headers: getAuthHeaders() }
  );
};

export const unsuspendUserAccount = async (id: number) => {
  return await API.patch<{
    status: boolean;
    message: string;
    data: IAdminUser;
  }>(`admin/users/${id}/unsuspend`, {}, { headers: getAuthHeaders() });
};

export const banUserPermanently = async (id: number, reason?: string) => {
  return await API.delete<{
    status: boolean;
    message: string;
    data: { id: number; username: string; email: string };
  }>(`admin/users/${id}/ban`, {
    headers: getAuthHeaders(),
    data: { reason },
  });
};

export const getBannedEmails = async () => {
  return await API.get<{
    status: boolean;
    message: string;
    data: IBannedEmail[];
  }>("admin/banned-emails", { headers: getAuthHeaders() });
};

export const updateUserRole = async (id: number, role: "USER" | "ADMIN") => {
  return await API.patch<{
    status: boolean;
    message: string;
    data: IAdminUser;
  }>(`admin/users/${id}/role`, { role }, { headers: getAuthHeaders() });
};

export const unbanEmail = async (id: number) => {
  return await API.delete<{
    status: boolean;
    message: string;
    data: IBannedEmail;
  }>(`admin/banned-emails/${id}`, { headers: getAuthHeaders() });
};

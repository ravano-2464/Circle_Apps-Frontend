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

export const getAdminUsers = async (search?: string) => {
  const query = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
  return await API.get<{
    status: boolean;
    message: string;
    data: IAdminUser[];
  }>(`admin/users${query}`, { headers: getAuthHeaders() });
};

export const suspendUserAccount = async (id: number, days: number) => {
  return await API.patch<{
    status: boolean;
    message: string;
    data: IAdminUser;
  }>(`admin/users/${id}/suspend`, { days }, { headers: getAuthHeaders() });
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

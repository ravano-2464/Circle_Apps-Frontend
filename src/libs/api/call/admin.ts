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

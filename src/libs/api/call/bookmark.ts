import { API } from "..";

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const toggleBookmark = async (threadId: number) => {
  return await API.post(
    "bookmark",
    { threadId },
    {
      headers: getAuthHeaders(),
    }
  );
};

export const getMyBookmarks = async () => {
  return await API.get("bookmarks", {
    headers: getAuthHeaders(),
  });
};

export const getBookmarkStatus = async (threadId: number) => {
  return await API.get(`bookmark/${threadId}`, {
    headers: getAuthHeaders(),
  });
};

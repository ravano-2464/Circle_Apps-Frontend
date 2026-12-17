import { API } from "..";

export interface ILinkPreview {
  url: string;
  title: string | null;
  description: string | null;
  image: string | null;
  siteName: string;
}

const URL_REGEX = /https?:\/\/[^\s<>"'`]+/i;

export const extractFirstUrl = (text?: string | null): string | null => {
  if (!text) return null;
  const match = text.match(URL_REGEX);
  if (!match?.[0]) return null;
  return match[0].replace(/[.,!?;:)\]]+$/, "");
};

export const getLinkPreview = async (url: string) => {
  return await API.get<{
    status: boolean;
    message: string;
    data: ILinkPreview;
  }>("link-preview", {
    params: { url },
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

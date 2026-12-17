import { useEffect, useState } from "react";
import { API } from "@/libs/api";

export interface AutocompleteSuggestion {
  type: "mention" | "hashtag";
  value: string;
  label: string;
}

export const useAutocompleteSuggest = (text: string) => {
  const [suggestions, setSuggestions] = useState<AutocompleteSuggestion[]>([]);

  useEffect(() => {
    const match = text.match(/(?:^|\s)([@#])([a-zA-Z0-9_]{1,30})$/);
    if (!match) {
      setSuggestions([]);
      return;
    }

    const trigger = match[1];
    const query = match[2];
    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        if (trigger === "@") {
          const res = await API.get<{
            data: Array<{ username: string; fullname: string }>;
          }>("search-user", { params: { q: query } });
          if (cancelled) return;
          setSuggestions(
            (res.data?.data ?? []).slice(0, 6).map((u) => ({
              type: "mention",
              value: `@${u.username}`,
              label: `${u.fullname} (@${u.username})`,
            }))
          );
        } else {
          const res = await API.get<{
            data: Array<{ tag: string; count: number }>;
          }>("hashtags/suggest", { params: { q: query } });
          if (cancelled) return;
          setSuggestions(
            (res.data?.data ?? []).slice(0, 6).map((h) => ({
              type: "hashtag",
              value: `#${h.tag}`,
              label: `#${h.tag} (${h.count})`,
            }))
          );
        }
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [text]);

  return { suggestions, clearSuggestions: () => setSuggestions([]) };
};

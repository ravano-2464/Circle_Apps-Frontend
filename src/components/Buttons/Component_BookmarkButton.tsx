import React from "react";
import { Box } from "@chakra-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import { toast } from "react-toastify";
import {
  getBookmarkStatus,
  toggleBookmark,
} from "@/libs/api/call/bookmark";

interface IBookmarkButtonProps {
  threadId: number;
}

const Component_BookmarkButton: React.FC<IBookmarkButtonProps> = ({
  threadId,
}) => {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["bookmark-status", threadId],
    queryFn: async () => {
      const response = await getBookmarkStatus(threadId);
      return response.data;
    },
    enabled: Boolean(threadId && localStorage.getItem("token")),
  });

  const isBookmarked = Boolean(data?.isBookmarked);

  const mutation = useMutation({
    mutationFn: () => toggleBookmark(threadId),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["bookmark-status", threadId] });
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success(
        response.data?.message ||
          (response.data?.bookmarked
            ? "Thread saved to bookmarks"
            : "Thread removed from bookmarks")
      );
    },
  });

  return (
    <Box
      as="button"
      type="button"
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        mutation.mutate();
      }}
      display="flex"
      alignItems="center"
      cursor="pointer"
      color={isBookmarked ? "#04a51e" : "gray"}
      _hover={{ color: isBookmarked ? "#05c424" : "white" }}
      aria-label={isBookmarked ? "Remove bookmark" : "Save bookmark"}
    >
      {isBookmarked ? <FaBookmark size={16} /> : <FaRegBookmark size={16} />}
    </Box>
  );
};

export default Component_BookmarkButton;

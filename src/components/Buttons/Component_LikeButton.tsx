import { API } from "@/libs/api";
import {
  optimisticallyAdjustThreadCount,
  rollbackThreadQueries,
  ThreadQueriesSnapshot,
} from "@/libs/optimisticThreads";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  getMyThreadAsync,
  getThreadAsync,
  getThreadByIdAsync,
} from "@/store/async/thread";
import { Box } from "@chakra-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useRef } from "react";
import { GoHeart, GoHeartFill } from "react-icons/go";
import Component_GsapSvgIcon from "../Component_GsapSvgIcon";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useLanguage } from "@/libs/i18n/LanguageContext";

interface ILikeButtonProps {
  threadId: number;
  callback?: () => Promise<void>;
}

interface LikeStatusResponse {
  data?: {
    like: unknown | null;
  };
}

const Component_LikeButton: React.FC<ILikeButtonProps> = ({
  threadId,
  callback,
}) => {
  const profile = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const { userId } = useParams();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const { data } = useQuery<LikeStatusResponse>({
    queryKey: ["like-status", threadId],
    queryFn: async () => {
      const res = await API.get(`like/${threadId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      return res.data;
    },
    enabled: Boolean(threadId && localStorage.getItem("token")),
  });

  const liked = Boolean(data?.data?.like !== null && data?.data?.like !== undefined);

  const likeMutation = useMutation({
    mutationFn: () =>
      API.post(
        "like",
        { threadId },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      ),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["like-status", threadId] });
      const previousLikeStatus = queryClient.getQueryData<LikeStatusResponse>([
        "like-status",
        threadId,
      ]);

      const wasLiked = Boolean(
        previousLikeStatus?.data?.like !== null &&
          previousLikeStatus?.data?.like !== undefined
      );

      queryClient.setQueryData<LikeStatusResponse>(["like-status", threadId], {
        data: {
          like: wasLiked ? null : { threadId },
        },
      });

      const previousThreads: ThreadQueriesSnapshot =
        await optimisticallyAdjustThreadCount(
          queryClient,
          threadId,
          "like",
          wasLiked ? -1 : 1
        );

      return { previousLikeStatus, previousThreads };
    },
    onError: (_error, _vars, context) => {
      if (context?.previousLikeStatus !== undefined) {
        queryClient.setQueryData(
          ["like-status", threadId],
          context.previousLikeStatus
        );
      }
      rollbackThreadQueries(queryClient, context?.previousThreads);
      toast.error(t("toastLikeFailed"));
    },
    onSuccess: async () => {
      if (callbackRef.current) {
        await callbackRef.current();
      }
      await dispatch(getThreadAsync());
      if (profile?.id) {
        await dispatch(getMyThreadAsync(profile.id));
      }
      if (userId) {
        await dispatch(getThreadByIdAsync(+userId));
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["like-status", threadId] });
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    },
  });

  return (
    <Box
      as="button"
      type="button"
      display="flex"
      alignItems="center"
      cursor="pointer"
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        likeMutation.mutate();
      }}
      aria-label={liked ? "Unlike thread" : "Like thread"}
    >
      <Component_GsapSvgIcon active={liked} triggerKey={liked}>
        {liked ? (
          <GoHeartFill style={{ fontSize: "20px", color: "#f31f1f" }} />
        ) : (
          <GoHeart style={{ fontSize: "20px", color: "gray" }} />
        )}
      </Component_GsapSvgIcon>
    </Box>
  );
};

export default Component_LikeButton;

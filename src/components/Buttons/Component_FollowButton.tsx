import { follow, getFollowingById } from "@/libs/api/call/follow";
import { getSocket } from "@/libs/socket";
import { useAppDispatch } from "@/store";
import { getProfileAsync } from "@/store/async/auth";
import { getFollowingAsync } from "@/store/async/follow";
import { getMyProfileAsync } from "@/store/async/profile";
import { getUserSuggestAsync } from "@/store/async/user";
import { Box, Button } from "@chakra-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect } from "react";
import { toast } from "react-toastify";
import { useLanguage } from "@/libs/i18n/LanguageContext";

interface IFollowButtonProps {
  followingId: number;
  callback?: () => void;
}

interface FollowStatusResponse {
  data: unknown | null;
  isFollowedBy?: boolean;
}

const Component_FollowButton: React.FC<IFollowButtonProps> = ({
  followingId,
  callback,
}) => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const { t } = useLanguage();

  const { data } = useQuery<FollowStatusResponse>({
    queryKey: ["follow-status", followingId],
    queryFn: async () => {
      const res = await getFollowingById(followingId);
      return res.data;
    },
    enabled: Boolean(followingId && localStorage.getItem("token")),
  });

  const postFollow = Boolean(data?.data !== null && data?.data !== undefined);
  const isFollowedBy = Boolean(data?.isFollowedBy);

  const followMutation = useMutation({
    mutationFn: () => follow(followingId),
    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: ["follow-status", followingId],
      });
      const previousStatus = queryClient.getQueryData<FollowStatusResponse>([
        "follow-status",
        followingId,
      ]);

      const wasFollowing = Boolean(
        previousStatus?.data !== null && previousStatus?.data !== undefined
      );

      queryClient.setQueryData<FollowStatusResponse>(
        ["follow-status", followingId],
        (old) => ({
          ...old,
          data: wasFollowing ? null : { followingId },
        })
      );

      return { previousStatus };
    },
    onError: (_error, _vars, context) => {
      if (context?.previousStatus !== undefined) {
        queryClient.setQueryData(
          ["follow-status", followingId],
          context.previousStatus
        );
      }
      toast.error(t("toastFollowFailed"));
    },
    onSuccess: async () => {
      await Promise.all([
        dispatch(getProfileAsync()),
        dispatch(getMyProfileAsync()),
        dispatch(getFollowingAsync()),
        dispatch(getUserSuggestAsync()),
        queryClient.invalidateQueries({ queryKey: ["threads"] }),
      ]);

      if (callback) {
        callback();
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["follow-status", followingId],
      });
    },
  });

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onFollowUpdated = (payload: {
      followerId: number;
      followingId: number;
    }) => {
      if (
        payload.followerId === followingId ||
        payload.followingId === followingId
      ) {
        queryClient.invalidateQueries({
          queryKey: ["follow-status", followingId],
        });
      }
    };

    socket.on("follow_updated", onFollowUpdated);
    return () => {
      socket.off("follow_updated", onFollowUpdated);
    };
  }, [followingId, queryClient]);

  const buttonLabel = postFollow
    ? "Unfollow"
    : isFollowedBy
    ? "Follow Back"
    : "Follow";

  return (
    <Box>
      <Button
        fontSize={"14px"}
        variant={"outline"}
        borderRadius={"20px"}
        color={postFollow ? "#00a013" : "white"}
        borderColor={"#00a013"}
        backgroundColor={postFollow ? "transparent" : "#00a013"}
        height={"32px"}
        _hover={{ backgroundColor: "#028311", color: "white" }}
        onClick={() => followMutation.mutate()}
      >
        {buttonLabel}
      </Button>
    </Box>
  );
};

export default Component_FollowButton;

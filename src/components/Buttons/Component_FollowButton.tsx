import { follow, getFollowingById } from "@/libs/api/call/follow";
import { getSocket } from "@/libs/socket";
import { useAppDispatch } from "@/store";
import { getProfileAsync } from "@/store/async/auth";
import { getFollowingAsync } from "@/store/async/follow";
import { getMyProfileAsync } from "@/store/async/profile";
import { getUserSuggestAsync } from "@/store/async/user";
import { Box, Button } from "@chakra-ui/react";
import { useQueryClient } from "@tanstack/react-query";
import React, { useCallback, useEffect, useState } from "react";

interface IFollowButtonProps {
  followingId: number;
  callback?: () => void;
}

const Component_FollowButton: React.FC<IFollowButtonProps> = ({
  followingId,
  callback,
}) => {
  const [postFollow, setPostFollow] = useState<boolean>(false);
  const [isFollowedBy, setIsFollowedBy] = useState<boolean>(false);
  const [followTrigger, setFollowTrigger] = useState<boolean>(false);

  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const handleFollow = async () => {
    try {
      await follow(followingId);
      setFollowTrigger((prev) => !prev);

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
    } catch (error) {
      console.log(error);
    }
  };

  const getFollowers = useCallback(async () => {
    if (!followingId) return;
    try {
      const res = await getFollowingById(followingId);
      const response = res.data.data;

      setPostFollow(response !== null);
      setIsFollowedBy(Boolean(res.data.isFollowedBy));
    } catch (error) {
      console.log(error);
    }
  }, [followingId]);

  useEffect(() => {
    getFollowers();
  }, [followTrigger, getFollowers]);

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
        getFollowers();
      }
    };

    socket.on("follow_updated", onFollowUpdated);
    return () => {
      socket.off("follow_updated", onFollowUpdated);
    };
  }, [getFollowers, followingId]);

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
        onClick={handleFollow}
      >
        {buttonLabel}
      </Button>
    </Box>
  );
};

export default Component_FollowButton;

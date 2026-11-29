import { useCallback, useEffect, useState } from "react";
import { IProfile } from "@/type/app";
import { useNavigate, useParams } from "react-router-dom";
import { getProfileById } from "@/libs/api/call/profile";
import {
  Avatar,
  Box,
  Button,
  Flex,
  Heading,
  Image,
  Link,
  Skeleton,
  SkeletonCircle,
  SkeletonText,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
} from "@chakra-ui/react";
import ArrowBackIcon from "@/assets/iconsSvg/ArrowBackIcon";
import Component_ProfilePost from "@/components/UserProfile/Component_ProfilePost";
import Component_ProfileMedia from "@/components/UserProfile/Component_ProfileMedia";
import { getThreadByUserId } from "@/libs/api/call/thread";
import Component_FollowButton from "@/components/Buttons/Component_FollowButton";
import { FaRegEnvelope } from "react-icons/fa";
import { RootState, useAppSelector } from "@/store";
import { getSocket } from "@/libs/socket";

const Page_ProfileDetail = () => {
  const [profile, setProfile] = useState<IProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(true);
  const navigate = useNavigate();

  const { userId } = useParams();
  const myProfile = useAppSelector((state: RootState) => state.auth.user);
  const myId = myProfile?.userId;

  const getProfileDetail = useCallback(async () => {
    try {
      const res = await getProfileById(Number(userId));
      setProfile(res.data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingProfile(false);
    }
  }, [userId]);

  const getThreadByUserIdFunc = useCallback(async () => {
    try {
      await getThreadByUserId(Number(userId));
    } catch (error) {
      console.log(error);
    }
  }, [userId]);

  useEffect(() => {
    getProfileDetail();
    getThreadByUserIdFunc();
  }, [getProfileDetail, getThreadByUserIdFunc]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const targetId = Number(userId);
    const onFollowUpdated = (payload: {
      followerId: number;
      followingId: number;
    }) => {
      if (payload.followerId === targetId || payload.followingId === targetId) {
        getProfileDetail();
      }
    };

    socket.on("follow_updated", onFollowUpdated);
    return () => {
      socket.off("follow_updated", onFollowUpdated);
    };
  }, [userId, getProfileDetail]);

  return (
    <Box minHeight={"100vh"}>
      <Box padding="16px 16px 4px">
        <Heading
          color="var(--circle-text)"
          fontSize="22px"
          marginTop="8px"
          fontWeight="semibold"
          display="flex"
          alignItems="center"
          gap={2}
        >
          <Link onClick={() => navigate("/")}>
            <ArrowBackIcon />
          </Link>
          {profile?.user.fullname}
        </Heading>
      </Box>
      {loadingProfile ? (
        <Box width="100%" padding="16px">
          <Skeleton
            height="140px"
            borderRadius="20px"
            mb={4}
            startColor="var(--circle-card)"
            endColor="var(--circle-input)"
          />
          <SkeletonCircle
            size="20"
            mb={4}
            startColor="var(--circle-card)"
            endColor="var(--circle-input)"
          />
          <SkeletonText
            noOfLines={3}
            spacing={3}
            skeletonHeight="14px"
            startColor="var(--circle-card)"
            endColor="var(--circle-input)"
          />
        </Box>
      ) : (
      <Box width="100%" color="var(--circle-text)" padding="8px">
        <Box>
          <Image
            src={
              profile?.cover
                ? profile?.cover
                : "https://images.unsplash.com/photo-1713558014346-ceddc512a616?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            }
            objectFit={"cover"}
            padding="10px"
            borderRadius="20px"
            height="140px"
            width="100%"
          />
          <Box
            display={"flex"}
            justifyContent={"space-between"}
            alignItems={"flex-end"}
            paddingInline={"12px"}
          >
            <Avatar
              src={profile?.avatar ? profile?.avatar : ""}
              width={"80px"}
              height={"80px"}
              border="5px solid var(--circle-bg)"
              marginTop={-12}
              marginLeft={4}
            />
            <Flex alignItems="center" gap={2}>
              {Number(userId) !== myId && (
                <Button
                  size="sm"
                  height="32px"
                  borderRadius="20px"
                  variant="outline"
                  borderColor="#00a013"
                  color="var(--circle-text)"
                  leftIcon={<FaRegEnvelope />}
                  _hover={{ backgroundColor: "#00a013", color: "white" }}
                  onClick={() => navigate(`/messages/${userId}`)}
                >
                  Message
                </Button>
              )}
              <Component_FollowButton
                followingId={Number(userId)}
                callback={getProfileDetail}
              />
            </Flex>
          </Box>
        </Box>
        <Box padding="4px 12px 6px 12px">
          <Text fontWeight={"semibold"} fontSize="20px">
            {profile?.user.fullname}
          </Text>
          <Text color="gray" mb={2}>
            @{profile?.user.username}
          </Text>
          <Text marginBottom="4px">{profile?.bio}</Text>
          <Box display="flex" gap={4}>
            <Box display="flex" gap={1}>
              <Text fontWeight={"bold"}>{profile?.user?.follower.length}</Text>
              <Text color="gray">Following</Text>
            </Box>
            <Box display="flex" gap={1}>
              <Text fontWeight={"bold"}>{profile?.user?.following.length}</Text>
              <Text color="gray">Followers</Text>
            </Box>
          </Box>
        </Box>
      </Box>
      )}
      <Box>
        <Flex borderBottom={"1px solid var(--circle-border)"} padding="0">
          <Tabs width={"100%"} color={"var(--circle-text)"} variant="unstyled">
            <TabList style={{ borderBottom: "1px solid var(--circle-border)" }}>
              <Tab
                width={"100%"}
                fontWeight={"bold"}
                border={"3px solid transparent"}
                _selected={{ color: "var(--circle-text)", borderBottom: "3px solid green" }}
              >
                All Post
              </Tab>
              <Tab
                width={"100%"}
                fontWeight={"bold"}
                border={"3px solid transparent"}
                _selected={{ color: "var(--circle-text)", borderBottom: "3px solid green" }}
              >
                Media
              </Tab>
            </TabList>

            <TabPanels padding={0}>
              <TabPanel color={"var(--circle-text)"} padding={0}>
                <Component_ProfilePost />
              </TabPanel>
              <TabPanel color={"var(--circle-text)"} padding={0}>
                <Component_ProfileMedia />
              </TabPanel>
            </TabPanels>
          </Tabs>
        </Flex>
      </Box>
    </Box>
  );
};

export default Page_ProfileDetail;

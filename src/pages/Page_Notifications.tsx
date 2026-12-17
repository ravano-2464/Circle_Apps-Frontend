import React, { useEffect } from "react";
import { getSocket } from "@/libs/socket";
import {
  Avatar,
  Box,
  Button,
  Flex,
  Heading,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { FaHeart, FaRegCommentDots, FaRetweet, FaUserPlus } from "react-icons/fa";
import {
  getNotifications,
  INotificationItem,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/libs/api/call/notification";
import nav from "../../src/css/home.module.css";
import Component_UserListSkeleton from "@/components/Skeletons/Component_UserListSkeleton";
import { useLanguage } from "@/libs/i18n/LanguageContext";

const Page_Notifications = (): React.JSX.Element => {
  const isLargeScreen = useBreakpointValue({ base: false, lg: true });
  const padding = useBreakpointValue({ base: "12px", md: "14px", lg: "16px" });
  const navigate = useNavigate();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [notifCategory, setNotifCategory] = React.useState<string>("ALL");

  const { data, isLoading } = useQuery({
    queryKey: ["notifications", notifCategory],
    queryFn: async () => {
      const response = await getNotifications(notifCategory);
      return response.data;
    },
  });

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onNewNotification = () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    };

    socket.on("new_notification", onNewNotification);
    return () => {
      socket.off("new_notification", onNewNotification);
    };
  }, [queryClient]);

  const markOneMutation = useMutation({
    mutationFn: (id: number) => markNotificationAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => markAllNotificationsAsRead(notifCategory),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const notifications = data?.data ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  const handleNotificationClick = (item: INotificationItem) => {
    if (!item.isRead) {
      markOneMutation.mutate(item.id);
    }

    if (item.type === "FOLLOW") {
      navigate(`/profile/${item.actorId}`);
    } else if (item.threadId) {
      navigate(`/detail/${item.threadId}`);
    }
  };

  const renderIcon = (type: INotificationItem["type"]) => {
    switch (type) {
      case "LIKE":
        return <FaHeart color="#f43f5e" size={16} />;
      case "REPLY":
        return <FaRegCommentDots color="#38bdf8" size={16} />;
      case "FOLLOW":
        return <FaUserPlus color="#04a51e" size={16} />;
      case "REPOST":
        return <FaRetweet color="#04a51e" size={18} />;
      default:
        return <FaRegCommentDots color="#04a51e" size={16} />;
    }
  };

  const renderActionText = (type: INotificationItem["type"]) => {
    switch (type) {
      case "LIKE":
        return t("likedThread");
      case "REPLY":
        return t("repliedThread");
      case "FOLLOW":
        return t("followedYou");
      case "REPOST":
        return t("repostedThread");
    }
  };

  return (
    <Box minHeight="100vh" bg="brand.900">
      <div className={nav.navv}>
        <Box
          borderBottom="1px solid var(--circle-border)"
          borderLeft={{ base: "1px solid var(--circle-border)", md: "none" }}
          bg="var(--circle-bg)"
          style={{ padding }}
        >
          <Flex justifyContent="space-between" alignItems="center">
            <Heading
              display={isLargeScreen ? "block" : "block"}
              color="var(--circle-text)"
              fontSize={{ base: "20px", lg: "24px" }}
              fontWeight="semibold"
            >
              {t("notificationsTitle")}
            </Heading>
            {unreadCount > 0 && (
              <Button
                size="xs"
                variant="outline"
                color="#04a51e"
                borderColor="#04a51e"
                _hover={{ bg: "#04a51e", color: "white" }}
                isLoading={markAllMutation.isPending}
                onClick={() => markAllMutation.mutate()}
              >
                {t("markAllRead")} ({unreadCount})
              </Button>
            )}
          </Flex>
        </Box>
      </div>

      <Flex gap={2} px={padding} py={2} overflowX="auto" borderBottom="1px solid var(--circle-border)">
        {[
          { key: "ALL", label: "All" },
          { key: "REPLIES", label: "Replies" },
          { key: "MENTIONS", label: "Mentions" },
          { key: "LIKES", label: "Likes" },
          { key: "SYSTEM", label: "System" },
        ].map((cat) => (
          <Button
            key={cat.key}
            size="xs"
            borderRadius="full"
            bg={notifCategory === cat.key ? "#04a51e" : "var(--circle-card)"}
            color={notifCategory === cat.key ? "white" : "var(--circle-text)"}
            border="1px solid var(--circle-border)"
            onClick={() => setNotifCategory(cat.key)}
          >
            {cat.label}
          </Button>
        ))}
      </Flex>
      {isLoading ? (
        <Component_UserListSkeleton count={5} />
      ) : notifications.length === 0 ? (
        <Flex justifyContent="center" alignItems="center" py={16} px={4}>
          <Text color="gray.500" fontSize="sm">
            {t("noNotifications")}
          </Text>
        </Flex>
      ) : (
        notifications.map((item) => (
          <Flex
            key={item.id}
            onClick={() => handleNotificationClick(item)}
            cursor="pointer"
            padding={padding}
            borderBottom="1px solid var(--circle-border)"
            bg={item.isRead ? "transparent" : "rgba(4, 165, 30, 0.08)"}
            _hover={{ bg: "var(--circle-card)" }}
            alignItems="flex-start"
            gap={3}
          >
            <Box mt={1}>{renderIcon(item.type)}</Box>
            <Avatar
              size="sm"
              src={item.actor?.profile?.avatar || ""}
              name={item.actor?.fullname}
            />
            <Box flex={1}>
              <Flex justifyContent="space-between" alignItems="center" gap={2}>
                <Text color="var(--circle-text)" fontSize="sm">
                  <Text as="span" fontWeight="bold">
                    {item.actor?.fullname}
                  </Text>{" "}
                  <Text as="span" color="gray.400">
                    @{item.actor?.username}
                  </Text>{" "}
                  {renderActionText(item.type)}
                </Text>
                {!item.isRead && (
                  <Box
                    w="8px"
                    h="8px"
                    borderRadius="full"
                    bg="#04a51e"
                    flexShrink={0}
                  />
                )}
              </Flex>
              {item.thread?.content && (
                <Text color="gray.400" fontSize="xs" mt={1} noOfLines={2}>
                  "{item.thread.content}"
                </Text>
              )}
              <Text color="gray.500" fontSize="xs" mt={1}>
                {formatDistanceToNow(new Date(item.createdAt), {
                  addSuffix: true,
                })}
              </Text>
            </Box>
          </Flex>
        ))
      )}
    </Box>
  );
};

export default Page_Notifications;

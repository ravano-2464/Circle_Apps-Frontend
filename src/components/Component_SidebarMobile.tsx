import {
  Badge,
  Box,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  IconButton,
  Link,
  Text,
  useColorModeValue,
  useDisclosure,
} from "@chakra-ui/react";
import React, { useEffect } from "react";
import { Link as ReactRouterLink, useLocation, useNavigate } from "react-router-dom";
import { Link as ChakraLink } from "@chakra-ui/react";
import { RootState, useAppDispatch, useAppSelector } from "@/store";
import { SET_LOGOUT } from "@/store/slice/auth";
import { unsubscribeFromPush } from "@/libs/pushNotifications";
import PostThreadModal from "./Modals/Modal_PostThread";
import Modal_Logout from "./Modals/Modal_Logout";
import Component_ColorModeButton from "./Buttons/Component_ColorModeButton";
import Component_CircleSvgMotion from "./Component_CircleSvgMotion";
import Component_GsapSvgIcon from "./Component_GsapSvgIcon";
import Component_LanguageButton from "./Buttons/Component_LanguageButton";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { toast } from "react-toastify";
import { getThreads } from "@/libs/api/call/thread";
import { IoMenuOutline } from "react-icons/io5";
import {
  AdminSvgIcon,
  BookmarksSvgIcon,
  FollowSvgIcon,
  HomeSvgIcon,
  LogoutSvgIcon,
  MessagesSvgIcon,
  NotificationsSvgIcon,
  ProfileSvgIcon,
  SearchSvgIcon,
  SettingsSvgIcon,
} from "./Component_SidebarIcons";
import { getConversations } from "@/libs/api/call/message";
import { getNotifications } from "@/libs/api/call/notification";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSocket } from "@/libs/socket";

const Component_SidebarMobile = (): React.JSX.Element => {
  const { t } = useLanguage();
  const location = useLocation();
  const surfaceBg = useColorModeValue("#ffffff", "#1d1d1d");
  const surfaceColor = useColorModeValue("#0f172a", "#ffffff");
  const profile = useAppSelector((state: RootState) => state.auth.user);
  const isAdmin = profile?.user?.role === "ADMIN";

  const MENU = [
    {
      title: t("home"),
      link: "/",
      icon: <HomeSvgIcon />,
    },
    {
      title: t("search"),
      link: "/search",
      icon: <SearchSvgIcon />,
    },
    {
      title: t("follow"),
      link: "/follow",
      icon: <FollowSvgIcon />,
    },
    {
      title: t("notifications"),
      link: "/notifications",
      icon: <NotificationsSvgIcon />,
    },
    {
      title: t("bookmarks"),
      link: "/bookmarks",
      icon: <BookmarksSvgIcon />,
    },
    {
      title: t("messages"),
      link: "/messages",
      icon: <MessagesSvgIcon />,
    },
    {
      title: t("profile"),
      link: `/my-profile`,
      icon: <ProfileSvgIcon />,
    },
    {
      title: t("settings"),
      link: "/settings",
      icon: <SettingsSvgIcon />,
    },
    ...(isAdmin
      ? [
          {
            title: t("adminPanel"),
            link: "/admin",
            icon: <AdminSvgIcon />,
          },
        ]
      : []),
  ];

  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const {
    isOpen: isDrawerOpen,
    onOpen: onDrawerOpen,
    onClose: onDrawerClose,
  } = useDisclosure();
  const {
    isOpen: isLogoutOpen,
    onOpen: onLogoutOpen,
    onClose: onLogoutClose,
  } = useDisclosure();
  const queryClient = useQueryClient();

  const { data: notifData } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const response = await getNotifications();
      return response.data;
    },
    enabled: Boolean(localStorage.getItem("token")),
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
  const unreadCount = notifData?.unreadCount ?? 0;

  const { data: msgData } = useQuery({
    queryKey: ["conversations"],
    queryFn: async () => {
      const response = await getConversations();
      return response.data;
    },
    enabled: Boolean(localStorage.getItem("token")),
    refetchInterval: 10000,
  });
  const unreadMessages = msgData?.totalUnread ?? 0;

  const handleLogout = async () => {
    onLogoutClose();
    onDrawerClose();
    await unsubscribeFromPush().catch(() => {});
    dispatch(SET_LOGOUT());
    toast.success(t("toastLoggedOut"));
    navigate("/login");
  };

  async function getThread() {
    try {
      await getThreads();
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    getThread();
  }, []);

  const hasUnread = unreadCount > 0 || unreadMessages > 0;

  return (
    <>
      {/* Sticky Topbar with Left Trigger Button */}
      <Flex
        position="sticky"
        top={0}
        zIndex={30}
        h="52px"
        px={3}
        align="center"
        justify="space-between"
        bg={surfaceBg}
        color={surfaceColor}
        borderBottom="1px solid var(--circle-border)"
      >
        <Flex align="center" gap={2}>
          <Box position="relative" display="inline-flex">
            <IconButton
              aria-label="Open navigation menu"
              icon={
                <Component_GsapSvgIcon>
                  <IoMenuOutline size={24} />
                </Component_GsapSvgIcon>
              }
              variant="ghost"
              size="sm"
              color="var(--circle-text)"
              onClick={onDrawerOpen}
            />
            {hasUnread && (
              <Box
                position="absolute"
                top="4px"
                right="4px"
                w="8px"
                h="8px"
                borderRadius="full"
                bg="#04a51e"
              />
            )}
          </Box>

          <ChakraLink
            as={ReactRouterLink}
            to="/"
            display="flex"
            alignItems="center"
            gap={2}
            fontWeight="bold"
            color="#04a51e"
            fontSize="xl"
            _hover={{ textDecoration: "none" }}
          >
            <Component_CircleSvgMotion size={24} />
            <Text>Circle</Text>
          </ChakraLink>
        </Flex>
      </Flex>

      {/* Floating Left Drawer Sidebar */}
      <Drawer
        isOpen={isDrawerOpen}
        placement="left"
        onClose={onDrawerClose}
        size="xs"
      >
        <DrawerOverlay bg="blackAlpha.700" backdropFilter="blur(4px)" />
        <DrawerContent
          bg={surfaceBg}
          color={surfaceColor}
          borderRight="1px solid var(--circle-border)"
          maxW="260px"
        >
          <DrawerCloseButton mt={1} />
          <DrawerHeader
            display="flex"
            alignItems="center"
            gap={2}
            borderBottom="1px solid var(--circle-border)"
            py={3}
          >
            <Component_CircleSvgMotion size={24} />
            <Text fontWeight="bold" fontSize="xl" color="#04a51e">
              Circle
            </Text>
          </DrawerHeader>

          <DrawerBody py={4} overflowY="auto">
            <Flex flexDir="column" gap={3}>
              {MENU.map((menu) => {
                const isActive = location.pathname === menu.link;
                return (
                  <ChakraLink
                    key={menu.link}
                    as={ReactRouterLink}
                    to={menu.link}
                    onClick={onDrawerClose}
                    display="flex"
                    alignItems="center"
                    gap={3}
                    px={2}
                    py={1.5}
                    borderRadius="10px"
                    fontWeight="semibold"
                    fontSize="md"
                    color={isActive ? "#04a51e" : "var(--circle-text)"}
                    bg={isActive ? "whiteAlpha.100" : "transparent"}
                    _hover={{
                      textDecoration: "none",
                      bg: "whiteAlpha.100",
                    }}
                  >
                    <Box fontSize="22px">
                      <Component_GsapSvgIcon active={isActive}>
                        {menu.icon}
                      </Component_GsapSvgIcon>
                    </Box>
                    <Text>{menu.title}</Text>
                    {menu.link === "/notifications" && unreadCount > 0 && (
                      <Badge
                        ml="auto"
                        bg="#04a51e"
                        color="white"
                        borderRadius="full"
                        px={2}
                        fontSize="xs"
                      >
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </Badge>
                    )}
                    {menu.link === "/messages" && unreadMessages > 0 && (
                      <Badge
                        ml="auto"
                        bg="#04a51e"
                        color="white"
                        borderRadius="full"
                        px={2}
                        fontSize="xs"
                      >
                        {unreadMessages > 99 ? "99+" : unreadMessages}
                      </Badge>
                    )}
                  </ChakraLink>
                );
              })}

              <Box pt={2}>
                <PostThreadModal callback={getThread} />
              </Box>

              <Flex flexDir="column" gap={2} pt={2}>
                <Component_LanguageButton />
                <Component_ColorModeButton />
              </Flex>

              <Link
                display="flex"
                alignItems="center"
                gap={3}
                px={2}
                py={2}
                mt={2}
                borderRadius="10px"
                fontWeight="semibold"
                fontSize="md"
                color="#f31f1f"
                _hover={{ textDecoration: "none", bg: "whiteAlpha.100" }}
                cursor="pointer"
                onClick={onLogoutOpen}
              >
                <Component_GsapSvgIcon>
                  <LogoutSvgIcon />
                </Component_GsapSvgIcon>
                <Text>{t("logout")}</Text>
              </Link>
            </Flex>
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      <Modal_Logout
        isOpen={isLogoutOpen}
        onClose={onLogoutClose}
        onConfirm={handleLogout}
      />
    </>
  );
};

export default Component_SidebarMobile;

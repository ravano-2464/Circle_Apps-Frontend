import { Box, Flex, Text, Link, useBreakpointValue, useDisclosure } from "@chakra-ui/react";
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Component_CircleSvgMotion from "./Component_CircleSvgMotion";
import Component_GsapSvgIcon from "./Component_GsapSvgIcon";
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
import { Link as ReactRouterLink, useNavigate, useLocation } from "react-router-dom";
import { Link as ChakraLink } from "@chakra-ui/react";
import { RootState, useAppDispatch, useAppSelector } from "@/store";
import { SET_LOGOUT } from "@/store/slice/auth";
import { unsubscribeFromPush } from "@/libs/pushNotifications";
import PostThreadModal from "./Modals/Modal_PostThread";
import Modal_Logout from "./Modals/Modal_Logout";
import Component_ColorModeButton from "./Buttons/Component_ColorModeButton";
import Component_LanguageButton from "./Buttons/Component_LanguageButton";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { toast } from "react-toastify";
import { getThreads } from "@/libs/api/call/thread";
import { getNotifications } from "@/libs/api/call/notification";
import { getConversations } from "@/libs/api/call/message";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSocket } from "@/libs/socket";

const Component_Sidebar = (): React.JSX.Element => {
  const { t } = useLanguage();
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
  const location = useLocation();
  const { isOpen, onOpen, onClose } = useDisclosure();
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
    onClose();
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

  const display = useBreakpointValue({ md: "none", lg: "block" });
  const navRef = useRef<HTMLDivElement | null>(null);
  const [hoverTick, setHoverTick] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!navRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".sidebar-nav-item",
        { x: -16, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.45, stagger: 0.04, ease: "power2.out" }
      );
    }, navRef);
    return () => ctx.revert();
  }, []);

  return (
    <Box
      bg={"brand.900"}
      width={"22%"}
      position={"fixed"}
      paddingLeft={"24px"}
      paddingRight={"24px"}
      paddingTop={"16px"}
      height={"100vh"}
      borderRight={"1px solid var(--circle-border)"}
    >
      <Flex ref={navRef} flexDir="column" gap={4}>
        <ChakraLink
          as={ReactRouterLink}
          to="/"
          ml={"12px"}
          display={"flex"}
          gap={2}
          alignItems={"center"}
          fontWeight={"bold"}
          color="#028311"
          fontSize={"52px"}
          _hover={{ textDecoration: "none", color: "#05a355" }}
        >
          <Component_CircleSvgMotion size={44} />
          <Text display={display}>circle</Text>
        </ChakraLink>
        {MENU.map((menu) => {
          const isActive = location.pathname === menu.link;
          return (
            <ChakraLink
              className="sidebar-nav-item"
              key={menu.title}
              as={ReactRouterLink}
              to={menu.link}
              onMouseEnter={() =>
                setHoverTick((prev) => ({
                  ...prev,
                  [menu.link]: (prev[menu.link] || 0) + 1,
                }))
              }
              ml={"12px"}
              display={"flex"}
              alignItems={"center"}
              fontWeight={isActive ? "bold" : "semibold"}
              fontSize={"18px"}
              color={isActive ? "#028311" : "var(--circle-text)"}
              _hover={{
                color: isActive ? "#028311" : "#949494",
                fontWeight: isActive ? "bold" : "bold",
              }}
            >
              <Component_GsapSvgIcon
                active={isActive}
                triggerKey={hoverTick[menu.link] || 0}
              >
                {menu.icon}
              </Component_GsapSvgIcon>
              <Text marginLeft={"8px"}>{menu.title}</Text>
              {menu.link === "/notifications" && unreadCount > 0 && (
                <Box
                  ml={2}
                  px={1.5}
                  py={0.5}
                  fontSize="11px"
                  fontWeight="bold"
                  borderRadius="full"
                  bg="#04a51e"
                  color="white"
                  lineHeight="1"
                >
                  {unreadCount}
                </Box>
              )}
              {menu.link === "/messages" && unreadMessages > 0 && (
                <Box
                  ml={2}
                  px={1.5}
                  py={0.5}
                  fontSize="11px"
                  fontWeight="bold"
                  borderRadius="full"
                  bg="#04a51e"
                  color="white"
                  lineHeight="1"
                >
                  {unreadMessages}
                </Box>
              )}
            </ChakraLink>
          );
        })}
        <PostThreadModal callback={getThread} />
      </Flex>
      <Box position={"absolute"} bottom={"32px"}>
        <Component_LanguageButton />
        <Component_ColorModeButton />
        <Link
          ml={"12px"}
          onMouseEnter={() =>
            setHoverTick((prev) => ({
              ...prev,
              logout: (prev.logout || 0) + 1,
            }))
          }
          display={"flex"}
          alignItems={"center"}
          fontWeight={"semibold"}
          fontSize={"18px"}
          color={"#f31f1f"}
          _hover={{ color: "#ff4d4d", fontWeight: "bold" }}
          cursor={"pointer"}
          onClick={onOpen}
        >
          <Component_GsapSvgIcon triggerKey={hoverTick.logout || 0}>
            <LogoutSvgIcon />
          </Component_GsapSvgIcon>
          <Text marginLeft={"8px"}>{t("logout")}</Text>
        </Link>
      </Box>
      <Modal_Logout isOpen={isOpen} onClose={onClose} onConfirm={handleLogout} />
    </Box>
  );
};

export default Component_Sidebar;
import { Box, Flex, Text, Link, Image, useBreakpointValue, useDisclosure } from "@chakra-ui/react";
import React, { useEffect } from "react";
import { BiLogOut } from "react-icons/bi";
import { BsPersonCircle } from "react-icons/bs";
import { FiSettings } from "react-icons/fi";
import { MdAdminPanelSettings } from "react-icons/md";
import { FaHome, FaRegBell, FaRegBookmark, FaRegEnvelope, FaRegHeart } from "react-icons/fa";
import { MdPersonSearch } from "react-icons/md";
import { Link as ReactRouterLink, useNavigate, useLocation } from "react-router-dom";
import { Link as ChakraLink } from "@chakra-ui/react";
import { RootState, useAppDispatch, useAppSelector } from "@/store";
import { SET_LOGOUT } from "@/store/slice/auth";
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
      icon: <FaHome />,
    },
    {
      title: t("search"),
      link: "/search",
      icon: <MdPersonSearch />,
    },
    {
      title: t("follow"),
      link: "/follow",
      icon: <FaRegHeart />,
    },
    {
      title: t("notifications"),
      link: "/notifications",
      icon: <FaRegBell />,
    },
    {
      title: t("bookmarks"),
      link: "/bookmarks",
      icon: <FaRegBookmark />,
    },
    {
      title: t("messages"),
      link: "/messages",
      icon: <FaRegEnvelope />,
    },
    {
      title: t("profile"),
      link: `/my-profile`,
      icon: <BsPersonCircle />,
    },
    {
      title: t("settings"),
      link: "/settings",
      icon: <FiSettings />,
    },
    ...(isAdmin
      ? [
          {
            title: t("adminPanel"),
            link: "/admin",
            icon: <MdAdminPanelSettings />,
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

  const handleLogout = () => {
    onClose();
    dispatch(SET_LOGOUT());
    toast.success("Logged out successfully");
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
      <Flex flexDir="column" gap={4}>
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
          <Image
            boxSize="48px"
            src="../../src/assets/images/circle.png"
            alt="Circle Logo"
          />
          <Text display={display}>circle</Text>
        </ChakraLink>
        {MENU.map((menu) => {
          const isActive = location.pathname === menu.link;
          return (
            <ChakraLink
              key={menu.title}
              as={ReactRouterLink}
              to={menu.link}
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
              {menu.icon}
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
          display={"flex"}
          alignItems={"center"}
          fontWeight={"semibold"}
          fontSize={"18px"}
          color={"#f31f1f"}
          _hover={{ color: "#ff4d4d", fontWeight: "bold" }}
          cursor={"pointer"}
          onClick={onOpen}
        >
          <BiLogOut />
          <Text marginLeft={"8px"}>{t("logout")}</Text>
        </Link>
      </Box>
      <Modal_Logout isOpen={isOpen} onClose={onClose} onConfirm={handleLogout} />
    </Box>
  );
};

export default Component_Sidebar;
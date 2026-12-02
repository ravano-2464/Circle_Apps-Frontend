import { Box, Flex, Link, Image, useDisclosure } from "@chakra-ui/react";
import React, { useEffect } from "react";
import { Link as ReactRouterLink, useNavigate } from "react-router-dom";
import { Link as ChakraLink } from "@chakra-ui/react";
import { useAppDispatch } from "@/store";
import { SET_LOGOUT } from "@/store/slice/auth";
import PostThreadModal from "./Modals/Modal_PostThread";
import Modal_Logout from "./Modals/Modal_Logout";
import Component_ColorModeButton from "./Buttons/Component_ColorModeButton";
import Component_LanguageButton from "./Buttons/Component_LanguageButton";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { toast } from "react-toastify";
import { getThreads } from "@/libs/api/call/thread";
// import { IThread } from "@/type/app";
import { IoBookmarkOutline, IoHeartOutline, IoHomeOutline, IoLogOutOutline, IoMailOutline, IoNotificationsOutline, IoPersonOutline, IoSearchOutline } from "react-icons/io5";
import { getConversations } from "@/libs/api/call/message";
import { getNotifications } from "@/libs/api/call/notification";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSocket } from "@/libs/socket";

const Component_SidebarMobile = (): React.JSX.Element => {
  const { t } = useLanguage();
  const MENU = [
    {
      link: "/",
      icon: <IoHomeOutline />,
    },
    {
      link: "/search",
      icon: <IoSearchOutline />,
    },
    {
      link: "/follow",
      icon: <IoHeartOutline />,
    },
    {
      link: "/notifications",
      icon: <IoNotificationsOutline />,
    },
    {
      link: "/bookmarks",
      icon: <IoBookmarkOutline />,
    },
    {
      link: "/messages",
      icon: <IoMailOutline />,
    },
    {
      link: `/my-profile`,
      icon: <IoPersonOutline />,
    },
    // {
    //   link: "",
    //   icon: <IoLogOutOutline />,
    // },
  ];

  // const [threads, setThreads] = useState<IThread[] | []>([]);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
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
    toast.success(t("toastLoggedOut"));
    navigate("/login");
  };

  async function getThread() {
    try {
      await getThreads();
      // setThreads(res.data.data);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    getThread();
  }, []);

  return (
    <Box
      bg={"brand.900"}
      position={"fixed"}
      padding={"12px"}
      height={"100vh"}
      borderRight={"1px solid var(--circle-border)"}
    >
      <Flex flexDir="column" gap={6}>
        <ChakraLink
          as={ReactRouterLink}
          to="/"
          alignItems={"center"}
          fontWeight={"bold"}
          color="#028311"
          fontSize={"52px"}
          _hover={{ textDecoration: "none" }}
        >
          <Image
            boxSize="28px"
            src="../../src/assets/images/circle.png"
            alt="Circle Logo"
          />
        </ChakraLink>
        {MENU.map((menu) => (
          <ChakraLink
            key={menu.link}
            as={ReactRouterLink}
            to={menu.link}
            position={"relative"}
            display={"flex"}
            alignItems={"center"}
            fontWeight={"semibold"}
            fontSize={"28px"}
            color={"var(--circle-text)"}
            _hover={{ color: "#949494" }}
          >
            {menu.icon}
            {menu.link === "/notifications" && unreadCount > 0 && (
              <Box
                position="absolute"
                top="-2px"
                right="-4px"
                w="10px"
                h="10px"
                borderRadius="full"
                bg="#04a51e"
              />
            )}
            {menu.link === "/messages" && unreadMessages > 0 && (
              <Box
                position="absolute"
                top="-2px"
                right="-4px"
                w="10px"
                h="10px"
                borderRadius="full"
                bg="#04a51e"
              />
            )}
          </ChakraLink>
        ))}

        <PostThreadModal callback={getThread} />
        <Component_LanguageButton compact />
        <Component_ColorModeButton compact />
        <Link
          display={"flex"}
          alignItems={"center"}
          fontWeight={"semibold"}
          fontSize={"28px"}
          color={"#f31f1f"}
          _hover={{ color: "#ff4d4d" }}
          cursor={"pointer"}
          onClick={onOpen}
        >
          <IoLogOutOutline />
        </Link>
      </Flex>
      <Modal_Logout isOpen={isOpen} onClose={onClose} onConfirm={handleLogout} />
    </Box>
  );
};

export default Component_SidebarMobile;

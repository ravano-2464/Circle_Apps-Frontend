import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar,
  AvatarBadge,
  Box,
  Button,
  Flex,
  Heading,
  IconButton,
  Image,
  Input,
  Progress,
  Spinner,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import { format, formatDistanceToNow, isToday, isYesterday } from "date-fns";
import { enUS, id as idLocale } from "date-fns/locale";
import { IoCheckmark, IoCheckmarkDone, IoSend } from "react-icons/io5";
import { RiImageAddLine } from "react-icons/ri";
import { FiX } from "react-icons/fi";
import { FaRegTrashAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import {
  deleteDirectMessage,
  getConversations,
  getMessagesWithUser,
  IConversationSummary,
  IDirectMessage,
  sendDirectMessage,
} from "@/libs/api/call/message";
import { isVideoUrl } from "@/libs/media";
import Component_GsapSvgIcon from "@/components/Component_GsapSvgIcon";
import { searchUsers } from "@/libs/api/call/user";
import { RootState, useAppSelector } from "@/store";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { translateBackendMessage } from "@/libs/i18n/translateToast";
import { TranslationKey } from "@/libs/i18n/translations";
import { IUser } from "@/type/app";

const formatLastSeen = (
  lastSeen: string | null | undefined,
  lang: "en" | "id",
  t: (key: TranslationKey) => string
): string => {
  if (!lastSeen) return t("offline");
  const date = new Date(lastSeen);
  if (Number.isNaN(date.getTime())) return t("offline");
  const locale = lang === "id" ? idLocale : enUS;
  if (isToday(date)) {
    return `${t("lastSeenTodayAt")} ${format(date, "HH:mm", { locale })}`;
  }
  if (isYesterday(date)) {
    return `${t("lastSeenYesterdayAt")} ${format(date, "HH:mm", { locale })}`;
  }
  return `${t("lastSeenOn")} ${format(date, "dd MMM, HH:mm", { locale })}`;
};

const Page_Messages: React.FC = () => {
  const { userId: paramUserId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const myProfile = useAppSelector((state: RootState) => state.auth.user);
  const { t, lang } = useLanguage();
  const myId = myProfile?.userId;

  const [selectedUserId, setSelectedUserId] = useState<number | null>(
    paramUserId ? Number(paramUserId) : null
  );
  const [messageText, setMessageText] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [searchResults, setSearchResults] = useState<IUser[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const [isPartnerTyping, setIsPartnerTyping] = useState(false);
  const [presenceMap, setPresenceMap] = useState<
    Record<number, { isOnline: boolean; lastSeen?: string | null }>
  >({});
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopTypingEmitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingEmitRef = useRef<number>(0);

  const isMobile = useBreakpointValue({ base: true, md: false });

  const mediaPreview = useMemo(() => {
    if (!mediaFile) return null;
    return {
      url: URL.createObjectURL(mediaFile),
      isVideo: mediaFile.type.startsWith("video/"),
      name: mediaFile.name,
    };
  }, [mediaFile]);

  useEffect(() => {
    return () => {
      if (mediaPreview) URL.revokeObjectURL(mediaPreview.url);
    };
  }, [mediaPreview]);

  useEffect(() => {
    if (paramUserId) {
      setSelectedUserId(Number(paramUserId));
    }
  }, [paramUserId]);

  const { data: convData, isLoading: loadingConv } = useQuery({
    queryKey: ["conversations"],
    queryFn: async () => {
      const response = await getConversations();
      return response.data;
    },
  });

  const { data: chatData, isLoading: loadingChat } = useQuery({
    queryKey: ["messages", selectedUserId],
    queryFn: async () => {
      const response = await getMessagesWithUser(selectedUserId!);
      return response.data;
    },
    enabled: Boolean(selectedUserId),
  });

  // Real-time Socket.io connection
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const socket = io(import.meta.env.VITE_BASE_URL, {
      auth: { token },
    });
    socketRef.current = socket;

    setIsPartnerTyping(false);

    socket.on("receive_message", (incoming: IDirectMessage) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      if (
        selectedUserId &&
        (incoming.senderId === selectedUserId ||
          incoming.receiverId === selectedUserId)
      ) {
        if (incoming.senderId === selectedUserId) {
          setIsPartnerTyping(false);
          socket.emit("mark_read", { partnerId: selectedUserId });
        }
        queryClient.invalidateQueries({
          queryKey: ["messages", selectedUserId],
        });
      }
    });

    socket.on("typing", (payload: { senderId: number }) => {
      if (selectedUserId && payload.senderId === selectedUserId) {
        setIsPartnerTyping(true);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
          setIsPartnerTyping(false);
        }, 3000);
      }
    });

    socket.on("stop_typing", (payload: { senderId: number }) => {
      if (selectedUserId && payload.senderId === selectedUserId) {
        setIsPartnerTyping(false);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      }
    });

    socket.on(
      "messages_read",
      (payload: { readerId: number; partnerId: number; readAt: string }) => {
        if (selectedUserId && payload.readerId === selectedUserId) {
          queryClient.setQueryData<{
            status: boolean;
            message: string;
            partner: IConversationSummary["partner"] | null;
            data: IDirectMessage[];
          }>(["messages", selectedUserId], (old) => {
            if (!old?.data) return old;
            return {
              ...old,
              data: old.data.map((msg) =>
                msg.senderId === myId && !msg.isRead
                  ? { ...msg, isRead: true, readAt: payload.readAt }
                  : msg
              ),
            };
          });
        }
      }
    );

    socket.on(
      "message_deleted",
      (payload: { messageId: number; senderId: number; receiverId: number }) => {
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
        if (
          selectedUserId &&
          (payload.senderId === selectedUserId ||
            payload.receiverId === selectedUserId)
        ) {
          queryClient.setQueryData<{
            status: boolean;
            message: string;
            partner: IConversationSummary["partner"] | null;
            data: IDirectMessage[];
          }>(["messages", selectedUserId], (old) => {
            if (!old?.data) return old;
            return {
              ...old,
              data: old.data.filter((m) => m.id !== payload.messageId),
            };
          });
        }
      }
    );

    socket.on(
      "user_status",
      (payload: {
        userId: number;
        isOnline: boolean;
        lastSeen?: string | null;
      }) => {
        setPresenceMap((prev) => ({
          ...prev,
          [payload.userId]: {
            isOnline: payload.isOnline,
            lastSeen: payload.lastSeen ?? prev[payload.userId]?.lastSeen ?? null,
          },
        }));
      }
    );

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (stopTypingEmitTimeoutRef.current) {
        clearTimeout(stopTypingEmitTimeoutRef.current);
      }
      socket.disconnect();
      socketRef.current = null;
    };
  }, [selectedUserId, queryClient, myId]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData?.data, isPartnerTyping]);

  // User search for starting a new DM
  useEffect(() => {
    const trimmed = userSearch.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await searchUsers(trimmed);
        if (cancelled) return;
        const list: IUser[] = res.data?.data ?? [];
        setSearchResults(list.filter((u) => u.id !== myId));
      } catch {
        if (!cancelled) setSearchResults([]);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [userSearch, myId]);

  const handleSelectPartner = (partnerId: number) => {
    setSelectedUserId(partnerId);
    setUserSearch("");
    setSearchResults([]);
    navigate(`/messages/${partnerId}`);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || (!messageText.trim() && !mediaFile) || sending) return;

    if (stopTypingEmitTimeoutRef.current) {
      clearTimeout(stopTypingEmitTimeoutRef.current);
    }
    socketRef.current?.emit("stop_typing", { receiverId: selectedUserId });
    setSending(true);
    if (mediaFile) {
      setUploadProgress(0);
    }
    try {
      await sendDirectMessage(
        selectedUserId,
        messageText.trim(),
        mediaFile,
        mediaFile ? (pct) => setUploadProgress(pct) : undefined
      );
      setMessageText("");
      setMediaFile(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["messages", selectedUserId] }),
        queryClient.invalidateQueries({ queryKey: ["conversations"] }),
      ]);
    } catch (error) {
      const raw = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(translateBackendMessage(raw, lang, t("toastSendMessageFailed")));
    } finally {
      setSending(false);
      setUploadProgress(null);
    }
  };

  const handleDeleteMessage = async (messageId: number) => {
    if (!selectedUserId) return;
    setDeletingId(messageId);
    try {
      await deleteDirectMessage(messageId);
      queryClient.setQueryData<{
        status: boolean;
        message: string;
        partner: IConversationSummary["partner"] | null;
        data: IDirectMessage[];
      }>(["messages", selectedUserId], (old) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: old.data.filter((m) => m.id !== messageId),
        };
      });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      toast.success(t("toastMessageDeleted"));
    } catch (error) {
      const raw = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(translateBackendMessage(raw, lang, t("toastDeleteMessageFailed")));
    } finally {
      setDeletingId(null);
    }
  };

  const conversations: IConversationSummary[] = convData?.data ?? [];
  const messages: IDirectMessage[] = chatData?.data ?? [];
  const activePartner = chatData?.partner;

  const showList = !isMobile || !selectedUserId;
  const showChat = !isMobile || Boolean(selectedUserId);

  const getPartnerPresence = (partner?: {
    id: number;
    isOnline?: boolean;
    lastSeen?: string | null;
  } | null) => {
    if (!partner) return { isOnline: false, lastSeen: null };
    return (
      presenceMap[partner.id] ?? {
        isOnline: Boolean(partner.isOnline),
        lastSeen: partner.lastSeen ?? null,
      }
    );
  };

  const activePresence = getPartnerPresence(activePartner);

  return (
    <Box minHeight="100vh" bg="brand.900" color="var(--circle-text)">
      <Box
        p={4}
        borderBottom="1px solid var(--circle-border)"
        bg="var(--circle-bg)"
      >
        <Heading fontSize={{ base: "20px", lg: "24px" }} fontWeight="semibold">
          {t("messagesTitle")}
        </Heading>
      </Box>

      <Flex height="calc(100vh - 69px)">
        {/* Left: Conversations & User Picker */}
        {showList && (
          <Box
            width={{ base: "100%", md: "38%" }}
            borderRight={{ base: "none", md: "1px solid var(--circle-border)" }}
            overflowY="auto"
          >
            <Box p={3} borderBottom="1px solid #2e2e2e">
              <Input
                size="sm"
                placeholder={t("startNewChat")}
                bg="var(--circle-input)"
                border="none"
                borderRadius="full"
                color="var(--circle-text)"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
              {searchResults.length > 0 && (
                <Box mt={2} bg="var(--circle-card)" borderRadius="8px" p={1}>
                  {searchResults.map((u) => (
                    <Flex
                      key={u.id}
                      alignItems="center"
                      gap={2}
                      p={2}
                      borderRadius="6px"
                      cursor="pointer"
                      _hover={{ bg: "#333333" }}
                      onClick={() => handleSelectPartner(u.id)}
                    >
                      <Avatar
                        size="xs"
                        src={u.profile?.avatar || ""}
                        name={u.fullname}
                      />
                      <Box>
                        <Text fontSize="xs" fontWeight="bold">
                          {u.fullname}
                        </Text>
                        <Text fontSize="11px" color="gray.400">
                          @{u.username}
                        </Text>
                      </Box>
                    </Flex>
                  ))}
                </Box>
              )}
            </Box>

            {loadingConv ? (
              <Flex justifyContent="center" py={8}>
                <Spinner color="#04a51e" size="md" />
              </Flex>
            ) : conversations.length === 0 ? (
              <Text color="gray.500" fontSize="xs" textAlign="center" p={6}>
                {t("noConversations")}
              </Text>
            ) : (
              conversations.map((conv) => (
                <Flex
                  key={conv.partner.id}
                  p={3}
                  gap={3}
                  alignItems="center"
                  cursor="pointer"
                  borderBottom="1px solid #2e2e2e"
                  bg={
                    selectedUserId === conv.partner.id
                      ? "var(--circle-card)"
                      : "transparent"
                  }
                  _hover={{ bg: "#242424" }}
                  onClick={() => handleSelectPartner(conv.partner.id)}
                >
                  <Avatar
                    size="sm"
                    src={conv.partner.profile?.avatar || ""}
                    name={conv.partner.fullname}
                  >
                    {getPartnerPresence(conv.partner).isOnline && (
                      <AvatarBadge
                        boxSize="10px"
                        bg="#22c55e"
                        borderColor="var(--circle-bg)"
                      />
                    )}
                  </Avatar>
                  <Box flex={1} minW={0}>
                    <Flex justifyContent="space-between" alignItems="center">
                      <Text fontSize="sm" fontWeight="bold" isTruncated>
                        {conv.partner.fullname}
                      </Text>
                      {conv.unreadCount > 0 && (
                        <Box
                          px={1.5}
                          py={0.5}
                          fontSize="10px"
                          fontWeight="bold"
                          borderRadius="full"
                          bg="#04a51e"
                          color="var(--circle-text)"
                        >
                          {conv.unreadCount}
                        </Box>
                      )}
                    </Flex>
                    <Text fontSize="xs" color="gray.400" isTruncated>
                      {conv.lastMessage.senderId === myId ? t("youPrefix") : ""}
                      {conv.lastMessage.content ||
                        (conv.lastMessage.mediaUrl
                          ? t("mediaAttachmentLabel")
                          : "")}
                    </Text>
                  </Box>
                </Flex>
              ))
            )}
          </Box>
        )}

        {/* Right: Active Chat */}
        {showChat && (
          <Flex flex={1} flexDir="column" height="100%">
            {!selectedUserId ? (
              <Flex
                flex={1}
                justifyContent="center"
                alignItems="center"
                px={6}
              >
                <Text color="gray.500" fontSize="sm" textAlign="center">
                  Select a conversation or search for a user to start a direct
                  message.
                </Text>
              </Flex>
            ) : (
              <>
                {/* Chat Header */}
                <Flex
                  p={3}
                  borderBottom="1px solid var(--circle-border)"
                  alignItems="center"
                  justifyContent="space-between"
                  bg="var(--circle-bg)"
                >
                  <Flex
                    alignItems="center"
                    gap={3}
                    cursor="pointer"
                    onClick={() =>
                      activePartner && navigate(`/profile/${activePartner.id}`)
                    }
                  >
                    <Avatar
                      size="sm"
                      src={activePartner?.profile?.avatar || ""}
                      name={activePartner?.fullname}
                    >
                      {activePresence.isOnline && (
                        <AvatarBadge
                          boxSize="10px"
                          bg="#22c55e"
                          borderColor="var(--circle-bg)"
                        />
                      )}
                    </Avatar>
                    <Box>
                      <Text fontSize="sm" fontWeight="bold">
                        {activePartner?.fullname || "User"}
                      </Text>
                      <Text
                        fontSize="xs"
                        color={
                          isPartnerTyping
                            ? "#04a51e"
                            : activePresence.isOnline
                            ? "#22c55e"
                            : "gray.400"
                        }
                      >
                        {isPartnerTyping
                          ? t("typing")
                          : activePresence.isOnline
                          ? t("online")
                          : activePresence.lastSeen
                          ? formatLastSeen(activePresence.lastSeen, lang, t)
                          : `@${activePartner?.username}`}
                      </Text>
                    </Box>
                  </Flex>
                  {isMobile && (
                    <Button
                      size="xs"
                      variant="outline"
                      color="white"
                      onClick={() => {
                        setSelectedUserId(null);
                        navigate("/messages");
                      }}
                    >
                      {t("back")}
                    </Button>
                  )}
                </Flex>

                {/* Messages List */}
                <Flex
                  flex={1}
                  flexDir="column"
                  gap={2}
                  p={4}
                  overflowY="auto"
                >
                  {loadingChat ? (
                    <Flex justifyContent="center" py={8}>
                      <Spinner color="#04a51e" size="md" />
                    </Flex>
                  ) : messages.length === 0 ? (
                    <Text
                      color="gray.500"
                      fontSize="xs"
                      textAlign="center"
                      mt={8}
                    >
                      {t("noMessages")}
                    </Text>
                  ) : (
                    messages.map((msg) => {
                      const isMine = msg.senderId === myId;
                      return (
                        <Flex
                          key={msg.id}
                          justifyContent={isMine ? "flex-end" : "flex-start"}
                        >
                          <Box
                            maxW="75%"
                            px={3.5}
                            py={2}
                            borderRadius="14px"
                            bg={isMine ? "#04a51e" : "var(--circle-card)"}
                            color="var(--circle-text)"
                          >
                            {msg.mediaUrl && (
                              <Box mb={msg.content ? 1.5 : 0}>
                                {isVideoUrl(msg.mediaUrl) ? (
                                  <Box
                                    as="video"
                                    src={msg.mediaUrl}
                                    controls
                                    playsInline
                                    preload="metadata"
                                    maxH="240px"
                                    borderRadius="10px"
                                    bg="black"
                                  />
                                ) : (
                                  <Image
                                    src={msg.mediaUrl}
                                    alt="attachment"
                                    maxH="240px"
                                    borderRadius="10px"
                                    objectFit="cover"
                                  />
                                )}
                              </Box>
                            )}
                            {msg.content && (
                              <Text fontSize="sm">{msg.content}</Text>
                            )}
                            <Flex align="center" justify="flex-end" gap={1} mt={0.5}>
                              <Text
                                fontSize="10px"
                                color={isMine ? "whiteAlpha.800" : "gray.400"}
                              >
                                {formatDistanceToNow(new Date(msg.createdAt), {
                                  addSuffix: true,
                                  locale: lang === "id" ? idLocale : enUS,
                                })}
                              </Text>
                              {isMine && (
                                <IconButton
                                  aria-label={t("deleteMessageBtn")}
                                  title={t("deleteMessageBtn")}
                                  icon={<FaRegTrashAlt size={11} />}
                                  size="xs"
                                  variant="ghost"
                                  minW="auto"
                                  h="auto"
                                  p={0.5}
                                  color="whiteAlpha.800"
                                  _hover={{ color: "red.200", bg: "transparent" }}
                                  isLoading={deletingId === msg.id}
                                  onClick={() => handleDeleteMessage(msg.id)}
                                />
                              )}
                              {isMine && (
                                <Flex
                                  align="center"
                                  gap={0.5}
                                  color={
                                    msg.isRead ? "#bae6fd" : "whiteAlpha.700"
                                  }
                                  title={
                                    msg.isRead && msg.readAt
                                      ? `${t("readAt")} ${format(new Date(msg.readAt), "HH:mm")}`
                                      : t("sent")
                                  }
                                >
                                  {msg.isRead ? (
                                    <IoCheckmarkDone size={13} />
                                  ) : (
                                    <IoCheckmark size={13} />
                                  )}
                                  {msg.isRead && msg.readAt && (
                                    <Text fontSize="9px">
                                      {t("readAt")} {format(new Date(msg.readAt), "HH:mm")}
                                    </Text>
                                  )}
                                </Flex>
                              )}
                            </Flex>
                          </Box>
                        </Flex>
                      );
                    })
                  )}
                  {isPartnerTyping && (
                    <Flex justifyContent="flex-start">
                      <Box
                        px={3.5}
                        py={2}
                        borderRadius="14px"
                        bg="var(--circle-card)"
                        color="gray.400"
                        fontSize="xs"
                        fontStyle="italic"
                      >
                        {activePartner?.fullname || "User"} {t("isTyping")}
                      </Box>
                    </Flex>
                  )}
                  <div ref={messagesEndRef} />
                </Flex>

                {/* Attachment Preview & Upload Progress */}
                {(mediaPreview || uploadProgress !== null) && (
                  <Box
                    px={3}
                    pt={2}
                    pb={1}
                    borderTop="1px solid var(--circle-border)"
                    bg="var(--circle-bg)"
                  >
                    {uploadProgress !== null && (
                      <Box mb={2}>
                        <Flex
                          justify="space-between"
                          fontSize="xs"
                          color="gray.400"
                          mb={1}
                        >
                          <Text>
                            {uploadProgress >= 100
                              ? t("processingMedia")
                              : t("uploadingMedia")}
                          </Text>
                          <Text fontWeight="bold" color="#04a51e">
                            {uploadProgress}%
                          </Text>
                        </Flex>
                        <Progress
                          value={uploadProgress}
                          size="xs"
                          colorScheme="green"
                          borderRadius="full"
                          hasStripe
                          isAnimated
                        />
                      </Box>
                    )}
                    {mediaPreview && (
                      <Box position="relative" display="inline-block">
                        {mediaPreview.isVideo ? (
                          <Box
                            as="video"
                            src={mediaPreview.url}
                            controls
                            maxH="140px"
                            borderRadius="8px"
                            bg="black"
                          />
                        ) : (
                          <Image
                            src={mediaPreview.url}
                            alt={mediaPreview.name}
                            maxH="120px"
                            borderRadius="8px"
                            objectFit="cover"
                          />
                        )}
                        <IconButton
                          aria-label="Remove attachment"
                          icon={<FiX size={12} />}
                          size="xs"
                          borderRadius="full"
                          position="absolute"
                          top={1}
                          right={1}
                          bg="blackAlpha.700"
                          color="white"
                          _hover={{ bg: "red.500" }}
                          onClick={() => setMediaFile(null)}
                        />
                      </Box>
                    )}
                  </Box>
                )}

                {/* Message Input */}
                <form onSubmit={handleSend}>
                  <Flex
                    p={3}
                    gap={2}
                    borderTop="1px solid var(--circle-border)"
                    bg="var(--circle-bg)"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setMediaFile(file);
                        e.target.value = "";
                      }}
                    />
                    <IconButton
                      aria-label={t("attachMedia")}
                      title={t("attachMedia")}
                      icon={
                        <Component_GsapSvgIcon>
                          <RiImageAddLine size={20} />
                        </Component_GsapSvgIcon>
                      }
                      variant="ghost"
                      color="#04a51e"
                      borderRadius="full"
                      onClick={() => fileInputRef.current?.click()}
                    />
                    <Input
                      placeholder={t("writeMessage")}
                      bg="var(--circle-input)"
                      border="none"
                      borderRadius="full"
                      color="var(--circle-text)"
                      value={messageText}
                      onChange={(e) => {
                        const val = e.target.value;
                        setMessageText(val);
                        if (!selectedUserId || !socketRef.current) return;
                        const now = Date.now();
                        if (val.trim()) {
                          if (now - lastTypingEmitRef.current > 1000) {
                            socketRef.current.emit("typing", {
                              receiverId: selectedUserId,
                            });
                            lastTypingEmitRef.current = now;
                          }
                          if (stopTypingEmitTimeoutRef.current) {
                            clearTimeout(stopTypingEmitTimeoutRef.current);
                          }
                          stopTypingEmitTimeoutRef.current = setTimeout(() => {
                            socketRef.current?.emit("stop_typing", {
                              receiverId: selectedUserId,
                            });
                          }, 1500);
                        } else {
                          socketRef.current.emit("stop_typing", {
                            receiverId: selectedUserId,
                          });
                        }
                      }}
                    />
                    <Button
                      type="submit"
                      bg="#04a51e"
                      color="white"
                      borderRadius="full"
                      px={5}
                      _hover={{ bg: "#05c424" }}
                      isLoading={sending}
                      isDisabled={!messageText.trim() && !mediaFile}
                    >
                      <Component_GsapSvgIcon>
                        <IoSend />
                      </Component_GsapSvgIcon>
                    </Button>
                  </Flex>
                </form>
              </>
            )}
          </Flex>
        )}
      </Flex>
    </Box>
  );
};

export default Page_Messages;

import React, { useEffect, useRef, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Spinner,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import { formatDistanceToNow } from "date-fns";
import { IoSend } from "react-icons/io5";
import {
  getConversations,
  getMessagesWithUser,
  IConversationSummary,
  IDirectMessage,
  sendDirectMessage,
} from "@/libs/api/call/message";
import { searchUsers } from "@/libs/api/call/user";
import { RootState, useAppSelector } from "@/store";
import { IUser } from "@/type/app";

const Page_Messages: React.FC = () => {
  const { userId: paramUserId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const myProfile = useAppSelector((state: RootState) => state.auth.user);
  const myId = myProfile?.userId;

  const [selectedUserId, setSelectedUserId] = useState<number | null>(
    paramUserId ? Number(paramUserId) : null
  );
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [searchResults, setSearchResults] = useState<IUser[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const isMobile = useBreakpointValue({ base: true, md: false });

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

    socket.on("receive_message", (incoming: IDirectMessage) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      if (
        selectedUserId &&
        (incoming.senderId === selectedUserId ||
          incoming.receiverId === selectedUserId)
      ) {
        queryClient.invalidateQueries({
          queryKey: ["messages", selectedUserId],
        });
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [selectedUserId, queryClient]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData?.data]);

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
    if (!selectedUserId || !messageText.trim() || sending) return;

    setSending(true);
    try {
      await sendDirectMessage(selectedUserId, messageText.trim());
      setMessageText("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["messages", selectedUserId] }),
        queryClient.invalidateQueries({ queryKey: ["conversations"] }),
      ]);
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setSending(false);
    }
  };

  const conversations: IConversationSummary[] = convData?.data ?? [];
  const messages: IDirectMessage[] = chatData?.data ?? [];
  const activePartner = chatData?.partner;

  const showList = !isMobile || !selectedUserId;
  const showChat = !isMobile || Boolean(selectedUserId);

  return (
    <Box minHeight="100vh" bg="brand.900" color="var(--circle-text)">
      <Box
        p={4}
        borderBottom="1px solid var(--circle-border)"
        bg="var(--circle-bg)"
      >
        <Heading fontSize={{ base: "20px", lg: "24px" }} fontWeight="semibold">
          Messages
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
                placeholder="Start new chat (search user)..."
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
                No conversations yet. Search a user above to start chatting!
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
                  />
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
                      {conv.lastMessage.senderId === myId ? "You: " : ""}
                      {conv.lastMessage.content}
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
                    />
                    <Box>
                      <Text fontSize="sm" fontWeight="bold">
                        {activePartner?.fullname || "User"}
                      </Text>
                      <Text fontSize="xs" color="gray.400">
                        @{activePartner?.username}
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
                      Back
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
                      No messages yet. Say hello!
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
                            <Text fontSize="sm">{msg.content}</Text>
                            <Text
                              fontSize="10px"
                              color={isMine ? "whiteAlpha.800" : "gray.400"}
                              mt={0.5}
                              textAlign="right"
                            >
                              {formatDistanceToNow(new Date(msg.createdAt), {
                                addSuffix: true,
                              })}
                            </Text>
                          </Box>
                        </Flex>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </Flex>

                {/* Message Input */}
                <form onSubmit={handleSend}>
                  <Flex
                    p={3}
                    gap={2}
                    borderTop="1px solid var(--circle-border)"
                    bg="var(--circle-bg)"
                  >
                    <Input
                      placeholder="Write a message..."
                      bg="var(--circle-input)"
                      border="none"
                      borderRadius="full"
                      color="var(--circle-text)"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                    />
                    <Button
                      type="submit"
                      bg="#04a51e"
                      color="white"
                      borderRadius="full"
                      px={5}
                      _hover={{ bg: "#05c424" }}
                      isLoading={sending}
                      isDisabled={!messageText.trim()}
                    >
                      <IoSend />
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

import React, { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Flex,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Text,
  Textarea,
  useDisclosure,
} from "@chakra-ui/react";
import { FaQuoteRight, FaRetweet } from "react-icons/fa";
import Component_GsapSvgIcon from "../Component_GsapSvgIcon";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { repostThread } from "@/libs/api/call/thread";
import {
  optimisticallyAdjustThreadCount,
  rollbackThreadQueries,
  ThreadQueriesSnapshot,
} from "@/libs/optimisticThreads";
import { IThread } from "@/type/app";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { translateBackendMessage } from "@/libs/i18n/translateToast";

interface IRepostButtonProps {
  thread: IThread;
  callback?: () => void;
}

const Component_RepostButton: React.FC<IRepostButtonProps> = ({
  thread,
  callback,
}) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [quoteText, setQuoteText] = useState("");
  const queryClient = useQueryClient();
  const { t, lang } = useLanguage();

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["threads"] }),
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] }),
      queryClient.invalidateQueries({ queryKey: ["hashtag-threads"] }),
      queryClient.invalidateQueries({ queryKey: ["trending-hashtags"] }),
    ]);
    if (callback) callback();
  };

  const repostMutation = useMutation({
    mutationFn: (content?: string) => repostThread(Number(thread.id), content),
    onMutate: async () => {
      const previousThreads: ThreadQueriesSnapshot =
        await optimisticallyAdjustThreadCount(
          queryClient,
          Number(thread.id),
          "reposts",
          1
        );
      return { previousThreads };
    },
    onSuccess: () => {
      toast.success(t("toastReposted"));
      setQuoteText("");
      onClose();
    },
    onError: (error: unknown, _vars, context) => {
      rollbackThreadQueries(queryClient, context?.previousThreads);
      const raw = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(translateBackendMessage(raw, lang, t("toastRepostFailed")));
    },
    onSettled: async () => {
      await invalidateAll();
    },
  });

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteText.trim()) return;
    repostMutation.mutate(quoteText.trim());
  };

  return (
    <>
      <Box onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <Menu>
          <MenuButton
            as={Box}
            cursor="pointer"
            display="flex"
            alignItems="center"
            gap={1.5}
            color="gray"
            _hover={{ color: "#04a51e" }}
            aria-label="Repost options"
          >
            <Flex alignItems="center" gap={2}>
              <Component_GsapSvgIcon>
                <FaRetweet size={18} />
              </Component_GsapSvgIcon>
              <Text color="#858585" fontSize="14px">
                {thread._count?.reposts ?? 0}
              </Text>
            </Flex>
          </MenuButton>
          <MenuList
            bg="var(--circle-card)"
            borderColor="var(--circle-border)"
            minW="160px"
          >
            <MenuItem
              bg="transparent"
              color="var(--circle-text)"
              _hover={{ bg: "var(--circle-input)" }}
              icon={<FaRetweet color="#04a51e" />}
              onClick={() => repostMutation.mutate(undefined)}
            >
              {t("repost")}
            </MenuItem>
            <MenuItem
              bg="transparent"
              color="var(--circle-text)"
              _hover={{ bg: "var(--circle-input)" }}
              icon={<FaQuoteRight color="#38bdf8" />}
              onClick={onOpen}
            >
              {t("quoteThread")}
            </MenuItem>
          </MenuList>
        </Menu>
      </Box>

      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay />
        <ModalContent
          bg="var(--circle-card)"
          borderRadius="12px"
          border="1px solid var(--circle-border)"
        >
          <ModalHeader color="var(--circle-text)">
            {t("quoteThread")}
          </ModalHeader>
          <ModalCloseButton color="var(--circle-text)" />
          <ModalBody pb={6}>
            <form onSubmit={handleQuoteSubmit}>
              <Textarea
                value={quoteText}
                onChange={(e) => setQuoteText(e.target.value)}
                placeholder="Add a comment..."
                color="var(--circle-text)"
                borderColor="var(--circle-border)"
                focusBorderColor="#04a51e"
                rows={3}
                mb={3}
                required
              />

              {/* Original Thread Preview */}
              <Box
                p={3}
                mb={4}
                borderRadius="10px"
                border="1px solid var(--circle-border)"
                bg="var(--circle-bg)"
              >
                <Flex alignItems="center" gap={2} mb={1}>
                  <Avatar
                    size="xs"
                    src={thread.author?.profile?.avatar || ""}
                    name={thread.author?.fullname}
                  />
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    color="var(--circle-text)"
                  >
                    {thread.author?.fullname}
                  </Text>
                  <Text fontSize="xs" color="gray.400">
                    @{thread.author?.username}
                  </Text>
                </Flex>
                {thread.content && (
                  <Text fontSize="xs" color="var(--circle-text)" noOfLines={3}>
                    {thread.content}
                  </Text>
                )}
              </Box>

              <Flex gap={3}>
                <Button
                  type="button"
                  variant="outline"
                  borderColor="gray.500"
                  color="var(--circle-text)"
                  width="50%"
                  borderRadius="30px"
                  _hover={{ bg: "var(--circle-input)" }}
                  onClick={onClose}
                >
                  {t("cancel")}
                </Button>
                <Button
                  type="submit"
                  bg="#04a51e"
                  color="white"
                  width="50%"
                  borderRadius="30px"
                  _hover={{ bg: "#05c424" }}
                  isLoading={repostMutation.isPending}
                  isDisabled={!quoteText.trim()}
                >
                  {t("repost")}
                </Button>
              </Flex>
            </form>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default Component_RepostButton;

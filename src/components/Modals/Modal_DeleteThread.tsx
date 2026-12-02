import {
  Box,
  Button,
  Flex,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import React from "react";
import { deleteThread } from "@/libs/api/call/thread";
import { GoTrash } from "react-icons/go";
import { useAppDispatch, useAppSelector } from "@/store";
import { getMyProfileAsync } from "@/store/async/profile";
import { getMyThreadAsync } from "@/store/async/thread";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { translateBackendMessage } from "@/libs/i18n/translateToast";

interface IThreadDeleteProps {
  threadId?: number;
  callback?: () => void;
}

const Modal_DeleteThread: React.FC<IThreadDeleteProps> = ({
  threadId,
  callback,
}) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const profile = useAppSelector((state) => state.auth.user);
  const { t, lang } = useLanguage();

  const mutation = useMutation({
    mutationFn: () => deleteThread(Number(threadId)),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["threads"] }),
        queryClient.invalidateQueries({ queryKey: ["replies"] }),
        queryClient.invalidateQueries({ queryKey: ["bookmarks"] }),
        queryClient.invalidateQueries({ queryKey: ["hashtag-threads"] }),
        queryClient.invalidateQueries({ queryKey: ["trending-hashtags"] }),
      ]);
      await dispatch(getMyProfileAsync());
      if (profile?.id) {
        await dispatch(getMyThreadAsync(profile.id));
      }
      if (callback) callback();
      toast.success(t("toastThreadDeleted"));
      onClose();
    },
    onError: (error: unknown) => {
      const raw = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(translateBackendMessage(raw, lang, t("toastThreadDeleteFailed")));
    },
  });

  return (
    <>
      <Box
        as="button"
        type="button"
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          onOpen();
        }}
        color="gray.400"
        _hover={{ color: "#e11616" }}
        cursor="pointer"
        display="flex"
        alignItems="center"
        aria-label="Delete thread"
      >
        <GoTrash size={16} />
      </Box>

      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay />
        <ModalContent
          bg="var(--circle-card)"
          borderRadius="12px"
          border="1px solid var(--circle-border)"
        >
          <ModalHeader color="var(--circle-text)">{t("deleteThreadTitle")}</ModalHeader>
          <ModalCloseButton color="var(--circle-text)" />
          <ModalBody pb={6}>
            <Text color="var(--circle-text-muted)" mb={5} fontSize="sm">
              {t("deleteThreadDesc")}
            </Text>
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
                type="button"
                bg="#e11616"
                width="50%"
                borderRadius="30px"
                color="white"
                _hover={{ bg: "#c51111" }}
                isLoading={mutation.isPending}
                onClick={() => mutation.mutate()}
              >
                {t("delete")}
              </Button>
            </Flex>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default Modal_DeleteThread;

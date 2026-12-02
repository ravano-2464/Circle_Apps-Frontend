import React, { useEffect, useState } from "react";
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
  Textarea,
  useDisclosure,
} from "@chakra-ui/react";
import { FiEdit2 } from "react-icons/fi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { updateThread } from "@/libs/api/call/thread";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { translateBackendMessage } from "@/libs/i18n/translateToast";

interface IModalEditThreadProps {
  threadId?: number;
  initialContent: string;
  callback?: () => void;
}

const Modal_EditThread: React.FC<IModalEditThreadProps> = ({
  threadId,
  initialContent,
  callback,
}) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [content, setContent] = useState(initialContent);
  const queryClient = useQueryClient();
  const { t, lang } = useLanguage();

  useEffect(() => {
    if (isOpen) {
      setContent(initialContent);
    }
  }, [isOpen, initialContent]);

  const mutation = useMutation({
    mutationFn: () => updateThread(Number(threadId), content),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["threads"] }),
        queryClient.invalidateQueries({ queryKey: ["replies"] }),
        queryClient.invalidateQueries({ queryKey: ["bookmarks"] }),
        queryClient.invalidateQueries({ queryKey: ["hashtag-threads"] }),
        queryClient.invalidateQueries({ queryKey: ["trending-hashtags"] }),
      ]);
      if (callback) callback();
      toast.success(t("toastThreadUpdated"));
      onClose();
    },
    onError: (error: unknown) => {
      const raw = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(translateBackendMessage(raw, lang, t("toastThreadUpdateFailed")));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !threadId) return;
    mutation.mutate();
  };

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
        _hover={{ color: "#04a51e" }}
        cursor="pointer"
        aria-label="Edit thread"
      >
        <FiEdit2 size={15} />
      </Box>

      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay />
        <ModalContent
          bg="var(--circle-card)"
          borderRadius="12px"
          border="1px solid var(--circle-border)"
        >
          <ModalHeader color="var(--circle-text)">{t("editThreadTitle")}</ModalHeader>
          <ModalCloseButton color="var(--circle-text)" />
          <ModalBody pb={6}>
            <form onSubmit={handleSubmit}>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                color="var(--circle-text)"
                borderColor="var(--circle-border)"
                focusBorderColor="#04a51e"
                rows={4}
                mb={4}
                placeholder={t("editThreadPlaceholder")}
                required
              />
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
                  isLoading={mutation.isPending}
                  isDisabled={!content.trim()}
                >
                  {t("save")}
                </Button>
              </Flex>
            </form>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
};

export default Modal_EditThread;

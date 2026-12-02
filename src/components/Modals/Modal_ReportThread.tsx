import React, { useState } from "react";
import {
  Button,
  FormControl,
  FormLabel,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Textarea,
} from "@chakra-ui/react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { reportThread } from "@/libs/api/call/moderation";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { translateBackendMessage } from "@/libs/i18n/translateToast";

interface IReportThreadModalProps {
  threadId: number;
  isOpen: boolean;
  onClose: () => void;
}

const Modal_ReportThread: React.FC<IReportThreadModalProps> = ({
  threadId,
  isOpen,
  onClose,
}) => {
  const { t, lang } = useLanguage();
  const [reason, setReason] = useState("Spam");
  const [details, setDetails] = useState("");

  const reportMutation = useMutation({
    mutationFn: () => reportThread(threadId, reason, details),
    onSuccess: () => {
      toast.success(t("reportSuccess"));
      setDetails("");
      onClose();
    },
    onError: (error: unknown) => {
      const raw = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(translateBackendMessage(raw, lang, t("reportFailed")));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!threadId || !reason) return;
    reportMutation.mutate();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay bg="blackAlpha.700" backdropFilter="blur(4px)" />
      <ModalContent
        bg="var(--circle-card)"
        color="var(--circle-text)"
        border="1px solid var(--circle-border)"
        borderRadius="16px"
        onClick={(e) => e.stopPropagation()}
      >
        <ModalHeader>{t("reportThreadTitle")}</ModalHeader>
        <ModalCloseButton />
        <form onSubmit={handleSubmit}>
          <ModalBody display="flex" flexDir="column" gap={4}>
            <FormControl>
              <FormLabel fontSize="sm">{t("reportReasonLabel")}</FormLabel>
              <Select
                bg="var(--circle-input)"
                border="none"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option value="Spam" style={{ color: "#000" }}>
                  {t("reportReasonSpam")}
                </option>
                <option value="Harassment" style={{ color: "#000" }}>
                  {t("reportReasonHarassment")}
                </option>
                <option value="Hate Speech" style={{ color: "#000" }}>
                  {t("reportReasonHateSpeech")}
                </option>
                <option value="Misinformation" style={{ color: "#000" }}>
                  {t("reportReasonMisinfo")}
                </option>
                <option value="Other" style={{ color: "#000" }}>
                  {t("reportReasonOther")}
                </option>
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel fontSize="sm">{t("reportDetailsLabel")}</FormLabel>
              <Textarea
                bg="var(--circle-input)"
                border="none"
                placeholder={t("reportDetailsPlaceholder")}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={3}
              />
            </FormControl>
          </ModalBody>

          <ModalFooter gap={2}>
            <Button variant="ghost" onClick={onClose}>
              {t("cancel")}
            </Button>
            <Button
              type="submit"
              colorScheme="red"
              borderRadius="full"
              isLoading={reportMutation.isPending}
            >
              {t("submitReport")}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};

export default Modal_ReportThread;

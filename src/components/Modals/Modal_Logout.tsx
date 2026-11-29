import React from "react";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import {
  Button,
  Flex,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Text,
} from "@chakra-ui/react";

interface IModalLogoutProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const Modal_Logout: React.FC<IModalLogoutProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const { t } = useLanguage();
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent bg="var(--circle-card)" borderRadius="12px" border="1px solid var(--circle-border)">
        <ModalHeader color="var(--circle-text)">{t("confirmLogoutTitle")}</ModalHeader>
        <ModalCloseButton color="var(--circle-text)" />
        <ModalBody pb={6}>
          <Text color="var(--circle-text-muted)" mb={5}>
            {t("confirmLogoutDesc")}
          </Text>
          <Flex gap={3}>
            <Button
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
              bg="#e11616"
              color="white"
              width="50%"
              borderRadius="30px"
              _hover={{ bg: "#c51111" }}
              onClick={onConfirm}
            >
              {t("logout")}
            </Button>
          </Flex>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default Modal_Logout;

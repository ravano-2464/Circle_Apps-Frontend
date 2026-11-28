import React from "react";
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
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent bg="#262626" borderRadius="12px" border="1px solid #424242">
        <ModalHeader color="white">Confirm Logout</ModalHeader>
        <ModalCloseButton color="white" />
        <ModalBody pb={6}>
          <Text color="gray.300" mb={5}>
            Are you sure you want to log out of your account?
          </Text>
          <Flex gap={3}>
            <Button
              variant="outline"
              borderColor="gray.500"
              color="white"
              width="50%"
              borderRadius="30px"
              _hover={{ bg: "#3a3a3a" }}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              bg="#e11616"
              color="white"
              width="50%"
              borderRadius="30px"
              _hover={{ bg: "#c51111" }}
              onClick={onConfirm}
            >
              Logout
            </Button>
          </Flex>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default Modal_Logout;

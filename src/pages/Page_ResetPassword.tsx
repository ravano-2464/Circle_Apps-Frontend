import { useState } from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  Image,
  Link as ChakraLink,
  Text,
} from "@chakra-ui/react";
import {
  Link as ReactRouterLink,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import HashLoader from "react-spinners/HashLoader";
import Component_PasswordInput from "@/components/Component_PasswordInput";
import { resetPasswordApi } from "@/libs/api/call/user";
import { getApiErrorMessage } from "@/libs/api";

const Page_ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!token) {
      setErrorMessage("Reset token is missing or invalid.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await resetPasswordApi({ token, newPassword });
      setSuccessMessage(
        response.data?.message || "Password reset successfully"
      );
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, "Failed to reset password"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box bg="var(--circle-bg)">
      <Flex
        minHeight="100vh"
        flexDir="column"
        width={{ base: "80%", md: "50%", lg: "30%" }}
        justifyContent="center"
        margin="auto"
      >
        <Heading color="#00a013" display={"flex"} gap={1} alignItems={"center"}>
          <Image
            boxSize="28px"
            src="../../src/assets/images/circle.png"
            alt="Circle Logo"
          />
          circle
        </Heading>
        <Text color="var(--circle-text)" fontSize={"20px"} marginBottom={3}>
          Reset password
        </Text>
        <form onSubmit={handleResetPassword}>
          <Component_PasswordInput
            required
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Component_PasswordInput
            required
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <Button
            type="submit"
            isDisabled={loading}
            borderRadius="20px"
            bg={"#00a013"}
            color="white"
            width="100%"
            _hover={{ bg: "green" }}
          >
            {loading ? (
              <HashLoader color={"#fff"} loading={loading} size={24} />
            ) : (
              "Create New Password"
            )}
          </Button>
        </form>
        {errorMessage ? (
          <Text textAlign={"center"} mt={2} fontSize={"14px"} color={"red.400"}>
            {errorMessage}
          </Text>
        ) : null}
        {successMessage ? (
          <Text textAlign={"center"} mt={2} fontSize={"14px"} color={"#00a013"}>
            {successMessage}
          </Text>
        ) : null}
        <Flex
          gap={2}
          marginTop={2}
          fontSize={{ base: "14px", md: "16px" }}
          marginX={{ base: "auto", md: "0" }}
        >
          <Text color="var(--circle-text)">Back to </Text>
          <ChakraLink
            as={ReactRouterLink}
            to="/login"
            color={"#00a013"}
            fontWeight={"semibold"}
          >
            Login
          </ChakraLink>
        </Flex>
      </Flex>
    </Box>
  );
};

export default Page_ResetPassword;

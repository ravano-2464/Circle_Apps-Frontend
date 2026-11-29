import { useState } from "react";
import {
  Box,
  Button,
  Flex,
  Heading,
  Image,
  Input,
  Link as ChakraLink,
  Text,
} from "@chakra-ui/react";
import { Link as ReactRouterLink } from "react-router-dom";
import HashLoader from "react-spinners/HashLoader";
import { forgotPasswordApi } from "@/libs/api/call/user";
import { getApiErrorMessage } from "@/libs/api";

const Page_ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const response = await forgotPasswordApi(email);
      setSuccessMessage(
        response.data?.message || "Reset password instructions sent to email"
      );
      setEmail("");
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(error, "Failed to send reset password instructions")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box bg={"var(--circle-bg)"}>
      <Flex
        minHeight={"100vh"}
        flexDir={"column"}
        width={{ base: "80%", md: "50%", lg: "30%" }}
        justifyContent={"center"}
        margin={"auto"}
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
          Forgot password
        </Text>
        <form onSubmit={handleForgotPassword}>
          <Input
            type={"email"}
            required
            color={"var(--circle-text)"}
            borderColor={"gray"}
            marginBottom={2}
            placeholder={"Email"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button
            type={"submit"}
            isDisabled={loading}
            borderRadius={"20px"}
            bg={"#00a013"}
            color={"white"}
            width={"100%"}
            _hover={{ bg: "green" }}
          >
            {loading ? (
              <HashLoader color={"#fff"} loading={loading} size={24} />
            ) : (
              "Send Instruction"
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
          <Text color="var(--circle-text)">Already have account? </Text>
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

export default Page_ForgotPassword;

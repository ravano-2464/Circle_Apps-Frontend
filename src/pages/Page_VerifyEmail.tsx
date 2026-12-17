import React, { useEffect, useState } from "react";
import { Box, Button, Flex, Heading, Spinner, Text } from "@chakra-ui/react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import { verifyEmailApi } from "@/libs/api/call/accountSecurity";

const Page_VerifyEmail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState<string>(
    token ? "" : "Missing verification token."
  );

  useEffect(() => {
    if (!token) return;
    verifyEmailApi(token)
      .then(() => {
        setStatus("success");
        setMessage("Your email address has been verified.");
      })
      .catch((err: unknown) => {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || "Invalid or expired verification link.";
        setStatus("error");
        setMessage(msg);
      });
  }, [token]);

  return (
    <Flex minH="100vh" align="center" justify="center" p={4} bg="var(--circle-bg)">
      <Box
        maxW="440px"
        w="full"
        p={8}
        borderRadius="16px"
        border="1px solid var(--circle-border)"
        bg="var(--circle-card)"
        textAlign="center"
      >
        <Heading size="lg" color="#04a51e" mb={3}>
          Email Verification
        </Heading>
        {status === "loading" && <Spinner color="#04a51e" my={6} />}
        {status !== "loading" && (
          <>
            <Text color={status === "success" ? "green.300" : "red.300"} mb={6}>
              {message}
            </Text>
            <Button
              as={RouterLink}
              to={localStorage.getItem("token") ? "/" : "/login"}
              bg="#04a51e"
              color="white"
              borderRadius="full"
              _hover={{ bg: "#028311" }}
            >
              Continue
            </Button>
          </>
        )}
      </Box>
    </Flex>
  );
};

export default Page_VerifyEmail;

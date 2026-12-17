import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Text,
} from "@chakra-ui/react";
import { Link as ReactRouterLink, useNavigate } from "react-router-dom";
import { Link as ChakraLink } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Component_CircleSvgMotion from "@/components/Component_CircleSvgMotion";
import { getProfileAsync, loginAsync } from "@/store/async/auth";
import { verify2FALoginApi } from "@/libs/api/call/accountSecurity";
import { RootState, useAppDispatch, useAppSelector } from "@/store";
import HashLoader from "react-spinners/HashLoader";
import Component_PasswordInput from "@/components/Component_PasswordInput";
import { toast } from "react-toastify";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { translateBackendMessage } from "@/libs/i18n/translateToast";

const Page_Login: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { t, lang } = useLanguage();

  const { errorMessage, loading } = useAppSelector(
    (state: RootState) => state.auth
  );

  const formWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!formWrapRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        formWrapRef.current,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" }
      );
    }, formWrapRef);
    return () => ctx.revert();
  }, []);

  const [formInput, setFormInput] = useState<{
    username: string;
    password: string;
  }>({
    username: "",
    password: "",
  });
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [verifying2FA, setVerifying2FA] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = (await dispatch(loginAsync(formInput)).unwrap()) as
        | { requiresTwoFactor?: boolean; challengeToken?: string }
        | string
        | undefined;
      if (typeof res === "object" && res?.requiresTwoFactor && res.challengeToken) {
        setChallengeToken(res.challengeToken);
        return;
      }
      await dispatch(getProfileAsync());
      toast.success(t("toastLoginSuccess"));
      navigate("/");
    } catch (error) {
      const raw = typeof error === "string" ? error : undefined;
      toast.error(translateBackendMessage(raw, lang, t("toastLoginFailed")));
      console.log(error);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeToken) return;
    setVerifying2FA(true);
    try {
      const res = await verify2FALoginApi(challengeToken, twoFactorCode);
      localStorage.setItem("token", res.data.data);
      await dispatch(getProfileAsync());
      toast.success(t("toastLoginSuccess"));
      navigate("/");
    } catch {
      toast.error("Invalid 2FA verification code");
    } finally {
      setVerifying2FA(false);
    }
  };

  return (
    <Box bg={"var(--circle-bg)"}>
      <Flex
        ref={formWrapRef}
        minHeight={"100vh"}
        flexDir={"column"}
        width={{ base: "80%", md: "50%", lg: "30%" }}
        justifyContent={"center"}
        margin={"auto"}
      >
        <Heading color="#00a013" display={"flex"} gap={1} alignItems={"center"}>
          <Component_CircleSvgMotion size={34} />
          circle
        </Heading>
        <Text color={"var(--circle-text)"} fontSize={"20px"} marginBottom={3}>
          Login to Circle
        </Text>
        {challengeToken ? (
          <form onSubmit={handleVerify2FA}>
            <Text color="gray.300" fontSize="sm" mb={2}>
              Enter the 6-digit code from your authenticator app or a recovery code:
            </Text>
            <Input
              type="text"
              required
              color="var(--circle-text)"
              borderColor="gray"
              mb={3}
              placeholder="123456 or XXXX-XXXX"
              value={twoFactorCode}
              onChange={(e) => setTwoFactorCode(e.target.value)}
            />
            <Button
              type="submit"
              w="full"
              bg="#04a51e"
              color="white"
              borderRadius="full"
              isLoading={verifying2FA}
              mb={2}
            >
              Verify 2FA
            </Button>
            <Button
              variant="ghost"
              size="sm"
              w="full"
              onClick={() => {
                setChallengeToken(null);
                setTwoFactorCode("");
              }}
            >
              Back to Login
            </Button>
          </form>
        ) : (
        <form onSubmit={handleLogin}>
          <Input
            type={"text"}
            required
            color={"var(--circle-text)"}
            borderColor={"gray"}
            marginBottom={2}
            placeholder={"Email / Username"}
            name={"email"}
            autoComplete={"off"}
            value={formInput.username}
            onChange={(e) =>
              setFormInput({ ...formInput, username: e.target.value })
            }
          />
          <Component_PasswordInput
            required
            placeholder={"Password"}
            name={"password"}
            autoComplete={"off"}
            value={formInput.password}
            onChange={(e) =>
              setFormInput({ ...formInput, password: e.target.value })
            }
          />
          <Box
            textAlign={"end"}
            marginBottom={2}
            fontSize={{ base: "14px", md: "16px" }}
          >
            <ChakraLink
              as={ReactRouterLink}
              to={"/forgot-password"}
              color={"var(--circle-text)"}
            >
              Forgot password?
            </ChakraLink>
          </Box>
          <Button
            borderRadius={"20px"}
            bg={"#00a013"}
            color={"white"}
            width={"100%"}
            _hover={{ bg: "green" }}
            type={"submit"}
          >
            {loading ? (
              <HashLoader color={"#fff"} loading={loading} size={24} />
            ) : (
              "Login"
            )}
          </Button>
        </form>
        )}
        {!errorMessage ? null : (
          <Text textAlign={"center"} mt={1} fontSize={"14px"} color={"red"}>
            {errorMessage}
          </Text>
        )}
        <Flex
          gap={2}
          marginTop={2}
          fontSize={{ base: "14px", md: "16px" }}
          marginX={{ base: "auto", md: "0" }}
        >
          <Text color="var(--circle-text)">Don't have an account yet? </Text>
          <ChakraLink
            as={ReactRouterLink}
            to={"/register"}
            color={"#00a013"}
            fontWeight={"semibold"}
          >
            Create account
          </ChakraLink>
        </Flex>
      </Flex>
    </Box>
  );
};

export default Page_Login;

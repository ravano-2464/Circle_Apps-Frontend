import React from "react";
import { Box, Button, Flex, Heading, Text, VStack } from "@chakra-ui/react";
import { FiAlertTriangle, FiHome, FiRefreshCw } from "react-icons/fi";
import { LanguageContext } from "@/libs/i18n/LanguageContext";
import { TranslationKey, translations } from "@/libs/i18n/translations";

interface IErrorBoundaryProps {
  children: React.ReactNode;
  resetKey?: string;
}

interface IErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class Component_ErrorBoundary extends React.Component<
  IErrorBoundaryProps,
  IErrorBoundaryState
> {
  static contextType = LanguageContext;
  declare context: React.ContextType<typeof LanguageContext>;

  constructor(props: IErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: "",
    };
  }

  static getDerivedStateFromError(error: Error): IErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || "Unexpected application error",
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error("Uncaught UI error:", error, errorInfo);
  }

  componentDidUpdate(prevProps: IErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: "" });
    }
  }

  handleReload = (): void => {
    window.location.reload();
  };

  handleGoHome = (): void => {
    this.setState({ hasError: false, errorMessage: "" });
    window.location.assign("/");
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      const t = this.context?.t ?? ((k: TranslationKey) => translations.en[k]);
      return (
        <Flex
          minH="100vh"
          align="center"
          justify="center"
          px={4}
          bg="var(--circle-bg, #1d1d1d)"
          color="var(--circle-text, #ffffff)"
        >
          <Box
            maxW="460px"
            w="100%"
            p={8}
            borderRadius="16px"
            bg="var(--circle-card, #262626)"
            border="1px solid"
            borderColor="var(--circle-border, #3f3f3f)"
            textAlign="center"
            boxShadow="lg"
          >
            <VStack spacing={4}>
              <Flex
                w="56px"
                h="56px"
                borderRadius="full"
                align="center"
                justify="center"
                bg="rgba(239, 68, 68, 0.14)"
                color="#ef4444"
              >
                <FiAlertTriangle size={28} />
              </Flex>

              <Heading size="md">{t("errorBoundaryTitle")}</Heading>

              <Text fontSize="sm" color="var(--circle-text-muted, #9ca3af)">
                {t("errorBoundaryDesc")}
              </Text>

              {this.state.errorMessage && (
                <Box
                  w="100%"
                  p={3}
                  borderRadius="10px"
                  bg="var(--circle-input, #1b1b1b)"
                  border="1px solid"
                  borderColor="var(--circle-border, #3f3f3f)"
                  textAlign="left"
                >
                  <Text
                    fontSize="xs"
                    fontFamily="monospace"
                    color="#f87171"
                    noOfLines={3}
                  >
                    {this.state.errorMessage}
                  </Text>
                </Box>
              )}

              <Flex gap={3} pt={2} w="100%" justify="center" flexWrap="wrap">
                <Button
                  leftIcon={<FiRefreshCw />}
                  bg="#04a51e"
                  color="white"
                  _hover={{ bg: "#058a19" }}
                  borderRadius="full"
                  px={6}
                  onClick={this.handleReload}
                >
                  {t("reloadPage")}
                </Button>
                <Button
                  leftIcon={<FiHome />}
                  variant="outline"
                  borderColor="var(--circle-border, #3f3f3f)"
                  color="var(--circle-text, #ffffff)"
                  _hover={{ bg: "var(--circle-input, #333)" }}
                  borderRadius="full"
                  px={6}
                  onClick={this.handleGoHome}
                >
                  {t("goHome")}
                </Button>
              </Flex>
            </VStack>
          </Box>
        </Flex>
      );
    }

    return this.props.children;
  }
}

export default Component_ErrorBoundary;

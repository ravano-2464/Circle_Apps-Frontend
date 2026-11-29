import React from "react";
import { Box, Flex, Text, useColorMode } from "@chakra-ui/react";
import { FaMoon, FaSun } from "react-icons/fa";
import { useLanguage } from "@/libs/i18n/LanguageContext";

interface IColorModeButtonProps {
  compact?: boolean;
}

const Component_ColorModeButton: React.FC<IColorModeButtonProps> = ({
  compact = false,
}) => {
  const { colorMode, toggleColorMode } = useColorMode();
  const { t } = useLanguage();
  const isDark = colorMode === "dark";

  if (compact) {
    return (
      <Box
        as="button"
        type="button"
        onClick={toggleColorMode}
        display="flex"
        alignItems="center"
        justifyContent="center"
        fontSize="22px"
        color={isDark ? "#facc15" : "#334155"}
        _hover={{ opacity: 0.8 }}
        cursor="pointer"
        aria-label="Toggle color mode"
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        {isDark ? <FaSun /> : <FaMoon />}
      </Box>
    );
  }

  return (
    <Flex
      as="button"
      type="button"
      onClick={toggleColorMode}
      alignItems="center"
      fontWeight="semibold"
      fontSize="16px"
      color={isDark ? "#facc15" : "#334155"}
      _hover={{ opacity: 0.85 }}
      cursor="pointer"
      ml="12px"
      mb={3}
      aria-label="Toggle color mode"
    >
      {isDark ? <FaSun /> : <FaMoon />}
      <Text marginLeft="8px">
        {isDark ? t("lightMode") : t("darkMode")}
      </Text>
    </Flex>
  );
};

export default Component_ColorModeButton;

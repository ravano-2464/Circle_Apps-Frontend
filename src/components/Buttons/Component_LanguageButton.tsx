import React from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { IoLanguage } from "react-icons/io5";
import { useLanguage } from "@/libs/i18n/LanguageContext";

interface ILanguageButtonProps {
  compact?: boolean;
}

const Component_LanguageButton: React.FC<ILanguageButtonProps> = ({
  compact = false,
}) => {
  const { lang, toggleLang, t } = useLanguage();

  if (compact) {
    return (
      <Box
        as="button"
        type="button"
        onClick={toggleLang}
        display="flex"
        alignItems="center"
        justifyContent="center"
        fontSize="22px"
        color="var(--circle-text)"
        _hover={{ opacity: 0.8 }}
        cursor="pointer"
        aria-label="Toggle language"
        title={lang === "en" ? "Ubah ke Bahasa Indonesia" : "Switch to English"}
      >
        <IoLanguage />
      </Box>
    );
  }

  return (
    <Flex
      as="button"
      type="button"
      onClick={toggleLang}
      alignItems="center"
      fontWeight="semibold"
      fontSize="16px"
      color="var(--circle-text)"
      _hover={{ opacity: 0.85 }}
      cursor="pointer"
      ml="12px"
      mb={3}
      aria-label="Toggle language"
    >
      <IoLanguage />
      <Text marginLeft="8px">{t("languageLabel")}</Text>
    </Flex>
  );
};

export default Component_LanguageButton;

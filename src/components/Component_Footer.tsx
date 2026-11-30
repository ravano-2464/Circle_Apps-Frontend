import { Box, Card, CardBody, Image, Text } from "@chakra-ui/react";
import {
  AiFillFacebook,
  AiFillGithub,
  AiFillInstagram,
  AiFillLinkedin,
  AiFillTwitterSquare,
} from "react-icons/ai";
import Logo from "@/assets/images/main-logo.png";
import { Link } from "react-router-dom";
import { useLanguage } from "@/libs/i18n/LanguageContext";

export default function Component_Footer() {
  const { t } = useLanguage();
  return (
    <Box display="flex" width="100%" height="fit-content">
      <Card
        width="100%"
        bg="var(--circle-card)"
        color="var(--circle-text)"
        padding="8px"
        borderRadius="12px"
      >
        <CardBody padding="0 8px" display="flex" alignItems="center" gap={1}>
          <Text fontWeight="semibold">
            {t("developedBy")}{" "}
            <Link
              to="https://personal-web-day9.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#00a013" }}
            >
              Ravano Akbar Widodo
            </Link>{" "}
            •{" "}
          </Text>
          <Link
            to="https://github.com/ravano-2464"
            target="_blank"
            rel="noopener noreferrer"
          >
            <AiFillGithub />
          </Link>
          <Link
            to="https://www.linkedin.com/in/ravano-akbar-widodo/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <AiFillLinkedin />
          </Link>
          <Link
            to="https://www.facebook.com/ravano.widodo.54/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <AiFillFacebook />
          </Link>
          <Link
            to="https://www.instagram.com/ravanoakbarwidodo/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <AiFillInstagram />
          </Link>
          <Link
            to="https://x.com/5044Ravano"
            target="_blank"
            rel="noopener noreferrer"
          >
            <AiFillTwitterSquare />
          </Link>
        </CardBody>
        <Text
          fontSize="12px"
          display="flex"
          alignItems="center"
          padding="0 8px"
        >
          {t("poweredBy")} <Image src={Logo} margin="4px" width={"auto"} height={3} />{" "}
          DumbWays - #1 Coding Bootcamp Indonesia
        </Text>
      </Card>
    </Box>
  );
}

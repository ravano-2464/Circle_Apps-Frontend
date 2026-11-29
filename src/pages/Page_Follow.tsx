import {
  Box,
  Flex,
  Heading,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  useBreakpointValue,
} from "@chakra-ui/react";
import nav from "../../src/css/home.module.css";
import Component_Following from "@/components/Component_Following";
import Component_Follower from "@/components/Component_Follower";
import { useLanguage } from "@/libs/i18n/LanguageContext";

const Page_Follow = () => {
  const { t } = useLanguage();
  const isLargeScreen = useBreakpointValue({
    base: false,
    md: true,
    lg: true,
  });

  return (
    <Box minHeight={"100vh"} bg={"brand.900"}>
      <div className={nav.navv}>
        <Box
          padding={isLargeScreen ? "24px 0 0" : "16px 0 0"}
          pos="relative"
          position={"static"}
          bg={"var(--circle-bg)"}
          zIndex={"9999"}
        >
          <Heading
            color="var(--circle-text)"
            fontSize={isLargeScreen ? "22px" : "18px"}
            px={4}
            marginTop="8px"
            marginBottom="12px"
            fontWeight="semibold"
            textAlign={isLargeScreen ? "left" : "center"}
          >
            {t("followsTitle")}
          </Heading>
          <Flex padding="0">
            <Tabs width={"100%"} color={"var(--circle-text)"} variant="unstyled">
              <TabList mb={0} borderBottom="1px solid var(--circle-border)">
                <Tab
                  width={"100%"}
                  fontWeight={"bold"}
                  border={"3px solid transparent"}
                  _selected={{ color: "var(--circle-text)",
                    borderBottom: "3px solid green",
                  }}
                >
                  {t("followers")}
                </Tab>
                <Tab
                  width={"100%"}
                  fontWeight={"bold"}
                  border={"3px solid transparent"}
                  _selected={{ color: "var(--circle-text)",
                    borderBottom: "3px solid green",
                  }}
                >
                  {t("followings")}
                </Tab>
              </TabList>

              <TabPanels padding={0}>
                <TabPanel color={"var(--circle-text)"} px={4} py={3}>
                  <Component_Follower />
                </TabPanel>
                <TabPanel color={"var(--circle-text)"} px={4} py={3}>
                  <Component_Following />
                </TabPanel>
              </TabPanels>
            </Tabs>
          </Flex>
        </Box>
      </div>
    </Box>
  );
};

export default Page_Follow;

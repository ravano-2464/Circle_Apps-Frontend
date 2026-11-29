import React from "react";
import {
  Box,
  Flex,
  Heading,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import Component_ThreadCard from "@/components/Component_ThreadCard";
import Component_ThreadSkeleton from "@/components/Skeletons/Component_ThreadSkeleton";
import { getMyBookmarks } from "@/libs/api/call/bookmark";
import { IThread } from "@/type/app";
import nav from "../../src/css/home.module.css";
import { useLanguage } from "@/libs/i18n/LanguageContext";

const Page_Bookmarks = (): React.JSX.Element => {
  const padding = useBreakpointValue({ base: "12px", md: "14px", lg: "16px" });
  const { t } = useLanguage();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: async () => {
      const response = await getMyBookmarks();
      return response.data;
    },
  });

  const bookmarks: IThread[] = data?.data ?? [];

  return (
    <Box minHeight="100vh" bg="brand.900">
      <div className={nav.navv}>
        <Box
          borderBottom="1px solid var(--circle-border)"
          borderLeft={{ base: "1px solid var(--circle-border)", md: "none" }}
          bg="var(--circle-bg)"
          style={{ padding }}
        >
          <Heading
            color="var(--circle-text)"
            fontSize={{ base: "20px", lg: "24px" }}
            fontWeight="semibold"
          >
            {t("bookmarksTitle")}
          </Heading>
        </Box>
      </div>

      {isLoading ? (
        <Component_ThreadSkeleton count={4} />
      ) : bookmarks.length === 0 ? (
        <Flex justifyContent="center" alignItems="center" py={16} px={4}>
          <Text color="gray.500" fontSize="sm">
            {t("noBookmarks")}
          </Text>
        </Flex>
      ) : (
        bookmarks.map((thread) => (
          <Component_ThreadCard
            key={thread.id}
            thread={thread}
            isProfile={false}
            userId={thread.userId as number}
            isReply={false}
            callback={refetch}
          />
        ))
      )}
    </Box>
  );
};

export default Page_Bookmarks;

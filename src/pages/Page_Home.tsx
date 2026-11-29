import React, { useEffect, useRef, useState } from "react";
import nav from "../../src/css/home.module.css";
import {
  Box,
  Button,
  Flex,
  Heading,
  Spinner,
  Tab,
  TabList,
  Tabs,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useInfiniteQuery } from "@tanstack/react-query";
import Component_ThreadCard from "@/components/Component_ThreadCard";
import Component_ThreadSkeleton from "@/components/Skeletons/Component_ThreadSkeleton";
import Component_ThreadPost from "@/components/Component_ThreadPost";
import { getFollowingThreads, getThreads } from "@/libs/api/call/thread";
import { IThread } from "@/type/app";
import { useLanguage } from "@/libs/i18n/LanguageContext";

interface IPaginatedThreadsResponse {
  status: boolean;
  message: string;
  data: IThread[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
  };
}

type FeedTab = "for-you" | "following";

const Page_Home = (): React.JSX.Element => {
  const isLargeScreen = useBreakpointValue({ base: false, lg: true });
  const { t } = useLanguage();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<FeedTab>("for-you");

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery<IPaginatedThreadsResponse>({
    queryKey: ["threads", activeTab],
    queryFn: async ({ pageParam }) => {
      const page = pageParam as number;
      const response =
        activeTab === "following"
          ? await getFollowingThreads(page, 10)
          : await getThreads(page, 10);
      return response.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination?.hasNextPage
        ? lastPage.pagination.page + 1
        : undefined,
  });

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const threads = data?.pages.flatMap((page) => page.data) ?? [];
  const padding = useBreakpointValue({ base: "12px", md: "14px", lg: "16px" });

  return (
    <Box minHeight="100vh" bg={"brand.900"}>
      <div className={nav.navv}>
        <Box
          borderBottom={"1px solid var(--circle-border)"}
          borderLeft={{ base: "1px solid var(--circle-border)", md: "none" }}
          pos="relative"
          position={"static"}
          bg={"var(--circle-bg)"}
        >
          <Heading
            display={isLargeScreen ? "block" : "none"}
            color="var(--circle-text)"
            fontSize="24px"
            px={4}
            pt={4}
            pb={3}
            fontWeight="semibold"
          >
            {t("home")}
          </Heading>
          <Tabs
            index={activeTab === "for-you" ? 0 : 1}
            onChange={(index) =>
              setActiveTab(index === 0 ? "for-you" : "following")
            }
            variant="unstyled"
            width="100%"
            color="var(--circle-text)"
          >
            <TabList borderBottom="1px solid var(--circle-border)" mb={0}>
              <Tab
                width="50%"
                fontWeight="bold"
                fontSize="14px"
                py={3}
                color="gray.400"
                borderBottom="3px solid transparent"
                _selected={{ color: "var(--circle-text)",
                  borderBottom: "3px solid #04a51e",
                }}
              >
                {t("forYou")}
              </Tab>
              <Tab
                width="50%"
                fontWeight="bold"
                fontSize="14px"
                py={3}
                color="gray.400"
                borderBottom="3px solid transparent"
                _selected={{ color: "var(--circle-text)",
                  borderBottom: "3px solid #04a51e",
                }}
              >
                {t("following")}
              </Tab>
            </TabList>
          </Tabs>
          <Box style={{ padding }}>
            <Component_ThreadPost isComment={false} />
          </Box>
        </Box>
      </div>
      {isLoading ? (
        <Component_ThreadSkeleton count={4} />
      ) : threads.length === 0 ? (
        <Flex justifyContent="center" alignItems="center" py={14} px={4}>
          <Text color="gray.500" fontSize="sm" textAlign="center">
            {activeTab === "following"
              ? t("noThreadsFollowing")
              : t("noThreads")}
          </Text>
        </Flex>
      ) : (
        threads.map((thread) => (
          <Component_ThreadCard
            key={thread.id}
            thread={thread}
            isProfile={false}
            userId={thread.userId as number}
            isReply={false}
          />
        ))
      )}
      <Box ref={loadMoreRef} py={4}>
        {isFetchingNextPage && (
          <Flex justifyContent="center" py={2}>
            <Spinner color="#04a51e" size="md" />
          </Flex>
        )}
        {hasNextPage && !isFetchingNextPage && (
          <Flex justifyContent="center">
            <Button
              size="sm"
              variant="outline"
              color="#04a51e"
              borderColor="#04a51e"
              _hover={{ bg: "#04a51e", color: "white" }}
              onClick={() => fetchNextPage()}
            >
              {t("loadMore")}
            </Button>
          </Flex>
        )}
        {!isLoading && !hasNextPage && threads.length > 0 && (
          <Text textAlign="center" color="gray.500" fontSize="xs">
            {t("noMoreThreads")}
          </Text>
        )}
      </Box>
    </Box>
  );
};

export default Page_Home;

import React from "react";
import { Box, Flex, Heading, SkeletonText, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { getTrendingHashtags } from "@/libs/api/call/thread";
import { useLanguage } from "@/libs/i18n/LanguageContext";

interface ITrendingTag {
  tag: string;
  count: number;
}

const Component_Trending: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const { data, isLoading } = useQuery({
    queryKey: ["trending-hashtags"],
    queryFn: async () => {
      const response = await getTrendingHashtags(5);
      return response.data;
    },
    refetchInterval: 30000,
  });

  const trending: ITrendingTag[] = data?.data ?? [];

  return (
    <Box bg="var(--circle-card)" borderRadius="10px" p={4}>
      <Heading fontSize="16px" color="var(--circle-text)" mb={3} fontWeight="bold">
        {t("trendingTopics")}
      </Heading>
      {isLoading ? (
        <SkeletonText
          noOfLines={4}
          spacing={3}
          skeletonHeight="14px"
          startColor="var(--circle-bg)"
          endColor="var(--circle-input)"
        />
      ) : trending.length === 0 ? (
        <Text fontSize="xs" color="gray.400">
          {t("noTrending")}
        </Text>
      ) : (
        <Flex flexDir="column" gap={2.5}>
          {trending.map((item, idx) => {
            const cleanTag = item.tag.replace(/^#/, "");
            return (
              <Flex
                key={item.tag}
                justifyContent="space-between"
                alignItems="center"
                cursor="pointer"
                p={1.5}
                borderRadius="6px"
                _hover={{ bg: "#323232" }}
                onClick={() =>
                  navigate(`/hashtag/${encodeURIComponent(cleanTag)}`)
                }
              >
                <Box>
                  <Text fontSize="11px" color="gray.400">
                    #{idx + 1} Trending
                  </Text>
                  <Text fontSize="14px" fontWeight="bold" color="#04a51e">
                    {item.tag}
                  </Text>
                </Box>
                <Text fontSize="12px" color="gray.400">
                  {item.count} {item.count === 1 ? "thread" : "threads"}
                </Text>
              </Flex>
            );
          })}
        </Flex>
      )}
    </Box>
  );
};

export default Component_Trending;

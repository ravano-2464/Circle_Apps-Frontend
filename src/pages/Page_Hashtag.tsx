import React from "react";
import {
  Box,
  Flex,
  Heading,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@/assets/iconsSvg/ArrowBackIcon";
import Component_ThreadCard from "@/components/Component_ThreadCard";
import Component_ThreadSkeleton from "@/components/Skeletons/Component_ThreadSkeleton";
import { getThreadsByHashtag } from "@/libs/api/call/thread";
import { IThread } from "@/type/app";
import nav from "../../src/css/home.module.css";

const Page_Hashtag: React.FC = () => {
  const { tag } = useParams();
  const navigate = useNavigate();
  const padding = useBreakpointValue({ base: "12px", md: "14px", lg: "16px" });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["hashtag-threads", tag],
    queryFn: async () => {
      const response = await getThreadsByHashtag(tag || "");
      return response.data;
    },
    enabled: Boolean(tag),
  });

  const threads: IThread[] = data?.data ?? [];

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
            display="flex"
            alignItems="center"
            gap={2}
          >
            <Box
              onClick={() => navigate(-1)}
              cursor="pointer"
              display="flex"
              alignItems="center"
            >
              <ArrowBackIcon />
            </Box>
            <Text as="span" color="#04a51e">
              #{tag}
            </Text>
          </Heading>
        </Box>
      </div>

      {isLoading ? (
        <Component_ThreadSkeleton count={4} />
      ) : threads.length === 0 ? (
        <Flex justifyContent="center" alignItems="center" py={16} px={4}>
          <Text color="gray.500" fontSize="sm">
            No threads found with #{tag}.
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
            callback={refetch}
          />
        ))
      )}
    </Box>
  );
};

export default Page_Hashtag;

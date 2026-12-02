import React, { useEffect, useRef, useState } from "react";
import nav from "../../src/css/home.module.css";
import {
  Avatar,
  Box,
  Button,
  Flex,
  Heading,
  Image,
  Spinner,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useInfiniteQuery } from "@tanstack/react-query";
import ArrowBackIcon from "@/assets/iconsSvg/ArrowBackIcon";
import { useNavigate, useParams } from "react-router-dom";
import { IThread } from "@/type/app";
import { getReplies, getThreadById } from "@/libs/api/call/thread";
import Component_ThreadPost from "@/components/Component_ThreadPost";
import Component_ThreadCard from "@/components/Component_ThreadCard";
import Component_ThreadSkeleton from "@/components/Skeletons/Component_ThreadSkeleton";
import Component_LikeButton from "@/components/Buttons/Component_LikeButton";
import Component_BookmarkButton from "@/components/Buttons/Component_BookmarkButton";
import Component_RichThreadText from "@/components/Component_RichThreadText";
import { isVideoUrl } from "@/libs/media";
import { format } from "date-fns";
import { TfiCommentAlt } from "react-icons/tfi";

const Page_ThreadDetail = (): React.JSX.Element => {
  const navigate = useNavigate();
  const { threadId } = useParams();

  const [threadDetail, setThreadDetail] = useState<IThread>({
    userId: 0,
    content: "",
    image: [],
    id: 0,
  });
  const loadMoreRepliesRef = useRef<HTMLDivElement | null>(null);

  interface IPaginatedRepliesResponse {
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

  const {
    data: repliesData,
    isLoading: isLoadingReplies,
    isFetchingNextPage: isFetchingNextReplies,
    hasNextPage: hasNextReplies,
    fetchNextPage: fetchNextReplies,
    refetch: refetchReplies,
  } = useInfiniteQuery<IPaginatedRepliesResponse>({
    queryKey: ["replies", threadId],
    queryFn: async ({ pageParam }) => {
      const response = await getReplies(
        Number(threadId),
        pageParam as number,
        10
      );
      return response.data;
    },
    initialPageParam: 1,
    enabled: Boolean(threadId),
    getNextPageParam: (lastPage) =>
      lastPage.pagination?.hasNextPage
        ? lastPage.pagination.page + 1
        : undefined,
  });

  const replies: IThread[] =
    repliesData?.pages.flatMap((page) => page.data) ?? [];

  const fetchThreadDetail = React.useCallback(async () => {
    try {
      const response = await getThreadById(Number(threadId));
      setThreadDetail(response.data.data);
      await refetchReplies();
    } catch (error) {
      console.log(error);
    }
  }, [threadId, refetchReplies]);

  useEffect(() => {
    fetchThreadDetail();
  }, [fetchThreadDetail]);

  useEffect(() => {
    const target = loadMoreRepliesRef.current;
    if (!target || !hasNextReplies) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0]?.isIntersecting &&
          hasNextReplies &&
          !isFetchingNextReplies
        ) {
          fetchNextReplies();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasNextReplies, isFetchingNextReplies, fetchNextReplies]);

  const height = useBreakpointValue({ base: "36px", md: "40px", lg: "42px" });
  const width = useBreakpointValue({ base: "36px", md: "40px", lg: "42px" });
  const padding = useBreakpointValue({ base: "12px", md: "14px", lg: "16px" });
  const marginRight = useBreakpointValue({
    base: "12px",
    md: "16px",
    lg: "20px",
  });

  return (
    <Box minHeight={"100vh"} bg={"brand.900"}>
      <div className={nav.navv}>
        <Box
          padding={{ base: "12px", lg: "16px 16px 4px" }}
          borderLeft={{ base: "1px solid var(--circle-border)", md: "none" }}
          borderBottom={{ base: "1px solid var(--circle-border)", md: "none" }}
          pos="relative"
          position={"static"}
          bg={"var(--circle-bg)"}
          zIndex={"9999"}
        >
          <Heading
            color="var(--circle-text)"
            fontSize={{ base: "18px", md: "22px" }}
            marginTop={{ base: "none", lg: "8px" }}
            fontWeight="semibold"
            display="flex"
            alignItems="center"
            gap={2}
          >
            <Box
              onClick={() => navigate(-1)}
              cursor={"pointer"}
              display={"flex"}
              alignItems={"center"}
              gap={2}
              _hover={{ textDecoration: "none" }}
            >
              <ArrowBackIcon />
              Status
            </Box>
          </Heading>
        </Box>
      </div>
      <>
        <Flex
          flexDir="column"
          borderBottom={"1px solid var(--circle-border)"}
          color="var(--circle-text)"
          padding={padding}
          width="100%"
        >
          <Flex alignItems="center">
            <Avatar
              src={
                threadDetail.author?.profile?.avatar
                  ? threadDetail.author?.profile?.avatar
                  : ""
              }
              // width="42px"
              // height="42px"
              objectFit={"cover"}
              borderRadius={"full"}
              // marginRight={"16px"}
              style={{ height, width, marginRight }}
            />
            <Flex flexDir="column">
              <Text
                fontWeight="semibold"
                fontSize={{ base: "15px", md: "16px", lg: "16px" }}
              >
                {threadDetail.author?.fullname}
              </Text>
              <Text color="grey" fontSize={{ base: "15px", md: "16px" }}>
                @{threadDetail.author?.username}
              </Text>
            </Flex>
          </Flex>
          <Box marginTop={4}>
            <Text fontSize={{ base: "14px", md: "15px" }}>
              <Component_RichThreadText content={threadDetail.content} />
            </Text>
            {threadDetail.image &&
              threadDetail.image.map((image, idx) =>
                isVideoUrl(image.image) ? (
                  <Box
                    key={idx}
                    as="video"
                    src={image.image}
                    controls
                    playsInline
                    preload="metadata"
                    mt={3}
                    maxHeight="380px"
                    width="100%"
                    borderRadius="8px"
                    bg="black"
                  />
                ) : (
                  <Image
                    key={idx}
                    src={image.image}
                    mt={3}
                    height={"300px"}
                    objectFit={"contain"}
                    marginRight={"20px"}
                    borderRadius="8px"
                  />
                )
              )}
            <Text color="gray" fontSize="14px" mt={2} mb={2}>
              {threadDetail.create
                ? format(new Date(threadDetail.create), "dd MMMM yyyy")
                : ""}
              {threadDetail.isEdited ? " • Edited" : ""}
            </Text>
            <Flex gap={6} marginTop={"0"}>
              <Flex gap={6} marginTop={"0"}>
                <Flex gap={2} alignItems="center" cursor={"pointer"}>
                  <Component_LikeButton
                    threadId={threadDetail.id as number}
                    callback={fetchThreadDetail}
                  />
                  <Text color="#858585">{threadDetail._count?.like}</Text>
                </Flex>
                <Flex gap={2} alignItems={"center"}>
                  <TfiCommentAlt style={{ fontSize: "18px", color: "gray" }} />
                  <Text color="#858585">
                    {threadDetail._count?.replies} Reply
                  </Text>
                </Flex>
                {threadDetail.id ? (
                  <Component_BookmarkButton threadId={threadDetail.id as number} />
                ) : null}
              </Flex>
            </Flex>
          </Box>
        </Flex>
        <Box
          display={"flex"}
          alignItems={"center"}
          borderBottom={"1px solid var(--circle-border)"}
          padding={{ base: "12px", lg: "12px 16px" }}
        >
          <Component_ThreadPost
            threadId={Number(threadId)}
            isComment={true}
            callback={fetchThreadDetail}
          />
        </Box>
        {isLoadingReplies ? (
          <Component_ThreadSkeleton count={3} />
        ) : (
          replies.map((reply) => (
            <Component_ThreadCard
              key={reply.id}
              thread={reply}
              isProfile={false}
              userId={reply.id!}
              isReply={true}
              callback={fetchThreadDetail}
            />
          ))
        )}
        <Box ref={loadMoreRepliesRef} py={4}>
          {isFetchingNextReplies && (
            <Flex justifyContent="center" py={2}>
              <Spinner color="#04a51e" size="sm" />
            </Flex>
          )}
          {hasNextReplies && !isFetchingNextReplies && (
            <Flex justifyContent="center">
              <Button
                size="sm"
                variant="outline"
                color="#04a51e"
                borderColor="#04a51e"
                _hover={{ bg: "#04a51e", color: "white" }}
                onClick={() => fetchNextReplies()}
              >
                Load More Replies
              </Button>
            </Flex>
          )}
        </Box>
      </>
    </Box>
  );
};

export default Page_ThreadDetail;

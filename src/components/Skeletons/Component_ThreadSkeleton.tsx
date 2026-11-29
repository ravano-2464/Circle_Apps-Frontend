import React from "react";
import { Box, Flex, Skeleton, SkeletonCircle, SkeletonText } from "@chakra-ui/react";

interface IThreadSkeletonProps {
  count?: number;
}

const Component_ThreadSkeleton: React.FC<IThreadSkeletonProps> = ({
  count = 4,
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <Flex
          key={index}
          p={4}
          gap={4}
          borderBottom="1px solid var(--circle-border)"
          width="100%"
        >
          <SkeletonCircle
            size="10"
            flexShrink={0}
            startColor="var(--circle-card)"
            endColor="var(--circle-input)"
          />
          <Box flex={1}>
            <Flex gap={2} alignItems="center" mb={2}>
              <Skeleton
                height="14px"
                width="130px"
                borderRadius="md"
                startColor="var(--circle-card)"
                endColor="var(--circle-input)"
              />
              <Skeleton
                height="12px"
                width="90px"
                borderRadius="md"
                startColor="var(--circle-card)"
                endColor="var(--circle-input)"
              />
            </Flex>
            <SkeletonText
              mt={2}
              noOfLines={2}
              spacing={2}
              skeletonHeight="12px"
              startColor="var(--circle-card)"
              endColor="var(--circle-input)"
            />
            <Flex gap={6} mt={4}>
              <Skeleton
                height="14px"
                width="36px"
                borderRadius="md"
                startColor="var(--circle-card)"
                endColor="var(--circle-input)"
              />
              <Skeleton
                height="14px"
                width="52px"
                borderRadius="md"
                startColor="var(--circle-card)"
                endColor="var(--circle-input)"
              />
              <Skeleton
                height="14px"
                width="36px"
                borderRadius="md"
                startColor="var(--circle-card)"
                endColor="var(--circle-input)"
              />
            </Flex>
          </Box>
        </Flex>
      ))}
    </>
  );
};

export default Component_ThreadSkeleton;

import React from "react";
import { Box, Flex, Skeleton, SkeletonCircle } from "@chakra-ui/react";

interface IUserListSkeletonProps {
  count?: number;
}

const Component_UserListSkeleton: React.FC<IUserListSkeletonProps> = ({
  count = 5,
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <Flex
          key={index}
          p={4}
          gap={3}
          alignItems="center"
          justifyContent="space-between"
          borderBottom="1px solid var(--circle-border)"
        >
          <Flex gap={3} alignItems="center" flex={1}>
            <SkeletonCircle
              size="10"
              flexShrink={0}
              startColor="var(--circle-card)"
              endColor="var(--circle-input)"
            />
            <Box flex={1}>
              <Skeleton
                height="14px"
                width="140px"
                mb={1.5}
                borderRadius="md"
                startColor="var(--circle-card)"
                endColor="var(--circle-input)"
              />
              <Skeleton
                height="12px"
                width="95px"
                borderRadius="md"
                startColor="var(--circle-card)"
                endColor="var(--circle-input)"
              />
            </Box>
          </Flex>
          <Skeleton
            height="28px"
            width="76px"
            borderRadius="full"
            startColor="var(--circle-card)"
            endColor="var(--circle-input)"
          />
        </Flex>
      ))}
    </>
  );
};

export default Component_UserListSkeleton;

import React, { useState } from "react";
import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { FiExternalLink } from "react-icons/fi";
import { getLinkPreview } from "@/libs/api/call/linkPreview";

interface ILinkPreviewProps {
  url: string;
}

const Component_LinkPreview: React.FC<ILinkPreviewProps> = ({ url }) => {
  const [imgError, setImgError] = useState(false);

  const { data } = useQuery({
    queryKey: ["link-preview", url],
    queryFn: async () => {
      const res = await getLinkPreview(url);
      return res.data?.data ?? null;
    },
    enabled: Boolean(url && localStorage.getItem("token")),
    staleTime: 1000 * 60 * 30,
    retry: false,
  });

  if (!data || (!data.title && !data.description && !data.image)) {
    return null;
  }

  return (
    <Box
      as="a"
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      display="block"
      mt={2}
      mb={2}
      borderRadius="12px"
      overflow="hidden"
      border="1px solid var(--circle-border)"
      bg="var(--circle-card)"
      _hover={{ borderColor: "#04a51e" }}
      onClick={(e: React.MouseEvent) => e.stopPropagation()}
    >
      {data.image && !imgError && (
        <Image
          src={data.image}
          alt={data.title || data.siteName}
          w="100%"
          maxH="200px"
          objectFit="cover"
          onError={() => setImgError(true)}
        />
      )}
      <Box p={3}>
        <Flex align="center" gap={1.5} color="gray.400" fontSize="xs" mb={1}>
          <FiExternalLink size={12} />
          <Text isTruncated>{data.siteName}</Text>
        </Flex>
        {data.title && (
          <Text
            fontSize="sm"
            fontWeight="bold"
            color="var(--circle-text)"
            noOfLines={2}
          >
            {data.title}
          </Text>
        )}
        {data.description && (
          <Text
            fontSize="xs"
            color="var(--circle-text-muted, #9ca3af)"
            mt={1}
            noOfLines={2}
          >
            {data.description}
          </Text>
        )}
      </Box>
    </Box>
  );
};

export default Component_LinkPreview;

import React from "react";
import { Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { getUserByUsername } from "@/libs/api/call/user";

interface IRichThreadTextProps {
  content?: string | null;
}

const TOKEN_REGEX = /([#@][a-zA-Z0-9_]+)/g;

const Component_RichThreadText: React.FC<IRichThreadTextProps> = ({
  content,
}) => {
  const navigate = useNavigate();

  if (!content) return null;

  const parts = content.split(TOKEN_REGEX);

  const handleHashtagClick = (e: React.MouseEvent, rawTag: string) => {
    e.stopPropagation();
    const tag = rawTag.replace(/^#/, "");
    navigate(`/hashtag/${encodeURIComponent(tag)}`);
  };

  const handleMentionClick = async (e: React.MouseEvent, rawMention: string) => {
    e.stopPropagation();
    const username = rawMention.replace(/^@/, "");
    try {
      const response = await getUserByUsername(username);
      const userId = response.data?.data?.id;
      if (userId) {
        navigate(`/profile/${userId}`);
        return;
      }
    } catch {
      // Fallback to search page if username is not found
    }
    navigate("/search");
  };

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("#") && part.length > 1) {
          return (
            <Text
              key={index}
              as="span"
              color="#04a51e"
              fontWeight="semibold"
              cursor="pointer"
              _hover={{ textDecoration: "underline" }}
              onClick={(e) => handleHashtagClick(e, part)}
            >
              {part}
            </Text>
          );
        }

        if (part.startsWith("@") && part.length > 1) {
          return (
            <Text
              key={index}
              as="span"
              color="#38bdf8"
              fontWeight="semibold"
              cursor="pointer"
              _hover={{ textDecoration: "underline" }}
              onClick={(e) => handleMentionClick(e, part)}
            >
              {part}
            </Text>
          );
        }

        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </>
  );
};

export default Component_RichThreadText;

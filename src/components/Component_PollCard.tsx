import React, { useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FaCheckCircle } from "react-icons/fa";
import { toast } from "react-toastify";
import { votePoll } from "@/libs/api/call/thread";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { translateBackendMessage } from "@/libs/i18n/translateToast";
import { RootState, useAppSelector } from "@/store";
import { IPoll } from "@/type/app";

interface IPollCardProps {
  poll: IPoll;
}

const Component_PollCard: React.FC<IPollCardProps> = ({ poll: initialPoll }) => {
  const [localPoll, setLocalPoll] = useState<IPoll>(initialPoll);
  const profile = useAppSelector((state: RootState) => state.auth.user);
  const myId = profile?.userId;
  const queryClient = useQueryClient();
  const { t, lang } = useLanguage();

  React.useEffect(() => {
    setLocalPoll(initialPoll);
  }, [initialPoll]);

  const expiresAtMs = new Date(localPoll.expiresAt).getTime();
  const isExpired = Date.now() > expiresAtMs;
  const myVote = localPoll.votes?.find((v) => v.userId === myId);
  const hasVoted = Boolean(myVote);
  const showResults = hasVoted || isExpired;

  const totalVotes = localPoll.options.reduce(
    (sum, opt) => sum + (opt._count?.votes ?? 0),
    0
  );

  const voteMutation = useMutation({
    mutationFn: (optionId: number) => votePoll(localPoll.id, optionId),
    onMutate: (optionId: number) => {
      const previousPoll = localPoll;
      if (!myId) return { previousPoll };

      setLocalPoll((prev) => ({
        ...prev,
        votes: [...(prev.votes || []), { userId: myId, optionId }],
        options: prev.options.map((opt) =>
          opt.id === optionId
            ? {
                ...opt,
                _count: { votes: (opt._count?.votes ?? 0) + 1 },
              }
            : opt
        ),
      }));

      return { previousPoll };
    },
    onSuccess: (res) => {
      if (res.data?.data) {
        setLocalPoll(res.data.data);
      }
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    },
    onError: (error: unknown, _optionId, context) => {
      if (context?.previousPoll) {
        setLocalPoll(context.previousPoll);
      }
      const raw = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(translateBackendMessage(raw, lang, t("toastVoteFailed")));
    },
  });

  const formatRemainingTime = () => {
    if (isExpired) return t("pollEnded");
    const diffMs = expiresAtMs - Date.now();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    if (days >= 1) {
      return `${days}${lang === "id" ? "h" : "d"} ${t("pollLeft")}`;
    }
    if (hours >= 1) {
      return `${hours}${lang === "id" ? "j" : "h"} ${t("pollLeft")}`;
    }
    const mins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
    return `${mins}m ${t("pollLeft")}`;
  };

  return (
    <Box
      mt={2}
      mb={2}
      p={3}
      borderRadius="12px"
      border="1px solid var(--circle-border)"
      bg="var(--circle-card)"
      onClick={(e) => e.stopPropagation()}
    >
      <Flex flexDir="column" gap={2}>
        {localPoll.options.map((option) => {
          const votesCount = option._count?.votes ?? 0;
          const percentage =
            totalVotes > 0 ? Math.round((votesCount / totalVotes) * 100) : 0;
          const isMyChoice = myVote?.optionId === option.id;

          return (
            <Box
              key={option.id}
              as="button"
              type="button"
              disabled={showResults || voteMutation.isPending}
              onClick={() => voteMutation.mutate(option.id)}
              position="relative"
              overflow="hidden"
              w="100%"
              textAlign="left"
              px={3}
              py={2}
              borderRadius="8px"
              border="1px solid"
              borderColor={isMyChoice ? "#04a51e" : "var(--circle-border)"}
              bg="var(--circle-bg)"
              cursor={showResults ? "default" : "pointer"}
              _hover={
                showResults
                  ? undefined
                  : { borderColor: "#04a51e", opacity: 0.92 }
              }
            >
              {showResults && (
                <Box
                  position="absolute"
                  left={0}
                  top={0}
                  bottom={0}
                  width={`${percentage}%`}
                  bg={
                    isMyChoice
                      ? "rgba(4, 165, 30, 0.25)"
                      : "rgba(148, 163, 184, 0.18)"
                  }
                  transition="width 0.3s ease"
                />
              )}

              <Flex
                position="relative"
                zIndex={1}
                align="center"
                justify="space-between"
                gap={2}
              >
                <Flex align="center" gap={2}>
                  <Text
                    fontSize="sm"
                    fontWeight={isMyChoice ? "bold" : "medium"}
                    color="var(--circle-text)"
                  >
                    {option.text}
                  </Text>
                  {isMyChoice && <FaCheckCircle color="#04a51e" size={13} />}
                </Flex>
                {showResults && (
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    color="var(--circle-text)"
                  >
                    {percentage}%
                  </Text>
                )}
              </Flex>
            </Box>
          );
        })}
      </Flex>

      <Flex
        mt={2.5}
        align="center"
        justify="space-between"
        fontSize="xs"
        color="gray.400"
      >
        <Text>
          {totalVotes} {totalVotes === 1 ? t("pollVote") : t("pollVotes")}
        </Text>
        <Text>{formatRemainingTime()}</Text>
      </Flex>
    </Box>
  );
};

export default Component_PollCard;

import React, { useState } from "react";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Select,
  Spinner,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { getMyAppeals, submitAppeal } from "@/libs/api/call/admin";

const Page_Appeal: React.FC = () => {
  const queryClient = useQueryClient();
  const [type, setType] = useState<"ACCOUNT_SUSPENSION" | "CONTENT_REMOVAL">(
    "ACCOUNT_SUSPENSION"
  );
  const [reason, setReason] = useState("");

  const { data: appeals = [], isLoading } = useQuery({
    queryKey: ["my-appeals"],
    queryFn: async () => {
      const res = await getMyAppeals();
      return res.data.data ?? [];
    },
    enabled: Boolean(localStorage.getItem("token")),
  });

  const submitMutation = useMutation({
    mutationFn: () => submitAppeal({ type, reason }),
    onSuccess: () => {
      toast.success("Appeal submitted");
      setReason("");
      queryClient.invalidateQueries({ queryKey: ["my-appeals"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to submit appeal";
      toast.error(msg);
    },
  });

  return (
    <Box maxW="640px" mx="auto" p={4} minH="100vh" color="var(--circle-text)">
      <Heading size="md" mb={4}>
        Moderation Appeal
      </Heading>

      <Box
        as="form"
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          submitMutation.mutate();
        }}
        p={4}
        mb={6}
        borderRadius="12px"
        bg="var(--circle-card)"
        border="1px solid var(--circle-border)"
        display="flex"
        flexDir="column"
        gap={3}
      >
        <Select
          size="sm"
          value={type}
          onChange={(e) =>
            setType(e.target.value as "ACCOUNT_SUSPENSION" | "CONTENT_REMOVAL")
          }
          bg="var(--circle-input)"
          border="none"
        >
          <option value="ACCOUNT_SUSPENSION">Account Suspension Appeal</option>
          <option value="CONTENT_REMOVAL">Content Removal Appeal</option>
        </Select>
        <Textarea
          size="sm"
          placeholder="Explain why this moderation action should be reviewed (min 10 characters)..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          bg="var(--circle-input)"
          border="none"
        />
        <Button
          type="submit"
          size="sm"
          bg="#04a51e"
          color="white"
          borderRadius="full"
          isLoading={submitMutation.isPending}
        >
          Submit Appeal
        </Button>
      </Box>

      <Heading size="sm" mb={3}>
        My Appeals
      </Heading>
      {isLoading ? (
        <Spinner color="#04a51e" />
      ) : appeals.length === 0 ? (
        <Text fontSize="xs" color="gray.400">
          You have not submitted any appeals.
        </Text>
      ) : (
        <Flex direction="column" gap={2.5}>
          {appeals.map((a) => (
            <Box
              key={a.id}
              p={3}
              borderRadius="10px"
              bg="var(--circle-card)"
              border="1px solid var(--circle-border)"
            >
              <Flex justify="space-between" mb={1}>
                <Badge colorScheme="purple">{a.type}</Badge>
                <Badge
                  colorScheme={
                    a.status === "APPROVED"
                      ? "green"
                      : a.status === "REJECTED"
                      ? "red"
                      : "yellow"
                  }
                >
                  {a.status}
                </Badge>
              </Flex>
              <Text fontSize="sm">{a.reason}</Text>
              {a.adminResponse && (
                <Text fontSize="xs" color="gray.400" mt={1}>
                  Admin response: {a.adminResponse}
                </Text>
              )}
            </Box>
          ))}
        </Flex>
      )}
    </Box>
  );
};

export default Page_Appeal;

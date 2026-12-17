import React, { useState } from "react";
import {
  Badge,
  Box,
  Button,
  Flex,
  Input,
  Select,
  SimpleGrid,
  Spinner,
  Text,
} from "@chakra-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  getAdminAnalytics,
  getAdminAppeals,
  getAdminAuditLogs,
  resolveAdminAppeal,
} from "@/libs/api/call/admin";

export const AdminAppealsPanel: React.FC = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [responseMap, setResponseMap] = useState<Record<number, string>>({});

  const { data: appeals = [], isLoading } = useQuery({
    queryKey: ["admin-appeals", statusFilter],
    queryFn: async () => {
      const res = await getAdminAppeals(statusFilter);
      return res.data.data ?? [];
    },
  });

  const resolveMutation = useMutation({
    mutationFn: ({
      id,
      status,
      adminResponse,
    }: {
      id: number;
      status: "APPROVED" | "REJECTED";
      adminResponse?: string;
    }) => resolveAdminAppeal(id, status, adminResponse),
    onSuccess: () => {
      toast.success("Appeal updated");
      queryClient.invalidateQueries({ queryKey: ["admin-appeals"] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: () => toast.error("Failed to review appeal"),
  });

  return (
    <Box>
      <Flex gap={2} mb={4} flexWrap="wrap">
        {["ALL", "PENDING", "APPROVED", "REJECTED"].map((st) => (
          <Button
            key={st}
            size="xs"
            borderRadius="full"
            bg={statusFilter === st ? "#04a51e" : "var(--circle-card)"}
            color={statusFilter === st ? "white" : "var(--circle-text)"}
            border="1px solid var(--circle-border)"
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </Button>
        ))}
      </Flex>

      {isLoading ? (
        <Flex justify="center" py={8}>
          <Spinner color="#04a51e" />
        </Flex>
      ) : appeals.length === 0 ? (
        <Text fontSize="sm" color="gray.400">
          No appeals found.
        </Text>
      ) : (
        <Flex direction="column" gap={3}>
          {appeals.map((a) => (
            <Box
              key={a.id}
              p={3.5}
              borderRadius="12px"
              bg="var(--circle-card)"
              border="1px solid var(--circle-border)"
            >
              <Flex justify="space-between" align="center" mb={1.5}>
                <Flex gap={2} align="center">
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
                <Text fontSize="xs" color="gray.400">
                  @{a.user.username} ({a.user.email})
                </Text>
              </Flex>
              <Text fontSize="sm" mb={2}>
                {a.reason}
              </Text>
              {a.adminResponse && (
                <Text fontSize="xs" color="gray.400" mb={2}>
                  Admin response: {a.adminResponse}
                </Text>
              )}
              {a.status === "PENDING" && (
                <Flex gap={2} align="center" flexWrap="wrap">
                  <Input
                    size="xs"
                    placeholder="Admin response note (optional)"
                    value={responseMap[a.id] ?? ""}
                    onChange={(e) =>
                      setResponseMap((prev) => ({
                        ...prev,
                        [a.id]: e.target.value,
                      }))
                    }
                    bg="var(--circle-input)"
                    border="none"
                    maxW="260px"
                  />
                  <Button
                    size="xs"
                    bg="#04a51e"
                    color="white"
                    isLoading={resolveMutation.isPending}
                    onClick={() =>
                      resolveMutation.mutate({
                        id: a.id,
                        status: "APPROVED",
                        adminResponse: responseMap[a.id],
                      })
                    }
                  >
                    Approve
                  </Button>
                  <Button
                    size="xs"
                    colorScheme="red"
                    variant="outline"
                    isLoading={resolveMutation.isPending}
                    onClick={() =>
                      resolveMutation.mutate({
                        id: a.id,
                        status: "REJECTED",
                        adminResponse: responseMap[a.id],
                      })
                    }
                  >
                    Reject
                  </Button>
                </Flex>
              )}
            </Box>
          ))}
        </Flex>
      )}
    </Box>
  );
};

export const AdminAnalyticsPanel: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: async () => {
      const res = await getAdminAnalytics();
      return res.data.data;
    },
  });

  if (isLoading || !data) {
    return (
      <Flex justify="center" py={8}>
        <Spinner color="#04a51e" />
      </Flex>
    );
  }

  return (
    <Flex direction="column" gap={4}>
      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={3}>
        <Box p={3.5} borderRadius="12px" bg="var(--circle-card)" border="1px solid var(--circle-border)">
          <Text fontSize="xs" color="gray.400">Total Users</Text>
          <Text fontSize="2xl" fontWeight="bold">{data.summary.totalUsers}</Text>
        </Box>
        <Box p={3.5} borderRadius="12px" bg="var(--circle-card)" border="1px solid var(--circle-border)">
          <Text fontSize="xs" color="gray.400">Active Users</Text>
          <Text fontSize="2xl" fontWeight="bold" color="#04a51e">{data.summary.activeUsers}</Text>
        </Box>
        <Box p={3.5} borderRadius="12px" bg="var(--circle-card)" border="1px solid var(--circle-border)">
          <Text fontSize="xs" color="gray.400">Open Reports</Text>
          <Text fontSize="2xl" fontWeight="bold" color="orange.300">{data.summary.openReports}</Text>
        </Box>
        <Box p={3.5} borderRadius="12px" bg="var(--circle-card)" border="1px solid var(--circle-border)">
          <Text fontSize="xs" color="gray.400">Pending Appeals</Text>
          <Text fontSize="2xl" fontWeight="bold" color="yellow.300">{data.summary.pendingAppeals}</Text>
        </Box>
      </SimpleGrid>

      <Box p={4} borderRadius="12px" bg="var(--circle-card)" border="1px solid var(--circle-border)">
        <Text fontSize="sm" fontWeight="bold" mb={2}>Top Active Hashtags</Text>
        {data.topHashtags.length === 0 ? (
          <Text fontSize="xs" color="gray.400">No hashtags found yet.</Text>
        ) : (
          <Flex wrap="wrap" gap={2}>
            {data.topHashtags.map((h) => (
              <Badge key={h.tag} colorScheme="green" px={2.5} py={1} borderRadius="full">
                {h.tag} ({h.count})
              </Badge>
            ))}
          </Flex>
        )}
      </Box>

      <Box p={4} borderRadius="12px" bg="var(--circle-card)" border="1px solid var(--circle-border)">
        <Text fontSize="sm" fontWeight="bold" mb={2}>Cloudinary Quota</Text>
        {data.cloudinaryUsage?.available ? (
          <Text fontSize="xs" color="gray.300">
            Plan: {data.cloudinaryUsage.plan || "Free"} &bull; Credits used:{" "}
            {data.cloudinaryUsage.creditsUsed ?? 0} / {data.cloudinaryUsage.creditsLimit ?? "-"}
          </Text>
        ) : (
          <Text fontSize="xs" color="gray.400">
            Cloudinary Admin API usage unavailable (configure CLOUDINARY_* env vars).
          </Text>
        )}
      </Box>
    </Flex>
  );
};

export const AdminAuditLogsPanel: React.FC = () => {
  const [action, setAction] = useState("");
  const [targetType, setTargetType] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-audit-logs", action, targetType, page],
    queryFn: async () => {
      const res = await getAdminAuditLogs({ action, targetType, page, limit: 15 });
      return res.data.data;
    },
  });

  const logs = data?.items ?? [];
  const pagination = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };

  return (
    <Box>
      <Flex gap={2} mb={4} flexWrap="wrap">
        <Input
          size="sm"
          placeholder="Filter action (e.g. USER_BAN)"
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            setPage(1);
          }}
          maxW="220px"
          bg="var(--circle-input)"
          border="none"
        />
        <Select
          size="sm"
          value={targetType}
          onChange={(e) => {
            setTargetType(e.target.value);
            setPage(1);
          }}
          maxW="180px"
          bg="var(--circle-input)"
          border="none"
        >
          <option value="">All Targets</option>
          <option value="USER">USER</option>
          <option value="THREAD">THREAD</option>
          <option value="THREAD_REPORT">THREAD_REPORT</option>
          <option value="APPEAL">APPEAL</option>
          <option value="BLOCKED_WORD">BLOCKED_WORD</option>
          <option value="BANNED_EMAIL">BANNED_EMAIL</option>
        </Select>
      </Flex>

      {isLoading ? (
        <Flex justify="center" py={8}>
          <Spinner color="#04a51e" />
        </Flex>
      ) : logs.length === 0 ? (
        <Text fontSize="sm" color="gray.400">
          No audit logs recorded yet.
        </Text>
      ) : (
        <Flex direction="column" gap={2}>
          {logs.map((log) => (
            <Box
              key={log.id}
              p={3}
              borderRadius="10px"
              bg="var(--circle-card)"
              border="1px solid var(--circle-border)"
            >
              <Flex justify="space-between" align="center" flexWrap="wrap" gap={1}>
                <Flex gap={2} align="center">
                  <Badge colorScheme="blue">{log.action}</Badge>
                  <Text fontSize="xs" fontWeight="bold">
                    {log.targetType} #{log.targetId ?? "-"}
                  </Text>
                </Flex>
                <Text fontSize="11px" color="gray.400">
                  by @{log.actor?.username} &bull;{" "}
                  {new Date(log.createdAt).toLocaleString()}
                </Text>
              </Flex>
              {log.reason && (
                <Text fontSize="xs" color="gray.300" mt={1}>
                  Reason: {log.reason}
                </Text>
              )}
            </Box>
          ))}
        </Flex>
      )}

      {pagination.totalPages > 1 && (
        <Flex justify="center" gap={2} mt={4}>
          <Button
            size="xs"
            isDisabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </Button>
          <Text fontSize="xs" alignSelf="center">
            {page} / {pagination.totalPages}
          </Text>
          <Button
            size="xs"
            isDisabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </Flex>
      )}
    </Box>
  );
};

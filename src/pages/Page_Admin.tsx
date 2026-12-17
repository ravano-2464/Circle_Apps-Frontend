import React, { useState } from "react";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  IconButton,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Spinner,
  Switch,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Textarea,
  useColorModeValue,
} from "@chakra-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FaRegTrashAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AdminUserStatusFilter,
  IAdminUser,
  addBlockedWord,
  banUserPermanently,
  deleteBlockedWord,
  deleteReportedThread,
  dismissReport,
  getAdminReports,
  getBlockedWords,
  getAdminUsers,
  getBannedEmails,
  suspendUserAccount,
  toggleBlockedWord,
  unbanEmail,
  unsuspendUserAccount,
  updateUserRole,
} from "@/libs/api/call/admin";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { translateBackendMessage } from "@/libs/i18n/translateToast";
import { RootState, useAppSelector } from "@/store";
import {
  AdminAnalyticsPanel,
  AdminAppealsPanel,
  AdminAuditLogsPanel,
} from "@/components/Admin_ModerationTabs";
import { ReportTicketStatus, updateReportTicketStatus } from "@/libs/api/call/admin";

const Page_Admin: React.FC = () => {
  const { t, lang } = useLanguage();
  const modalBg = useColorModeValue("#ffffff", "#1d1d1d");
  const modalColor = useColorModeValue("#0f172a", "#ffffff");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const profile = useAppSelector((state: RootState) => state.auth.user);
  const isAdmin = profile?.user?.role === "ADMIN";
  const currentUserId = profile?.user?.id;

  const [newWord, setNewWord] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userStatusFilter, setUserStatusFilter] = useState<AdminUserStatusFilter>("all");
  const [userPage, setUserPage] = useState(1);
  const [suspendDaysMap, setSuspendDaysMap] = useState<Record<number, number>>({});
  const [suspendReasonMap, setSuspendReasonMap] = useState<Record<number, string>>({});
  const [banTarget, setBanTarget] = useState<IAdminUser | null>(null);
  const [banReason, setBanReason] = useState("");
  const [reportStatusFilter, setReportStatusFilter] = useState<string>("ALL");

  const { data: words = [], isLoading: loadingWords } = useQuery({
    queryKey: ["admin-blocked-words"],
    queryFn: async () => {
      const res = await getBlockedWords();
      return res.data?.data ?? [];
    },
    enabled: isAdmin,
  });

  const { data: usersData, isLoading: loadingUsers } = useQuery({
    queryKey: ["admin-users", userSearch, userStatusFilter, userPage],
    queryFn: async () => {
      const res = await getAdminUsers({
        search: userSearch,
        status: userStatusFilter,
        page: userPage,
        limit: 10,
      });
      return res.data?.data;
    },
    enabled: isAdmin,
  });
  const users = usersData?.items ?? [];
  const usersPagination = usersData?.pagination ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  };

  const { data: bannedEmails = [], isLoading: loadingBannedEmails } = useQuery({
    queryKey: ["admin-banned-emails"],
    queryFn: async () => {
      const res = await getBannedEmails();
      return res.data?.data ?? [];
    },
    enabled: isAdmin,
  });

  const { data: reports = [], isLoading: loadingReports } = useQuery({
    queryKey: ["admin-reports", reportStatusFilter],
    queryFn: async () => {
      const res = await getAdminReports(reportStatusFilter);
      return res.data?.data ?? [];
    },
    enabled: isAdmin,
  });

  const reportStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: ReportTicketStatus }) =>
      updateReportTicketStatus(id, status),
    onSuccess: () => {
      toast.success("Report status updated");
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
    },
    onError: () => toast.error("Failed to update report status"),
  });

  const addMutation = useMutation({
    mutationFn: () => addBlockedWord(newWord),
    onSuccess: () => {
      toast.success(t("wordAddedMsg"));
      setNewWord("");
      queryClient.invalidateQueries({ queryKey: ["admin-blocked-words"] });
    },
    onError: (error: unknown) => {
      const raw = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(translateBackendMessage(raw, lang, t("toastWordAddFailed")));
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => toggleBlockedWord(id),
    onSuccess: (res) => {
      toast.success(
        res.data.data.isActive ? t("wordBlockedStatus") : t("wordAllowedStatus")
      );
      queryClient.invalidateQueries({ queryKey: ["admin-blocked-words"] });
    },
    onError: () => toast.error(t("toastWordToggleFailed")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteBlockedWord(id),
    onSuccess: () => {
      toast.success(t("wordDeletedMsg"));
      queryClient.invalidateQueries({ queryKey: ["admin-blocked-words"] });
    },
    onError: () => toast.error(t("toastWordDeleteFailed")),
  });

  const dismissMutation = useMutation({
    mutationFn: (reportId: number) => dismissReport(reportId),
    onSuccess: () => {
      toast.success(t("toastReportDismissed"));
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
    },
    onError: () => toast.error(t("toastReportActionFailed")),
  });

  const deleteThreadMutation = useMutation({
    mutationFn: (threadId: number) => deleteReportedThread(threadId),
    onSuccess: () => {
      toast.success(t("toastReportedThreadDeleted"));
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    },
    onError: () => toast.error(t("toastReportActionFailed")),
  });

  const suspendMutation = useMutation({
    mutationFn: ({
      id,
      days,
      reason,
    }: {
      id: number;
      days: number;
      reason?: string;
    }) => suspendUserAccount(id, days, reason),
    onSuccess: (_res, vars) => {
      toast.success(t("toastUserSuspended"));
      setSuspendReasonMap((prev) => ({ ...prev, [vars.id]: "" }));
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error: unknown) => {
      const raw = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(
        translateBackendMessage(raw, lang, t("toastUserModerationFailed"))
      );
    },
  });

  const unsuspendMutation = useMutation({
    mutationFn: (id: number) => unsuspendUserAccount(id),
    onSuccess: () => {
      toast.success(t("toastUserUnsuspended"));
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error: unknown) => {
      const raw = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(
        translateBackendMessage(raw, lang, t("toastUserModerationFailed"))
      );
    },
  });

  const banMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason?: string }) =>
      banUserPermanently(id, reason),
    onSuccess: () => {
      toast.success(t("toastUserBanned"));
      setBanTarget(null);
      setBanReason("");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-banned-emails"] });
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
    },
    onError: (error: unknown) => {
      const raw = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(
        translateBackendMessage(raw, lang, t("toastUserModerationFailed"))
      );
    },
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: number; role: "USER" | "ADMIN" }) =>
      updateUserRole(id, role),
    onSuccess: () => {
      toast.success(t("toastUserRoleUpdated"));
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error: unknown) => {
      const raw = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(
        translateBackendMessage(raw, lang, t("toastUserModerationFailed"))
      );
    },
  });

  const unbanEmailMutation = useMutation({
    mutationFn: (id: number) => unbanEmail(id),
    onSuccess: () => {
      toast.success(t("toastEmailUnbanned"));
      queryClient.invalidateQueries({ queryKey: ["admin-banned-emails"] });
    },
    onError: (error: unknown) => {
      const raw = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(
        translateBackendMessage(raw, lang, t("toastUserModerationFailed"))
      );
    },
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim()) return;
    addMutation.mutate();
  };

  if (!isAdmin) {
    return (
      <Box minH="100vh" p={8} bg="brand.900" color="var(--circle-text)">
        <Text color="red.400" textAlign="center" fontWeight="semibold">
          {t("adminOnlyNotice")}
        </Text>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg="brand.900" color="var(--circle-text)">
      <Box
        p={4}
        borderBottom="1px solid var(--circle-border)"
        bg="var(--circle-bg)"
      >
        <Heading fontSize={{ base: "20px", lg: "24px" }} fontWeight="semibold">
          {t("adminPanelTitle")}
        </Heading>
      </Box>

      <Box p={4}>
        <Tabs variant="unstyled">
          <TabList
            borderBottom="1px solid var(--circle-border)"
            gap={4}
            mb={4}
          >
            <Tab
              px={2}
              py={2}
              fontSize="sm"
              fontWeight="semibold"
              color="gray.400"
              _selected={{
                color: "var(--circle-text)",
                borderBottom: "2px solid #04a51e",
              }}
            >
              {t("wordFilterTab")} ({words.length})
            </Tab>
            <Tab
              px={2}
              py={2}
              fontSize="sm"
              fontWeight="semibold"
              color="gray.400"
              _selected={{
                color: "var(--circle-text)",
                borderBottom: "2px solid #04a51e",
              }}
            >
              {t("reportsTab")} ({reports.length})
            </Tab>
            <Tab
              px={2}
              py={2}
              fontSize="sm"
              fontWeight="semibold"
              color="gray.400"
              _selected={{
                color: "var(--circle-text)",
                borderBottom: "2px solid #04a51e",
              }}
            >
              {t("usersTab")} ({usersPagination.total})
            </Tab>
            <Tab
              px={2}
              py={2}
              fontSize="sm"
              fontWeight="semibold"
              color="gray.400"
              _selected={{
                color: "var(--circle-text)",
                borderBottom: "2px solid #04a51e",
              }}
            >
              Appeals
            </Tab>
            <Tab
              px={2}
              py={2}
              fontSize="sm"
              fontWeight="semibold"
              color="gray.400"
              _selected={{
                color: "var(--circle-text)",
                borderBottom: "2px solid #04a51e",
              }}
            >
              Analytics
            </Tab>
            <Tab
              px={2}
              py={2}
              fontSize="sm"
              fontWeight="semibold"
              color="gray.400"
              _selected={{
                color: "var(--circle-text)",
                borderBottom: "2px solid #04a51e",
              }}
            >
              Audit Log
            </Tab>
          </TabList>

          <TabPanels>
            {/* Word Filter Management */}
            <TabPanel p={0}>
              <Box
                as="form"
                onSubmit={handleAddSubmit}
                display="flex"
                gap={2}
                mb={4}
              >
                <Input
                  placeholder={t("addWordPlaceholder")}
                  bg="var(--circle-input)"
                  border="none"
                  color="var(--circle-text)"
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                />
                <Button
                  type="submit"
                  bg="#04a51e"
                  color="white"
                  px={6}
                  borderRadius="full"
                  _hover={{ bg: "#058a19" }}
                  isLoading={addMutation.isPending}
                  isDisabled={!newWord.trim()}
                >
                  {t("addWordBtn")}
                </Button>
              </Box>

              {loadingWords ? (
                <Flex justify="center" py={8}>
                  <Spinner color="#04a51e" />
                </Flex>
              ) : words.length === 0 ? (
                <Text color="gray.400" fontSize="sm" textAlign="center" py={8}>
                  {t("noFilterWords")}
                </Text>
              ) : (
                <Flex flexDir="column" gap={2.5}>
                  {words.map((item) => (
                    <Flex
                      key={item.id}
                      p={3}
                      borderRadius="12px"
                      bg="var(--circle-card)"
                      border="1px solid var(--circle-border)"
                      align="center"
                      justify="space-between"
                      gap={3}
                    >
                      <Flex align="center" gap={3}>
                        <Text fontWeight="bold" fontSize="sm">
                          {item.word}
                        </Text>
                        <Badge
                          colorScheme={item.isActive ? "red" : "green"}
                          borderRadius="full"
                          px={2.5}
                          py={0.5}
                          fontSize="10px"
                        >
                          {item.isActive
                            ? t("wordBlockedStatus")
                            : t("wordAllowedStatus")}
                        </Badge>
                      </Flex>

                      <Flex align="center" gap={3}>
                        <Switch
                          colorScheme="red"
                          isChecked={item.isActive}
                          onChange={() => toggleMutation.mutate(item.id)}
                          aria-label={`Toggle ${item.word}`}
                        />
                        <IconButton
                          aria-label={`Delete ${item.word}`}
                          icon={<FaRegTrashAlt size={14} />}
                          size="xs"
                          variant="ghost"
                          color="red.400"
                          onClick={() => deleteMutation.mutate(item.id)}
                        />
                      </Flex>
                    </Flex>
                  ))}
                </Flex>
              )}
            </TabPanel>

            {/* Reported Threads */}
            <TabPanel p={0}>
              <Flex gap={2} mb={3} flexWrap="wrap">
                {["ALL", "OPEN", "REVIEWED", "ACTIONED", "DISMISSED"].map((st) => (
                  <Button
                    key={st}
                    size="xs"
                    borderRadius="full"
                    bg={reportStatusFilter === st ? "#04a51e" : "var(--circle-card)"}
                    color={reportStatusFilter === st ? "white" : "var(--circle-text)"}
                    border="1px solid var(--circle-border)"
                    onClick={() => setReportStatusFilter(st)}
                  >
                    {st}
                  </Button>
                ))}
              </Flex>
              {loadingReports ? (
                <Flex justify="center" py={8}>
                  <Spinner color="#04a51e" />
                </Flex>
              ) : reports.length === 0 ? (
                <Text color="gray.400" fontSize="sm" textAlign="center" py={8}>
                  {t("noReports")}
                </Text>
              ) : (
                <Flex flexDir="column" gap={3}>
                  {reports.map((rep) => (
                    <Box
                      key={rep.id}
                      p={3.5}
                      borderRadius="12px"
                      bg="var(--circle-card)"
                      border="1px solid var(--circle-border)"
                    >
                      <Flex justify="space-between" align="center" mb={1.5}>
                        <Flex gap={2} align="center">
                          <Badge colorScheme="orange" borderRadius="full" px={2}>
                            {rep.reason}
                          </Badge>
                          <Badge colorScheme={rep.status === "OPEN" ? "red" : rep.status === "ACTIONED" ? "green" : "gray"}>
                            {rep.status || "OPEN"}
                          </Badge>
                        </Flex>
                        <Button
                          size="xs"
                          variant="link"
                          color="#04a51e"
                          onClick={() => navigate(`/detail/${rep.threadId}`)}
                        >
                          {t("viewThread")}
                        </Button>
                      </Flex>
                      <Text fontSize="sm" fontWeight="semibold" mb={1}>
                        @{rep.thread?.author?.username}:{" "}
                        {rep.thread?.content || "(media/poll)"}
                      </Text>
                      {rep.details && (
                        <Text fontSize="xs" color="gray.400" mb={1}>
                          {rep.details}
                        </Text>
                      )}
                      <Flex justify="space-between" align="center" mt={2} gap={2} flexWrap="wrap">
                        <Text fontSize="11px" color="gray.500">
                          {t("reportedBy")} @{rep.reporter?.username}
                        </Text>
                        <Flex gap={2} flexWrap="wrap">
                          {rep.status !== "REVIEWED" && (
                            <Button
                              size="xs"
                              variant="outline"
                              borderColor="var(--circle-border)"
                              color="var(--circle-text)"
                              isLoading={reportStatusMutation.isPending}
                              onClick={() =>
                                reportStatusMutation.mutate({
                                  id: rep.id,
                                  status: "REVIEWED",
                                })
                              }
                            >
                              Mark Reviewed
                            </Button>
                          )}
                          <Button
                            size="xs"
                            variant="outline"
                            borderColor="var(--circle-border)"
                            color="var(--circle-text)"
                            isLoading={dismissMutation.isPending}
                            onClick={() => dismissMutation.mutate(rep.id)}
                          >
                            {t("dismissReportBtn")}
                          </Button>
                          <Button
                            size="xs"
                            colorScheme="red"
                            isLoading={deleteThreadMutation.isPending}
                            onClick={() => deleteThreadMutation.mutate(rep.threadId)}
                          >
                            {t("deleteReportedThreadBtn")}
                          </Button>
                        </Flex>
                      </Flex>
                    </Box>
                  ))}
                </Flex>
              )}
            </TabPanel>

            {/* User Moderation (Suspend & Ban) */}
            <TabPanel p={0}>
              <Input
                mb={3}
                placeholder={t("adminSearchUsersPlaceholder")}
                bg="var(--circle-input)"
                border="none"
                color="var(--circle-text)"
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setUserPage(1);
                }}
              />

              <Flex gap={2} mb={4} flexWrap="wrap">
                {(
                  [
                    { key: "all", label: t("filterAll") },
                    { key: "active", label: t("filterActive") },
                    { key: "suspended", label: t("filterSuspended") },
                    { key: "admin", label: t("filterAdmin") },
                  ] as { key: AdminUserStatusFilter; label: string }[]
                ).map((item) => {
                  const active = userStatusFilter === item.key;
                  return (
                    <Button
                      key={item.key}
                      size="xs"
                      borderRadius="full"
                      bg={active ? "#04a51e" : "var(--circle-card)"}
                      color={active ? "white" : "var(--circle-text)"}
                      border="1px solid"
                      borderColor={active ? "#04a51e" : "var(--circle-border)"}
                      _hover={{ opacity: 0.9 }}
                      onClick={() => {
                        setUserStatusFilter(item.key);
                        setUserPage(1);
                      }}
                    >
                      {item.label}
                    </Button>
                  );
                })}
              </Flex>

              {loadingUsers ? (
                <Flex justify="center" py={8}>
                  <Spinner color="#04a51e" />
                </Flex>
              ) : users.length === 0 ? (
                <Text color="gray.400" fontSize="sm" textAlign="center" py={8}>
                  {t("noUsersFound")}
                </Text>
              ) : (
                <Flex flexDir="column" gap={3}>
                  {users.map((u) => {
                    const isSuspended =
                      Boolean(u.suspendedUntil) &&
                      new Date(u.suspendedUntil as string).getTime() > Date.now();
                    const selectedDays = suspendDaysMap[u.id] ?? 1;

                    return (
                      <Box
                        key={u.id}
                        p={3.5}
                        borderRadius="12px"
                        bg="var(--circle-card)"
                        border="1px solid var(--circle-border)"
                      >
                        <Flex
                          justify="space-between"
                          align="flex-start"
                          gap={3}
                          flexWrap="wrap"
                        >
                          <Box>
                            <Flex align="center" gap={2} flexWrap="wrap">
                              <Text fontWeight="bold" fontSize="sm">
                                {u.fullname}
                              </Text>
                              <Text fontSize="xs" color="gray.400">
                                @{u.username}
                              </Text>
                              {u.role === "ADMIN" && (
                                <Badge colorScheme="purple" fontSize="10px">
                                  ADMIN
                                </Badge>
                              )}
                              {isSuspended ? (
                                <Badge colorScheme="orange" fontSize="10px">
                                  {t("userStatusSuspendedUntil")}{" "}
                                  {new Date(
                                    u.suspendedUntil as string
                                  ).toLocaleDateString(
                                    lang === "id" ? "id-ID" : "en-US"
                                  )}
                                </Badge>
                              ) : (
                                <Badge colorScheme="green" fontSize="10px">
                                  {t("userStatusActive")}
                                </Badge>
                              )}
                            </Flex>
                            <Text fontSize="xs" color="gray.400" mt={0.5}>
                              {u.email}
                            </Text>
                            {isSuspended && u.suspendReason && (
                              <Text fontSize="11px" color="orange.300" mt={0.5}>
                                {t("suspendReasonLabel")} {u.suspendReason}
                              </Text>
                            )}
                          </Box>

                          {u.role !== "ADMIN" && (
                            <Flex
                              align="center"
                              gap={2}
                              flexWrap="wrap"
                              justify="flex-end"
                            >
                              <Select
                                size="xs"
                                w="110px"
                                bg="var(--circle-input)"
                                borderColor="var(--circle-border)"
                                color="var(--circle-text)"
                                value={selectedDays}
                                onChange={(e) =>
                                  setSuspendDaysMap((prev) => ({
                                    ...prev,
                                    [u.id]: Number(e.target.value),
                                  }))
                                }
                              >
                                <option value={1} style={{ background: "#1d1d1d" }}>
                                  {t("suspendDuration1d")}
                                </option>
                                <option value={15} style={{ background: "#1d1d1d" }}>
                                  {t("suspendDuration15d")}
                                </option>
                                <option value={30} style={{ background: "#1d1d1d" }}>
                                  {t("suspendDuration30d")}
                                </option>
                                <option value={365} style={{ background: "#1d1d1d" }}>
                                  {t("suspendDuration1y")}
                                </option>
                                <option value={1825} style={{ background: "#1d1d1d" }}>
                                  {t("suspendDuration5y")}
                                </option>
                              </Select>

                              <Input
                                size="xs"
                                w="170px"
                                bg="var(--circle-input)"
                                borderColor="var(--circle-border)"
                                color="var(--circle-text)"
                                placeholder={t("suspendReasonPlaceholder")}
                                value={suspendReasonMap[u.id] ?? ""}
                                onChange={(e) =>
                                  setSuspendReasonMap((prev) => ({
                                    ...prev,
                                    [u.id]: e.target.value,
                                  }))
                                }
                              />

                              <Button
                                size="xs"
                                colorScheme="orange"
                                isLoading={suspendMutation.isPending}
                                onClick={() =>
                                  suspendMutation.mutate({
                                    id: u.id,
                                    days: selectedDays,
                                    reason: suspendReasonMap[u.id],
                                  })
                                }
                              >
                                {t("suspendBtn")}
                              </Button>

                              {isSuspended && (
                                <Button
                                  size="xs"
                                  variant="outline"
                                  borderColor="var(--circle-border)"
                                  color="var(--circle-text)"
                                  isLoading={unsuspendMutation.isPending}
                                  onClick={() => unsuspendMutation.mutate(u.id)}
                                >
                                  {t("unsuspendBtn")}
                                </Button>
                              )}

                              <Button
                                size="xs"
                                colorScheme="purple"
                                variant="outline"
                                isLoading={roleMutation.isPending}
                                onClick={() =>
                                  roleMutation.mutate({ id: u.id, role: "ADMIN" })
                                }
                              >
                                {t("promoteToAdminBtn")}
                              </Button>

                              <Button
                                size="xs"
                                colorScheme="red"
                                onClick={() => setBanTarget(u)}
                              >
                                {t("banBtn")}
                              </Button>
                            </Flex>
                          )}

                          {u.role === "ADMIN" && u.id !== currentUserId && (
                            <Button
                              size="xs"
                              variant="outline"
                              borderColor="var(--circle-border)"
                              color="var(--circle-text)"
                              isLoading={roleMutation.isPending}
                              onClick={() =>
                                roleMutation.mutate({ id: u.id, role: "USER" })
                              }
                            >
                              {t("demoteToUserBtn")}
                            </Button>
                          )}
                        </Flex>
                      </Box>
                    );
                  })}
                </Flex>
              )}

              {usersPagination.totalPages > 1 && (
                <Flex justify="space-between" align="center" mt={4}>
                  <Button
                    size="xs"
                    variant="outline"
                    borderColor="var(--circle-border)"
                    color="var(--circle-text)"
                    isDisabled={userPage <= 1}
                    onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                  >
                    {t("prevPage")}
                  </Button>
                  <Text fontSize="xs" color="gray.400">
                    {t("pageInfo")} {usersPagination.page} / {usersPagination.totalPages}
                  </Text>
                  <Button
                    size="xs"
                    variant="outline"
                    borderColor="var(--circle-border)"
                    color="var(--circle-text)"
                    isDisabled={userPage >= usersPagination.totalPages}
                    onClick={() =>
                      setUserPage((p) =>
                        Math.min(usersPagination.totalPages, p + 1)
                      )
                    }
                  >
                    {t("nextPage")}
                  </Button>
                </Flex>
              )}

              {/* Permanently Banned Emails List */}
              <Box mt={6}>
                <Heading size="xs" mb={3} color="gray.300">
                  {t("bannedEmailsHeading")} ({bannedEmails.length})
                </Heading>
                {loadingBannedEmails ? (
                  <Spinner size="sm" color="#04a51e" />
                ) : bannedEmails.length === 0 ? (
                  <Text color="gray.500" fontSize="xs">
                    {t("noBannedEmails")}
                  </Text>
                ) : (
                  <Flex flexDir="column" gap={2}>
                    {bannedEmails.map((b) => (
                      <Flex
                        key={b.id}
                        px={3}
                        py={2}
                        borderRadius="10px"
                        bg="var(--circle-card)"
                        border="1px solid var(--circle-border)"
                        justify="space-between"
                        align="center"
                        gap={2}
                        flexWrap="wrap"
                      >
                        <Box>
                          <Text fontSize="xs" fontWeight="bold" color="red.300">
                            {b.email}
                          </Text>
                          {b.reason && (
                            <Text fontSize="11px" color="gray.400">
                              {b.reason}
                            </Text>
                          )}
                        </Box>
                        <Flex align="center" gap={2}>
                          <Text fontSize="11px" color="gray.500">
                            {new Date(b.createdAt).toLocaleDateString(
                              lang === "id" ? "id-ID" : "en-US"
                            )}
                          </Text>
                          <Button
                            size="xs"
                            variant="outline"
                            borderColor="var(--circle-border)"
                            color="var(--circle-text)"
                            isLoading={unbanEmailMutation.isPending}
                            onClick={() => unbanEmailMutation.mutate(b.id)}
                          >
                            {t("unbanEmailBtn")}
                          </Button>
                        </Flex>
                      </Flex>
                    ))}
                  </Flex>
                )}
              </Box>
            </TabPanel>
            <TabPanel p={0}>
              <AdminAppealsPanel />
            </TabPanel>
            <TabPanel p={0}>
              <AdminAnalyticsPanel />
            </TabPanel>
            <TabPanel p={0}>
              <AdminAuditLogsPanel />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Box>

      {/* Permanent Ban Confirmation Modal */}
      <Modal
        isOpen={Boolean(banTarget)}
        onClose={() => {
          setBanTarget(null);
          setBanReason("");
        }}
        isCentered
      >
        <ModalOverlay bg="blackAlpha.700" backdropFilter="blur(4px)" />
        <ModalContent
          bg={modalBg}
          color={modalColor}
          border="1px solid var(--circle-border)"
          borderRadius="14px"
        >
          <ModalHeader fontSize="md">{t("banConfirmTitle")}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text fontSize="sm" mb={2} fontWeight="bold">
              @{banTarget?.username} ({banTarget?.email})
            </Text>
            <Text fontSize="xs" color="gray.400" mb={3}>
              {t("banConfirmDesc")}
            </Text>
            <Textarea
              size="sm"
              bg="var(--circle-input)"
              borderColor="var(--circle-border)"
              color="var(--circle-text)"
              placeholder={t("banReasonPlaceholder")}
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
            />
          </ModalBody>
          <ModalFooter gap={2}>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setBanTarget(null);
                setBanReason("");
              }}
            >
              {t("cancelBtn")}
            </Button>
            <Button
              size="sm"
              colorScheme="red"
              isLoading={banMutation.isPending}
              onClick={() => {
                if (banTarget) {
                  banMutation.mutate({
                    id: banTarget.id,
                    reason: banReason,
                  });
                }
              }}
            >
              {t("confirmBanBtn")}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default Page_Admin;

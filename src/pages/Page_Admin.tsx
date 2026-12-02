import React, { useState } from "react";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  IconButton,
  Input,
  Spinner,
  Switch,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
} from "@chakra-ui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FaRegTrashAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  addBlockedWord,
  deleteBlockedWord,
  deleteReportedThread,
  dismissReport,
  getAdminReports,
  getBlockedWords,
  toggleBlockedWord,
} from "@/libs/api/call/admin";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { translateBackendMessage } from "@/libs/i18n/translateToast";
import { RootState, useAppSelector } from "@/store";

const Page_Admin: React.FC = () => {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const profile = useAppSelector((state: RootState) => state.auth.user);
  const isAdmin = profile?.user?.role === "ADMIN";

  const [newWord, setNewWord] = useState("");

  const { data: words = [], isLoading: loadingWords } = useQuery({
    queryKey: ["admin-blocked-words"],
    queryFn: async () => {
      const res = await getBlockedWords();
      return res.data?.data ?? [];
    },
    enabled: isAdmin,
  });

  const { data: reports = [], isLoading: loadingReports } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: async () => {
      const res = await getAdminReports();
      return res.data?.data ?? [];
    },
    enabled: isAdmin,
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
                        <Badge colorScheme="orange" borderRadius="full" px={2}>
                          {rep.reason}
                        </Badge>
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
                        <Flex gap={2}>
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
          </TabPanels>
        </Tabs>
      </Box>
    </Box>
  );
};

export default Page_Admin;

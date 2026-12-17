import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Heading,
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
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  changePassword,
  getBlockedUsers,
  getMutedUsers,
  IModeratedUser,
  toggleBlockUser,
  toggleMuteUser,
} from "@/libs/api/call/moderation";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import {
  AccountDataAndDangerPanel,
  PrivacyAndRequestsPanel,
  Security2FAAndSessionsPanel,
} from "@/components/Settings_SecurityPrivacyTabs";
import { translateBackendMessage } from "@/libs/i18n/translateToast";
import {
  getPushSubscriptionStatus,
  subscribeToPush,
  unsubscribeFromPush,
} from "@/libs/pushNotifications";

const Page_Settings: React.FC = () => {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [pushSupported, setPushSupported] = useState(true);
  const [pushPermission, setPushPermission] = useState<string>("default");
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);

  useEffect(() => {
    getPushSubscriptionStatus()
      .then((status) => {
        setPushSupported(status.supported);
        setPushPermission(status.permission);
        setPushEnabled(status.subscribed);
      })
      .catch(() => {});
  }, []);

  const handleTogglePush = async (checked: boolean) => {
    setPushLoading(true);
    try {
      if (checked) {
        await subscribeToPush();
        setPushEnabled(true);
        setPushPermission("granted");
        toast.success(t("toastPushEnabled"));
      } else {
        await unsubscribeFromPush();
        setPushEnabled(false);
        toast.success(t("toastPushDisabled"));
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "";
      if (msg.toLowerCase().includes("denied")) {
        setPushPermission("denied");
      }
      toast.error(t("toastPushFailed"));
    } finally {
      setPushLoading(false);
    }
  };

  const { data: blockedList = [], isLoading: loadingBlocked } = useQuery({
    queryKey: ["blocked-users"],
    queryFn: async () => {
      const res = await getBlockedUsers();
      return res.data?.data ?? [];
    },
  });

  const { data: mutedList = [], isLoading: loadingMuted } = useQuery({
    queryKey: ["muted-users"],
    queryFn: async () => {
      const res = await getMutedUsers();
      return res.data?.data ?? [];
    },
  });

  const unblockMutation = useMutation({
    mutationFn: (userId: number) => toggleBlockUser(userId),
    onSuccess: () => {
      toast.success(t("userUnblockedMsg"));
      queryClient.invalidateQueries({ queryKey: ["blocked-users"] });
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    },
    onError: () => toast.error(t("toastBlockFailed")),
  });

  const unmuteMutation = useMutation({
    mutationFn: (userId: number) => toggleMuteUser(userId),
    onSuccess: () => {
      toast.success(t("userUnmutedMsg"));
      queryClient.invalidateQueries({ queryKey: ["muted-users"] });
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    },
    onError: () => toast.error(t("toastMuteFailed")),
  });

  const passwordMutation = useMutation({
    mutationFn: () => changePassword(currentPassword, newPassword),
    onSuccess: () => {
      toast.success(t("passwordUpdated"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    },
    onError: (error: unknown) => {
      const raw = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(translateBackendMessage(raw, lang, t("toastPasswordUpdateFailed")));
    },
  });

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error(t("passwordMinLength"));
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error(t("passwordMismatch"));
      return;
    }
    passwordMutation.mutate();
  };

  const renderUserRow = (
    user: IModeratedUser,
    actionLabel: string,
    onAction: () => void,
    isPending: boolean
  ) => (
    <Flex
      key={user.id}
      p={3}
      borderRadius="12px"
      bg="var(--circle-card)"
      border="1px solid var(--circle-border)"
      align="center"
      justify="space-between"
      gap={3}
    >
      <Flex
        align="center"
        gap={3}
        cursor="pointer"
        onClick={() => navigate(`/profile/${user.id}`)}
      >
        <Avatar
          size="sm"
          src={user.profile?.avatar || ""}
          name={user.fullname}
        />
        <Box>
          <Text fontSize="sm" fontWeight="bold" color="var(--circle-text)">
            {user.fullname}
          </Text>
          <Text fontSize="xs" color="gray.400">
            @{user.username}
          </Text>
        </Box>
      </Flex>
      <Button
        size="xs"
        borderRadius="full"
        variant="outline"
        borderColor="#04a51e"
        color="var(--circle-text)"
        _hover={{ bg: "#04a51e", color: "white" }}
        isLoading={isPending}
        onClick={onAction}
      >
        {actionLabel}
      </Button>
    </Flex>
  );

  return (
    <Box minH="100vh" bg="brand.900" color="var(--circle-text)">
      <Box
        p={4}
        borderBottom="1px solid var(--circle-border)"
        bg="var(--circle-bg)"
      >
        <Heading fontSize={{ base: "20px", lg: "24px" }} fontWeight="semibold">
          {t("settingsTitle")}
        </Heading>
      </Box>

      <Box p={4}>
        <Flex
          mb={5}
          p={3.5}
          borderRadius="12px"
          bg="var(--circle-card)"
          border="1px solid var(--circle-border)"
          justify="space-between"
          align="center"
          gap={3}
        >
          <Box>
            <Text fontSize="sm" fontWeight="bold" color="var(--circle-text)">
              {t("pushNotificationsTitle")}
            </Text>
            <Text fontSize="xs" color="gray.400" mt={0.5}>
              {!pushSupported
                ? t("pushNotSupported")
                : pushPermission === "denied"
                ? t("pushBlockedNotice")
                : t("pushNotificationsDesc")}
            </Text>
          </Box>
          <Switch
            colorScheme="green"
            isChecked={pushEnabled}
            isDisabled={!pushSupported || pushPermission === "denied" || pushLoading}
            onChange={(e) => handleTogglePush(e.target.checked)}
            aria-label={t("pushNotificationsTitle")}
          />
        </Flex>

        <Tabs variant="unstyled">
          <TabList
            borderBottom="1px solid var(--circle-border)"
            gap={4}
            mb={4}
            overflowX="auto"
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
              {t("blockedUsersTab")} ({blockedList.length})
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
              {t("mutedUsersTab")} ({mutedList.length})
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
              {t("changePasswordTab")}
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
              Privacy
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
              Security &amp; 2FA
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
              Account &amp; Data
            </Tab>
          </TabList>

          <TabPanels>
            {/* Blocked Users */}
            <TabPanel p={0}>
              {loadingBlocked ? (
                <Flex justify="center" py={8}>
                  <Spinner color="#04a51e" />
                </Flex>
              ) : blockedList.length === 0 ? (
                <Text color="gray.400" fontSize="sm" textAlign="center" py={8}>
                  {t("noBlockedUsers")}
                </Text>
              ) : (
                <Flex flexDir="column" gap={2.5}>
                  {blockedList.map((u) =>
                    renderUserRow(
                      u,
                      t("unblockUser"),
                      () => unblockMutation.mutate(u.id),
                      unblockMutation.isPending
                    )
                  )}
                </Flex>
              )}
            </TabPanel>

            {/* Muted Users */}
            <TabPanel p={0}>
              {loadingMuted ? (
                <Flex justify="center" py={8}>
                  <Spinner color="#04a51e" />
                </Flex>
              ) : mutedList.length === 0 ? (
                <Text color="gray.400" fontSize="sm" textAlign="center" py={8}>
                  {t("noMutedUsers")}
                </Text>
              ) : (
                <Flex flexDir="column" gap={2.5}>
                  {mutedList.map((u) =>
                    renderUserRow(
                      u,
                      t("unmuteUser"),
                      () => unmuteMutation.mutate(u.id),
                      unmuteMutation.isPending
                    )
                  )}
                </Flex>
              )}
            </TabPanel>

            {/* Change Password */}
            <TabPanel p={0}>
              <Box
                as="form"
                onSubmit={handlePasswordSubmit}
                p={5}
                borderRadius="14px"
                bg="var(--circle-card)"
                border="1px solid var(--circle-border)"
                maxW="460px"
                display="flex"
                flexDir="column"
                gap={4}
              >
                <FormControl isRequired>
                  <FormLabel fontSize="sm">{t("currentPassword")}</FormLabel>
                  <Input
                    type="password"
                    bg="var(--circle-input)"
                    border="none"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel fontSize="sm">{t("newPassword")}</FormLabel>
                  <Input
                    type="password"
                    bg="var(--circle-input)"
                    border="none"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel fontSize="sm">{t("confirmNewPassword")}</FormLabel>
                  <Input
                    type="password"
                    bg="var(--circle-input)"
                    border="none"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                  />
                </FormControl>

                <Button
                  type="submit"
                  bg="#04a51e"
                  color="white"
                  borderRadius="full"
                  _hover={{ bg: "#058a19" }}
                  isLoading={passwordMutation.isPending}
                >
                  {t("updatePassword")}
                </Button>
              </Box>
            </TabPanel>
            <TabPanel p={0}>
              <PrivacyAndRequestsPanel />
            </TabPanel>
            <TabPanel p={0}>
              <Security2FAAndSessionsPanel />
            </TabPanel>
            <TabPanel p={0}>
              <AccountDataAndDangerPanel />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Box>
    </Box>
  );
};

export default Page_Settings;

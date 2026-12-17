import React, { useState } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Image,
  Input,
  Select,
  Spinner,
  Switch,
  Text,
} from "@chakra-ui/react";
import { useAccountSecurity } from "@/hooks/useAccountSecurity";
import { ReplyPermission } from "@/libs/api/call/accountSecurity";

export const PrivacyAndRequestsPanel: React.FC = () => {
  const {
    privacyQuery,
    followRequestsQuery,
    updatePrivacyMutation,
    respondFollowRequestMutation,
    resendVerificationMutation,
  } = useAccountSecurity();

  const prefs = privacyQuery.data;
  const requests = followRequestsQuery.data ?? [];

  if (privacyQuery.isLoading) {
    return (
      <Flex justify="center" py={8}>
        <Spinner color="#04a51e" />
      </Flex>
    );
  }

  return (
    <Flex direction="column" gap={4} maxW="600px">
      {/* Email Verification Status */}
      <Flex
        p={4}
        borderRadius="12px"
        bg="var(--circle-card)"
        border="1px solid var(--circle-border)"
        justify="space-between"
        align="center"
        gap={3}
      >
        <Box>
          <Flex align="center" gap={2}>
            <Text fontSize="sm" fontWeight="bold">
              Email Verification
            </Text>
            <Badge colorScheme={prefs?.emailVerifiedAt ? "green" : "yellow"}>
              {prefs?.emailVerifiedAt ? "Verified" : "Unverified"}
            </Badge>
          </Flex>
          <Text fontSize="xs" color="gray.400" mt={0.5}>
            {prefs?.emailVerifiedAt
              ? "Your email address is verified."
              : "Verify your email to secure account recovery."}
          </Text>
        </Box>
        {!prefs?.emailVerifiedAt && (
          <Button
            size="xs"
            borderRadius="full"
            bg="#04a51e"
            color="white"
            _hover={{ bg: "#028311" }}
            isLoading={resendVerificationMutation.isPending}
            onClick={() => resendVerificationMutation.mutate()}
          >
            Resend Email
          </Button>
        )}
      </Flex>

      {/* Privacy Toggles */}
      <Flex
        direction="column"
        gap={4}
        p={4}
        borderRadius="12px"
        bg="var(--circle-card)"
        border="1px solid var(--circle-border)"
      >
        <Flex justify="space-between" align="center" gap={3}>
          <Box>
            <Text fontSize="sm" fontWeight="bold">
              Private Account
            </Text>
            <Text fontSize="xs" color="gray.400">
              Require approval before new followers can follow you.
            </Text>
          </Box>
          <Switch
            colorScheme="green"
            isChecked={Boolean(prefs?.isPrivate)}
            onChange={(e) =>
              updatePrivacyMutation.mutate({ isPrivate: e.target.checked })
            }
          />
        </Flex>

        <Flex justify="space-between" align="center" gap={3}>
          <Box>
            <Text fontSize="sm" fontWeight="bold">
              Hide Online Status &amp; Last Seen
            </Text>
            <Text fontSize="xs" color="gray.400">
              Prevent broadcasting your online presence or last seen timestamp.
            </Text>
          </Box>
          <Switch
            colorScheme="green"
            isChecked={Boolean(prefs?.hideOnlineStatus)}
            onChange={(e) =>
              updatePrivacyMutation.mutate({
                hideOnlineStatus: e.target.checked,
              })
            }
          />
        </Flex>

        <Flex justify="space-between" align="center" gap={3}>
          <Box>
            <Text fontSize="sm" fontWeight="bold">
              Disable DM Read Receipts
            </Text>
            <Text fontSize="xs" color="gray.400">
              Mutually disable read timestamps in direct messages.
            </Text>
          </Box>
          <Switch
            colorScheme="green"
            isChecked={Boolean(prefs?.disableReadReceipts)}
            onChange={(e) =>
              updatePrivacyMutation.mutate({
                disableReadReceipts: e.target.checked,
              })
            }
          />
        </Flex>

        <FormControl>
          <FormLabel fontSize="sm" fontWeight="bold" mb={1}>
            Default Who Can Reply
          </FormLabel>
          <Select
            size="sm"
            bg="var(--circle-input)"
            border="none"
            value={prefs?.defaultReplyPermission || "EVERYONE"}
            onChange={(e) =>
              updatePrivacyMutation.mutate({
                defaultReplyPermission: e.target.value as ReplyPermission,
              })
            }
          >
            <option value="EVERYONE">Everyone</option>
            <option value="FOLLOWING">Accounts I follow</option>
            <option value="MENTIONED_ONLY">Mentioned accounts only</option>
          </Select>
        </FormControl>
      </Flex>

      {/* Pending Follow Requests */}
      <Box
        p={4}
        borderRadius="12px"
        bg="var(--circle-card)"
        border="1px solid var(--circle-border)"
      >
        <Text fontSize="sm" fontWeight="bold" mb={3}>
          Follow Requests ({requests.length})
        </Text>
        {requests.length === 0 ? (
          <Text fontSize="xs" color="gray.400">
            No pending follow requests.
          </Text>
        ) : (
          <Flex direction="column" gap={2.5}>
            {requests.map((req) => (
              <Flex
                key={req.id}
                justify="space-between"
                align="center"
                gap={2}
                p={2}
                borderRadius="10px"
                bg="var(--circle-input)"
              >
                <Flex align="center" gap={2.5}>
                  <Avatar
                    size="sm"
                    src={req.requester.profile?.avatar || ""}
                    name={req.requester.fullname}
                  />
                  <Box>
                    <Text fontSize="xs" fontWeight="bold">
                      {req.requester.fullname}
                    </Text>
                    <Text fontSize="xs" color="gray.400">
                      @{req.requester.username}
                    </Text>
                  </Box>
                </Flex>
                <Flex gap={2}>
                  <Button
                    size="xs"
                    bg="#04a51e"
                    color="white"
                    borderRadius="full"
                    isLoading={respondFollowRequestMutation.isPending}
                    onClick={() =>
                      respondFollowRequestMutation.mutate({
                        id: req.id,
                        action: "ACCEPT",
                      })
                    }
                  >
                    Accept
                  </Button>
                  <Button
                    size="xs"
                    variant="outline"
                    borderRadius="full"
                    isLoading={respondFollowRequestMutation.isPending}
                    onClick={() =>
                      respondFollowRequestMutation.mutate({
                        id: req.id,
                        action: "REJECT",
                      })
                    }
                  >
                    Reject
                  </Button>
                </Flex>
              </Flex>
            ))}
          </Flex>
        )}
      </Box>
    </Flex>
  );
};

export const Security2FAAndSessionsPanel: React.FC = () => {
  const {
    privacyQuery,
    sessionsQuery,
    setup2FAMutation,
    enable2FAMutation,
    disable2FAMutation,
    revokeSessionMutation,
    revokeAllSessionsMutation,
  } = useAccountSecurity();

  const [setupData, setSetupData] = useState<{
    secret: string;
    qrCodeDataUrl: string;
  } | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [disablePassword, setDisablePassword] = useState("");
  const [disableCode, setDisableCode] = useState("");

  const twoFactorEnabled = Boolean(privacyQuery.data?.twoFactorEnabled);
  const sessions = sessionsQuery.data ?? [];

  const handleInit2FA = async () => {
    const res = await setup2FAMutation.mutateAsync();
    setSetupData({
      secret: res.data.data.secret,
      qrCodeDataUrl: res.data.data.qrCodeDataUrl,
    });
    setBackupCodes(null);
  };

  const handleEnable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await enable2FAMutation.mutateAsync(totpCode);
    setBackupCodes(res.data.data.backupCodes);
    setSetupData(null);
    setTotpCode("");
  };

  const handleDisable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    await disable2FAMutation.mutateAsync({
      password: disablePassword,
      code: disableCode,
    });
    setDisablePassword("");
    setDisableCode("");
  };

  return (
    <Flex direction="column" gap={4} maxW="600px">
      {/* 2FA Card */}
      <Box
        p={4}
        borderRadius="12px"
        bg="var(--circle-card)"
        border="1px solid var(--circle-border)"
      >
        <Flex justify="space-between" align="center" mb={2}>
          <Flex align="center" gap={2}>
            <Text fontSize="sm" fontWeight="bold">
              Two-Factor Authentication (2FA)
            </Text>
            <Badge colorScheme={twoFactorEnabled ? "green" : "gray"}>
              {twoFactorEnabled ? "Enabled" : "Off"}
            </Badge>
          </Flex>
          {!twoFactorEnabled && !setupData && (
            <Button
              size="xs"
              bg="#04a51e"
              color="white"
              borderRadius="full"
              isLoading={setup2FAMutation.isPending}
              onClick={handleInit2FA}
            >
              Setup 2FA
            </Button>
          )}
        </Flex>
        <Text fontSize="xs" color="gray.400" mb={3}>
          Protect your account with an authenticator app (TOTP) and recovery codes.
        </Text>

        {setupData && (
          <Box
            as="form"
            onSubmit={handleEnable2FA}
            p={3}
            borderRadius="10px"
            bg="var(--circle-input)"
          >
            <Text fontSize="xs" mb={2}>
              Scan this QR code in Google Authenticator / Authy, or enter secret:{" "}
              <strong>{setupData.secret}</strong>
            </Text>
            <Image
              src={setupData.qrCodeDataUrl}
              alt="2FA QR Code"
              w="160px"
              h="160px"
              bg="white"
              p={1}
              borderRadius="8px"
              mb={3}
            />
            <Flex gap={2}>
              <Input
                size="sm"
                placeholder="6-digit code"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                maxW="180px"
              />
              <Button
                type="submit"
                size="sm"
                bg="#04a51e"
                color="white"
                isLoading={enable2FAMutation.isPending}
              >
                Verify &amp; Enable
              </Button>
            </Flex>
          </Box>
        )}

        {backupCodes && (
          <Box
            mt={3}
            p={3}
            borderRadius="10px"
            border="1px solid #04a51e"
            bg="rgba(4,165,30,0.08)"
          >
            <Text fontSize="xs" fontWeight="bold" color="green.300" mb={1}>
              Save these one-time backup recovery codes safely:
            </Text>
            <Flex wrap="wrap" gap={2}>
              {backupCodes.map((code) => (
                <Badge key={code} variant="subtle" px={2} py={1}>
                  {code}
                </Badge>
              ))}
            </Flex>
          </Box>
        )}

        {twoFactorEnabled && (
          <Flex
            as="form"
            onSubmit={handleDisable2FA}
            gap={2}
            mt={2}
            flexWrap="wrap"
          >
            <Input
              size="sm"
              type="password"
              placeholder="Current password"
              value={disablePassword}
              onChange={(e) => setDisablePassword(e.target.value)}
              maxW="180px"
              bg="var(--circle-input)"
              border="none"
            />
            <Input
              size="sm"
              placeholder="2FA / recovery code"
              value={disableCode}
              onChange={(e) => setDisableCode(e.target.value)}
              maxW="160px"
              bg="var(--circle-input)"
              border="none"
            />
            <Button
              type="submit"
              size="sm"
              colorScheme="red"
              variant="outline"
              isLoading={disable2FAMutation.isPending}
            >
              Disable 2FA
            </Button>
          </Flex>
        )}
      </Box>

      {/* Active Sessions */}
      <Box
        p={4}
        borderRadius="12px"
        bg="var(--circle-card)"
        border="1px solid var(--circle-border)"
      >
        <Flex justify="space-between" align="center" mb={3}>
          <Text fontSize="sm" fontWeight="bold">
            Active Sessions ({sessions.length})
          </Text>
          <Button
            size="xs"
            colorScheme="red"
            variant="outline"
            borderRadius="full"
            isLoading={revokeAllSessionsMutation.isPending}
            onClick={() => revokeAllSessionsMutation.mutate()}
          >
            Logout from all devices
          </Button>
        </Flex>
        {sessions.length === 0 ? (
          <Text fontSize="xs" color="gray.400">
            No active tracked sessions.
          </Text>
        ) : (
          <Flex direction="column" gap={2}>
            {sessions.map((s) => (
              <Flex
                key={s.id}
                justify="space-between"
                align="center"
                p={2.5}
                borderRadius="10px"
                bg="var(--circle-input)"
                gap={2}
              >
                <Box minW={0}>
                  <Flex align="center" gap={2}>
                    <Text fontSize="xs" fontWeight="bold" isTruncated maxW="320px">
                      {s.userAgent || "Unknown Device"}
                    </Text>
                    {s.isCurrent && (
                      <Badge colorScheme="green" fontSize="9px">
                        Current
                      </Badge>
                    )}
                  </Flex>
                  <Text fontSize="11px" color="gray.400">
                    {s.ipAddress || "IP hidden"} &bull; Last active{" "}
                    {new Date(s.lastActiveAt).toLocaleString()}
                  </Text>
                </Box>
                <Button
                  size="xs"
                  variant="ghost"
                  colorScheme="red"
                  isLoading={revokeSessionMutation.isPending}
                  onClick={() => revokeSessionMutation.mutate(s.id)}
                >
                  Revoke
                </Button>
              </Flex>
            ))}
          </Flex>
        )}
      </Box>
    </Flex>
  );
};

export const AccountDataAndDangerPanel: React.FC = () => {
  const {
    privacyQuery,
    deactivateAccountMutation,
    deleteAccountMutation,
    downloadExportedData,
  } = useAccountSecurity();

  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const twoFactorEnabled = Boolean(privacyQuery.data?.twoFactorEnabled);

  return (
    <Flex direction="column" gap={4} maxW="540px">
      <Flex
        p={4}
        borderRadius="12px"
        bg="var(--circle-card)"
        border="1px solid var(--circle-border)"
        justify="space-between"
        align="center"
      >
        <Box>
          <Text fontSize="sm" fontWeight="bold">
            Export My Data
          </Text>
          <Text fontSize="xs" color="gray.400">
            Download a JSON archive of your profile, threads, bookmarks, follows, and messages.
          </Text>
        </Box>
        <Button
          size="sm"
          bg="#04a51e"
          color="white"
          borderRadius="full"
          _hover={{ bg: "#028311" }}
          onClick={downloadExportedData}
        >
          Export JSON
        </Button>
      </Flex>

      <Box
        p={4}
        borderRadius="12px"
        bg="var(--circle-card)"
        border="1px solid var(--circle-border)"
      >
        <Text fontSize="sm" fontWeight="bold" color="red.300" mb={1}>
          Deactivate or Delete Account
        </Text>
        <Text fontSize="xs" color="gray.400" mb={3}>
          Deactivation is temporary (logging back in reactivates your account). Deletion permanently anonymizes your account.
        </Text>
        <Flex direction="column" gap={2.5} mb={3}>
          <Input
            size="sm"
            type="password"
            placeholder="Confirm your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            bg="var(--circle-input)"
            border="none"
          />
          {twoFactorEnabled && (
            <Input
              size="sm"
              placeholder="2FA / recovery code"
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value)}
              bg="var(--circle-input)"
              border="none"
            />
          )}
        </Flex>
        <Flex gap={3}>
          <Button
            size="sm"
            variant="outline"
            colorScheme="yellow"
            isDisabled={!password}
            isLoading={deactivateAccountMutation.isPending}
            onClick={() =>
              deactivateAccountMutation.mutate({ password, totpCode })
            }
          >
            Deactivate Account
          </Button>
          <Button
            size="sm"
            colorScheme="red"
            isDisabled={!password}
            isLoading={deleteAccountMutation.isPending}
            onClick={() =>
              deleteAccountMutation.mutate({ password, totpCode })
            }
          >
            Delete Permanently
          </Button>
        </Flex>
      </Box>
    </Flex>
  );
};

import { API } from "..";

const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export type ReplyPermission = "EVERYONE" | "FOLLOWING" | "MENTIONED_ONLY";

export interface IPrivacySettings {
  isPrivate: boolean;
  defaultReplyPermission: ReplyPermission;
  hideOnlineStatus: boolean;
  disableReadReceipts: boolean;
  twoFactorEnabled?: boolean;
  emailVerifiedAt?: string | null;
  status?: string;
}

export interface IUserSession {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  lastActiveAt: string;
  createdAt: string;
  isCurrent: boolean;
}

export interface IFollowRequestItem {
  id: number;
  requesterId: number;
  targetId: number;
  status: string;
  createdAt: string;
  requester: {
    id: number;
    username: string;
    fullname: string;
    profile?: { avatar?: string | null; bio?: string | null } | null;
  };
}

export const verifyEmailApi = (token: string) =>
  API.post("auth/verify-email", { token });

export const resendVerificationApi = () =>
  API.post("auth/resend-verification", {}, { headers: authHeaders() });

export const setup2FAApi = () =>
  API.post<{
    status: boolean;
    data: { secret: string; otpAuthUri: string; qrCodeDataUrl: string };
  }>("auth/2fa/setup", {}, { headers: authHeaders() });

export const enable2FAApi = (code: string) =>
  API.post<{
    status: boolean;
    data: { enabled: boolean; backupCodes: string[] };
  }>("auth/2fa/enable", { code }, { headers: authHeaders() });

export const disable2FAApi = (password: string, code: string) =>
  API.post("auth/2fa/disable", { password, code }, { headers: authHeaders() });

export const verify2FALoginApi = (challengeToken: string, code: string) =>
  API.post<{ status: boolean; data: string }>("auth/2fa/verify-login", {
    challengeToken,
    code,
  });

export const getSessionsApi = () =>
  API.get<{ status: boolean; data: IUserSession[] }>("auth/sessions", {
    headers: authHeaders(),
  });

export const revokeSessionApi = (sessionId: string) =>
  API.delete(`auth/sessions/${sessionId}`, { headers: authHeaders() });

export const revokeAllSessionsApi = () =>
  API.post("auth/sessions/revoke-all", {}, { headers: authHeaders() });

export const getPrivacySettingsApi = () =>
  API.get<{ status: boolean; data: IPrivacySettings }>("account/privacy", {
    headers: authHeaders(),
  });

export const updatePrivacySettingsApi = (
  payload: Partial<IPrivacySettings>
) =>
  API.patch("account/privacy", payload, { headers: authHeaders() });

export const getFollowRequestsApi = () =>
  API.get<{ status: boolean; data: IFollowRequestItem[] }>(
    "account/follow-requests",
    { headers: authHeaders() }
  );

export const respondFollowRequestApi = (
  id: number,
  action: "ACCEPT" | "REJECT"
) =>
  API.post(
    `account/follow-requests/${id}/respond`,
    { action },
    { headers: authHeaders() }
  );

export const deactivateAccountApi = (password: string, totpCode?: string) =>
  API.post(
    "account/deactivate",
    { password, totpCode },
    { headers: authHeaders() }
  );

export const deleteAccountApi = (password: string, totpCode?: string) =>
  API.post(
    "account/delete",
    { password, totpCode },
    { headers: authHeaders() }
  );

export const exportMyDataApi = () =>
  API.get("account/export", { headers: authHeaders() });

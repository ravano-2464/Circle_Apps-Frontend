import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  deactivateAccountApi,
  deleteAccountApi,
  disable2FAApi,
  enable2FAApi,
  exportMyDataApi,
  getFollowRequestsApi,
  getPrivacySettingsApi,
  getSessionsApi,
  IPrivacySettings,
  resendVerificationApi,
  respondFollowRequestApi,
  revokeAllSessionsApi,
  revokeSessionApi,
  setup2FAApi,
  updatePrivacySettingsApi,
} from "@/libs/api/call/accountSecurity";

export const useAccountSecurity = () => {
  const queryClient = useQueryClient();

  const privacyQuery = useQuery({
    queryKey: ["account-privacy"],
    queryFn: async () => {
      const res = await getPrivacySettingsApi();
      return res.data.data;
    },
    enabled: Boolean(localStorage.getItem("token")),
  });

  const sessionsQuery = useQuery({
    queryKey: ["account-sessions"],
    queryFn: async () => {
      const res = await getSessionsApi();
      return res.data.data ?? [];
    },
    enabled: Boolean(localStorage.getItem("token")),
  });

  const followRequestsQuery = useQuery({
    queryKey: ["follow-requests"],
    queryFn: async () => {
      const res = await getFollowRequestsApi();
      return res.data.data ?? [];
    },
    enabled: Boolean(localStorage.getItem("token")),
  });

  const updatePrivacyMutation = useMutation({
    mutationFn: (payload: Partial<IPrivacySettings>) =>
      updatePrivacySettingsApi(payload),
    onSuccess: () => {
      toast.success("Privacy settings updated");
      queryClient.invalidateQueries({ queryKey: ["account-privacy"] });
    },
    onError: () => toast.error("Failed to update privacy settings"),
  });

  const respondFollowRequestMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: "ACCEPT" | "REJECT" }) =>
      respondFollowRequestApi(id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["follow-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: () => toast.error("Failed to respond to follow request"),
  });

  const revokeSessionMutation = useMutation({
    mutationFn: (sessionId: string) => revokeSessionApi(sessionId),
    onSuccess: () => {
      toast.success("Session revoked");
      queryClient.invalidateQueries({ queryKey: ["account-sessions"] });
    },
    onError: () => toast.error("Failed to revoke session"),
  });

  const revokeAllSessionsMutation = useMutation({
    mutationFn: () => revokeAllSessionsApi(),
    onSuccess: () => {
      toast.success("Logged out from all devices");
      localStorage.removeItem("token");
      window.location.href = "/login";
    },
    onError: () => toast.error("Failed to revoke all sessions"),
  });

  const resendVerificationMutation = useMutation({
    mutationFn: () => resendVerificationApi(),
    onSuccess: () => toast.success("Verification email sent"),
    onError: () => toast.error("Failed to send verification email"),
  });

  const setup2FAMutation = useMutation({
    mutationFn: () => setup2FAApi(),
  });

  const enable2FAMutation = useMutation({
    mutationFn: (code: string) => enable2FAApi(code),
    onSuccess: () => {
      toast.success("2FA enabled");
      queryClient.invalidateQueries({ queryKey: ["account-privacy"] });
    },
    onError: () => toast.error("Invalid 2FA code"),
  });

  const disable2FAMutation = useMutation({
    mutationFn: ({ password, code }: { password: string; code: string }) =>
      disable2FAApi(password, code),
    onSuccess: () => {
      toast.success("2FA disabled");
      queryClient.invalidateQueries({ queryKey: ["account-privacy"] });
    },
    onError: () => toast.error("Failed to disable 2FA"),
  });

  const deactivateAccountMutation = useMutation({
    mutationFn: ({ password, totpCode }: { password: string; totpCode?: string }) =>
      deactivateAccountApi(password, totpCode),
    onSuccess: () => {
      toast.success("Account deactivated");
      localStorage.removeItem("token");
      window.location.href = "/login";
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to deactivate account";
      toast.error(msg);
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: ({ password, totpCode }: { password: string; totpCode?: string }) =>
      deleteAccountApi(password, totpCode),
    onSuccess: () => {
      toast.success("Account deleted");
      localStorage.removeItem("token");
      window.location.href = "/login";
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to delete account";
      toast.error(msg);
    },
  });

  const downloadExportedData = async () => {
    try {
      const res = await exportMyDataApi();
      const blob = new Blob([JSON.stringify(res.data.data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `circle-data-export.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Data export downloaded");
    } catch {
      toast.error("Failed to export account data");
    }
  };

  return {
    privacyQuery,
    sessionsQuery,
    followRequestsQuery,
    updatePrivacyMutation,
    respondFollowRequestMutation,
    revokeSessionMutation,
    revokeAllSessionsMutation,
    resendVerificationMutation,
    setup2FAMutation,
    enable2FAMutation,
    disable2FAMutation,
    deactivateAccountMutation,
    deleteAccountMutation,
    downloadExportedData,
  };
};

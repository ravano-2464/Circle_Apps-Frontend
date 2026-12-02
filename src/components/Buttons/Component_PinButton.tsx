import React from "react";
import { Box } from "@chakra-ui/react";
import { BsPinAngle, BsPinAngleFill } from "react-icons/bs";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { togglePinThread } from "@/libs/api/call/thread";
import { useAppDispatch, useAppSelector } from "@/store";
import { getMyThreadAsync } from "@/store/async/thread";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { translateBackendMessage } from "@/libs/i18n/translateToast";

interface IPinButtonProps {
  threadId?: number;
  isPinned: boolean;
  callback?: () => void;
}

const Component_PinButton: React.FC<IPinButtonProps> = ({
  threadId,
  isPinned,
  callback,
}) => {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.auth.user);
  const queryClient = useQueryClient();
  const { t, lang } = useLanguage();

  const mutation = useMutation({
    mutationFn: () => togglePinThread(Number(threadId)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["threads"] });
      if (profile?.id) {
        await dispatch(getMyThreadAsync(profile.id));
      }
      if (callback) callback();
      toast.success(isPinned ? t("toastThreadUnpinned") : t("toastThreadPinned"));
    },
    onError: (error: unknown) => {
      const raw = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(translateBackendMessage(raw, lang, t("toastPinFailed")));
    },
  });

  return (
    <Box
      as="button"
      type="button"
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        if (threadId) mutation.mutate();
      }}
      color={isPinned ? "#04a51e" : "gray.400"}
      _hover={{ color: "#04a51e" }}
      cursor="pointer"
      display="flex"
      alignItems="center"
      aria-label={isPinned ? t("unpinThread") : t("pinThread")}
      title={isPinned ? t("unpinThread") : t("pinThread")}
    >
      {isPinned ? <BsPinAngleFill size={15} /> : <BsPinAngle size={15} />}
    </Box>
  );
};

export default Component_PinButton;

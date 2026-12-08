import { RootState, useAppDispatch, useAppSelector } from "@/store";
import {
  createThreadAsync,
  getThreadAsync,
  getThreadReplyAsync,
} from "@/store/async/thread";
import {
  Avatar,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  IconButton,
  Image,
  Input,
  Progress,
  Select,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { FaRegTrashAlt } from "react-icons/fa";
import { RiImageAddLine } from "react-icons/ri";
import { MdPoll } from "react-icons/md";
import { FiPlus, FiX } from "react-icons/fi";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import { translateBackendMessage } from "@/libs/i18n/translateToast";
import Component_GsapSvgIcon from "./Component_GsapSvgIcon";
import {
  TbCircleDashedNumber1,
  TbCircleDashedNumber2,
  TbCircleDashedNumber3,
  TbCircleDashedNumber4,
} from "react-icons/tb";
import HashLoader from "react-spinners/HashLoader";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface IThreadPostProps {
  threadId?: number;
  isComment: boolean;
  callback?: () => void;
}

const Component_ThreadPost: React.FC<IThreadPostProps> = ({
  threadId,
  callback,
}) => {
  const profile = useAppSelector((state: RootState) => state.auth.user);
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const { t, lang } = useLanguage();
  const [showPoll, setShowPoll] = useState(false);
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [pollDurationHours, setPollDurationHours] = useState<number>(24);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const { loading } = useAppSelector(
    (state: RootState) => state.thread
  );

  const [formInput, setFormInput] = useState<{
    content: string;
    threadId?: number;
    image: FileList | null;
  }>({
    content: "",
    image: null,
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, files, value } = e.target;
    if (files && files.length > 0) {
      const fileList = Array.from(files);
      const filePromises = fileList.map((file) => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve(reader.result as string);
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      Promise.all(filePromises)
        .then(() => {
          setFormInput({
            ...formInput,
            [name]: fileList,
          });
        })
        .catch((error) => {
          console.error("Error reading files:", error);
        });
    } else {
      setFormInput({
        ...formInput,
        [name]: value,
      });
    }
  };

  const notify = () => toast.success(t("toastThreadPosted"));

  const handlePost = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (threadId) {
        formInput.threadId = threadId;
      }

      const cleanedPollOptions = showPoll
        ? pollOptions.map((o) => o.trim()).filter(Boolean)
        : undefined;

      const hasMedia = Boolean(formInput.image && formInput.image.length > 0);
      if (hasMedia) {
        setUploadProgress(0);
      }

      await dispatch(
        createThreadAsync({
          ...formInput,
          ...(cleanedPollOptions && cleanedPollOptions.length >= 2
            ? { pollOptions: cleanedPollOptions, pollDurationHours }
            : {}),
          ...(hasMedia
            ? { onUploadProgress: (pct) => setUploadProgress(pct) }
            : {}),
        })
      ).unwrap();
      notify();

      if (callback) {
        callback();
      }

      await queryClient.invalidateQueries({ queryKey: ["threads"] });
      await queryClient.invalidateQueries({ queryKey: ["trending-hashtags"] });
      if (threadId) {
        await queryClient.invalidateQueries({
          queryKey: ["replies", String(threadId)],
        });
      }
      await dispatch(getThreadAsync());
      await dispatch(getThreadReplyAsync(threadId!));

      setFormInput({
        ...formInput,
        content: "",
        image: null,
      });
      setShowPoll(false);
      setPollOptions(["", ""]);
      setPollDurationHours(24);
    } catch (error) {
      const raw =
        typeof error === "string"
          ? error
          : (error as { message?: string })?.message;
      toast.error(translateBackendMessage(raw, lang, t("toastThreadPostFailed")));
    } finally {
      setUploadProgress(null);
    }
  };

  const mediaPreviews = useMemo(() => {
    if (!formInput.image) return [];
    return Array.from(formInput.image).map((file) => ({
      url: URL.createObjectURL(file),
      isVideo: file.type.startsWith("video/"),
      name: file.name,
    }));
  }, [formInput.image]);

  useEffect(() => {
    return () => {
      mediaPreviews.forEach((m) => URL.revokeObjectURL(m.url));
    };
  }, [mediaPreviews]);

  const removeImage = () => {
    setFormInput({
      ...formInput,
      image: null,
    });
  };

  const removeMediaAt = (index: number) => {
    if (!formInput.image) return;
    const nextFiles = Array.from(formInput.image).filter((_, i) => i !== index);
    setFormInput({
      ...formInput,
      image: nextFiles.length > 0 ? (nextFiles as unknown as FileList) : null,
    });
  };

  const height = useBreakpointValue({ base: "36px", md: "40px", lg: "42px" });
  const width = useBreakpointValue({ base: "36px", md: "40px", lg: "42px" });
  const marginRight = useBreakpointValue({
    base: "12px",
    md: "16px",
    lg: "20px",
  });

  return (
    <>
      <Flex
        alignItems={"flex-start"}
        width={"100%"}
        ml={{ base: "-1px", lg: "0px" }}
      >
        <Avatar
          src={profile?.avatar ? profile?.avatar : ""}
          objectFit={"cover"}
          borderRadius={"50%"}
          style={{ height, width, marginRight }}
        />
        <form
          onSubmit={handlePost}
          encType="multipart/form-data"
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
          }}
        >
          <Flex alignItems="center" width="100%" minH="36px">
          <FormControl>
            <Input
              padding="0"
              color="var(--circle-text)"
              autoComplete="off"
              placeholder="Type here..."
              resize={"none"}
              name="content"
              height={"20px"}
              fontSize={{ base: "14px", md: "16px" }}
              border="none"
              focusBorderColor={"transparent"}
              value={formInput.content}
              onChange={handleChange}
            />
          </FormControl>
          <Flex alignItems="center" gap={2}>
            <FormControl>
              <FormLabel color="var(--circle-text)" mt={2}>
                {formInput.image ? (
                  <Box display={"flex"} gap={"2"} alignItems={"center"}>
                    {formInput.image?.length === 1 && (
                      <TbCircleDashedNumber1
                        style={{
                          cursor: "pointer",
                          color: "#00a013",
                          fontSize: "28px",
                        }}
                      />
                    )}
                    {formInput.image?.length === 2 && (
                      <TbCircleDashedNumber2
                        style={{
                          cursor: "pointer",
                          color: "#00a013",
                          fontSize: "28px",
                        }}
                      />
                    )}
                    {formInput.image?.length === 3 && (
                      <TbCircleDashedNumber3
                        style={{
                          cursor: "pointer",
                          color: "#00a013",
                          fontSize: "28px",
                        }}
                      />
                    )}
                    {formInput.image?.length === 4 && (
                      <TbCircleDashedNumber4
                        style={{
                          cursor: "pointer",
                          color: "#00a013",
                          fontSize: "28px",
                        }}
                      />
                    )}
                    {(formInput.image?.length ?? 0) > 4 && (
                      <Box
                        px={2}
                        py={0.5}
                        borderRadius="full"
                        border="2px solid #00a013"
                        color="#00a013"
                        fontWeight="bold"
                        fontSize="xs"
                        cursor="pointer"
                      >
                        {formInput.image?.length}
                      </Box>
                    )}
                    <FaRegTrashAlt
                      onClick={removeImage}
                      style={{
                        cursor: "pointer",
                        color: "#00a013",
                        fontSize: "24px",
                      }}
                    />
                  </Box>
                ) : (
                  <Component_GsapSvgIcon>
                    <RiImageAddLine
                      style={{
                        cursor: "pointer",
                        color: "#00a013",
                        fontSize: "28px",
                      }}
                    />
                  </Component_GsapSvgIcon>
                )}
              </FormLabel>
              <Input
                accept="image/*,video/*"
                type="file"
                multiple
                height={"10px"}
                color="var(--circle-text)"
                style={{ display: "none" }}
                placeholder="Your image..."
                name="image"
                onChange={handleChange}
              />
            </FormControl>
            {!threadId && (
              <IconButton
                aria-label={t("addPoll")}
                icon={
                  <Component_GsapSvgIcon active={showPoll} triggerKey={showPoll}>
                    <MdPoll size={24} />
                  </Component_GsapSvgIcon>
                }
                variant="ghost"
                color={showPoll ? "#04a51e" : "#00a013"}
                onClick={() => setShowPoll((prev) => !prev)}
                mr={2}
              />
            )}
            <FormControl
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <Button
                type="submit"
                bg="#00a013"
                borderRadius="30px"
                width={"100%"}
                color="white"
                size={{ base: "sm", md: "md" }}
                isDisabled={loading || uploadProgress !== null}
                _hover={{ bg: "#028311" }}
              >
                {loading || uploadProgress !== null ? (
                  <HashLoader color={"#fff"} loading={loading} size={24} />
                ) : (
                  t("postNow")
                )}
              </Button>
            </FormControl>
          </Flex>
          </Flex>
          {uploadProgress !== null && (
            <Box mb={3}>
              <Flex justify="space-between" fontSize="xs" color="gray.400" mb={1}>
                <Text>
                  {uploadProgress >= 100
                    ? t("processingMedia")
                    : t("uploadingMedia")}
                </Text>
                <Text fontWeight="bold" color="#04a51e">
                  {uploadProgress}%
                </Text>
              </Flex>
              <Progress
                value={uploadProgress}
                size="xs"
                colorScheme="green"
                borderRadius="full"
                hasStripe
                isAnimated
              />
            </Box>
          )}
          {mediaPreviews.length > 0 && (
            <Flex gap={2} flexWrap="wrap" mb={2}>
              {mediaPreviews.map((m, idx) => (
                <Box key={idx} position="relative" display="inline-block">
                  {m.isVideo ? (
                    <Box
                      as="video"
                      src={m.url}
                      controls
                      maxH="180px"
                      borderRadius="8px"
                      bg="black"
                    />
                  ) : (
                    <Image
                      src={m.url}
                      alt={m.name}
                      maxH="140px"
                      borderRadius="8px"
                      objectFit="cover"
                    />
                  )}
                  <IconButton
                    aria-label={`Remove ${m.name}`}
                    icon={<FiX size={12} />}
                    size="xs"
                    borderRadius="full"
                    position="absolute"
                    top={1}
                    right={1}
                    bg="blackAlpha.700"
                    color="white"
                    _hover={{ bg: "red.500" }}
                    onClick={() => removeMediaAt(idx)}
                  />
                </Box>
              ))}
            </Flex>
          )}
          {!threadId && showPoll && (
            <Box
              mt={2}
              mb={3}
              p={3}
              borderRadius="12px"
              border="1px solid var(--circle-border)"
              bg="var(--circle-card)"
            >
              <Flex justify="space-between" align="center" mb={2}>
                <Text fontSize="xs" fontWeight="bold" color="var(--circle-text)">
                  {t("addPoll")}
                </Text>
                <IconButton
                  aria-label={t("removePoll")}
                  icon={<FiX size={14} />}
                  size="xs"
                  variant="ghost"
                  color="gray.400"
                  onClick={() => {
                    setShowPoll(false);
                    setPollOptions(["", ""]);
                  }}
                />
              </Flex>
              <Flex flexDir="column" gap={2}>
                {pollOptions.map((opt, idx) => (
                  <Flex key={idx} gap={2} align="center">
                    <Input
                      size="sm"
                      placeholder={`${t("pollOptionPlaceholder")} ${idx + 1}`}
                      bg="var(--circle-input)"
                      border="none"
                      color="var(--circle-text)"
                      value={opt}
                      onChange={(e) => {
                        const next = [...pollOptions];
                        next[idx] = e.target.value;
                        setPollOptions(next);
                      }}
                    />
                    {pollOptions.length > 2 && (
                      <IconButton
                        aria-label="Remove option"
                        icon={<FiX size={14} />}
                        size="xs"
                        variant="ghost"
                        color="red.400"
                        onClick={() =>
                          setPollOptions(pollOptions.filter((_, i) => i !== idx))
                        }
                      />
                    )}
                  </Flex>
                ))}
              </Flex>
              <Flex justify="space-between" align="center" mt={2.5} gap={2} flexWrap="wrap">
                {pollOptions.length < 4 ? (
                  <Button
                    size="xs"
                    leftIcon={<FiPlus />}
                    variant="ghost"
                    color="#04a51e"
                    onClick={() => setPollOptions([...pollOptions, ""])}
                  >
                    {t("addOption")}
                  </Button>
                ) : (
                  <Box />
                )}
                <Flex align="center" gap={2}>
                  <Text fontSize="xs" color="gray.400">
                    {t("pollDuration")}:
                  </Text>
                  <Select
                    size="xs"
                    w="110px"
                    bg="var(--circle-input)"
                    border="none"
                    color="var(--circle-text)"
                    value={pollDurationHours}
                    onChange={(e) => setPollDurationHours(Number(e.target.value))}
                  >
                    <option value={1} style={{ color: "#000" }}>{t("poll1Hour")}</option>
                    <option value={6} style={{ color: "#000" }}>{t("poll6Hours")}</option>
                    <option value={24} style={{ color: "#000" }}>{t("poll24Hours")}</option>
                    <option value={72} style={{ color: "#000" }}>{t("poll3Days")}</option>
                    <option value={168} style={{ color: "#000" }}>{t("poll7Days")}</option>
                  </Select>
                </Flex>
              </Flex>
            </Box>
          )}
        </form>
      </Flex>
    </>
  );
};

export default Component_ThreadPost;

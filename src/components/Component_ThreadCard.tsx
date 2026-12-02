import { IThread } from "@/type/app";
import {
  Avatar,
  Box,
  Flex,
  IconButton,
  Image,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Text,
  useBreakpointValue,
  useDisclosure,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import Component_LikeButton from "./Buttons/Component_LikeButton";
import Component_BookmarkButton from "./Buttons/Component_BookmarkButton";
import Component_RepostButton from "./Buttons/Component_RepostButton";
import Component_PinButton from "./Buttons/Component_PinButton";
import { FaRetweet } from "react-icons/fa";
import { BsPinAngleFill, BsThreeDotsVertical } from "react-icons/bs";
import { MdBlock, MdFlag, MdVolumeOff } from "react-icons/md";
import { useLanguage } from "@/libs/i18n/LanguageContext";
import Component_RichThreadText from "./Component_RichThreadText";
import Component_PollCard from "./Component_PollCard";
import Component_LinkPreview from "./Component_LinkPreview";
import { extractFirstUrl } from "@/libs/api/call/linkPreview";
import { isVideoUrl } from "@/libs/media";
import { RootState, useAppDispatch, useAppSelector } from "@/store";
import Modal_DeleteThread from "./Modals/Modal_DeleteThread";
import Modal_EditThread from "./Modals/Modal_EditThread";
import Modal_ImageLightbox from "./Modals/Modal_ImageLightbox";
import Modal_ReportThread from "./Modals/Modal_ReportThread";
import { toggleBlockUser, toggleMuteUser } from "@/libs/api/call/moderation";
import { toast } from "react-toastify";
import { formatDistanceToNow } from "date-fns";
import { TfiCommentAlt } from "react-icons/tfi";
import { getThreads } from "@/libs/api/call/thread";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getThreadByIdAsync, getThreadReplyAsync } from "@/store/async/thread";

interface IThreadCardProps {
  thread: IThread;
  isProfile: boolean;
  userId: number;
  isReply: boolean;
  callback?: () => void;
}

const Component_ThreadCard: React.FC<IThreadCardProps> = ({
  thread,
  isProfile,
  userId,
  isReply,
  callback,
}) => {
  const profile = useAppSelector((state: RootState) => state.auth.user);
  const myId = profile?.userId;

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const {
    isOpen: isReportOpen,
    onOpen: onReportOpen,
    onClose: onReportClose,
  } = useDisclosure();
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean;
    images: string[];
    index: number;
  }>({ isOpen: false, images: [], index: 0 });

  const isPureRepost = Boolean(thread.repostOf && !thread.content);
  const displayThread = isPureRepost && thread.repostOf ? thread.repostOf : thread;

  async function getThreadFunc() {
    try {
      await queryClient.invalidateQueries({ queryKey: ["threads"] });
      await queryClient.invalidateQueries({ queryKey: ["replies"] });
      await getThreads();
      if (callback) {
        callback();
      }
    } catch (error) {
      console.log(error);
    }
  }

  function threadDetailFunc() {
    if (!isReply) {
      navigate(`../detail/${displayThread.id}`);
    }
  }

  function threadAuthorDetailFunc() {
    if (!isReply) {
      navigate(`../profile/${displayThread.author?.id ?? userId}`);
    }
  }

  useEffect(() => {
    if (thread.id) {
      dispatch(getThreadByIdAsync(Number(thread.id)));
      dispatch(getThreadReplyAsync(Number(thread.id)));
    }
  }, [dispatch, thread.id]);

  const height = useBreakpointValue({ base: "36px", md: "40px", lg: "42px" });
  const width = useBreakpointValue({ base: "36px", md: "40px", lg: "42px" });
  const padding = useBreakpointValue({ base: "12px", md: "14px", lg: "16px" });
  const marginRight = useBreakpointValue({
    base: "12px",
    md: "16px",
    lg: "20px",
  });

  return (
    <Flex
      borderBottom={"1px solid var(--circle-border)"}
      width="100%"
      color={"var(--circle-text)"}
      style={{ padding, zIndex: -1 }}
    >
      <Avatar
        src={
          displayThread.author?.profile?.avatar
            ? displayThread.author?.profile?.avatar
            : "https://www.iprcenter.gov/image-repository/blank-profile-picture.png/@@images/image.png"
        }
        objectFit={"cover"}
        borderRadius={"full"}
        cursor={isReply ? "default" : "pointer"}
        onClick={threadAuthorDetailFunc}
        style={{ height, width, marginRight }}
        sx={{zIndex: 0}}
      />
      <Box width={"100%"}>
        {isProfile && displayThread.isPinned && (
          <Flex alignItems="center" gap={1.5} color="#04a51e" fontSize="xs" mb={1}>
            <BsPinAngleFill />
            <Text fontWeight="semibold">{t("pinnedThread")}</Text>
          </Flex>
        )}
        {isPureRepost && (
          <Flex alignItems="center" gap={1.5} color="gray.400" fontSize="xs" mb={1}>
            <FaRetweet color="#04a51e" />
            <Text fontWeight="semibold">{thread.author?.fullname} reposted</Text>
          </Flex>
        )}
        <Flex alignItems={"center"} justifyContent="space-between">
          <Flex
            cursor={isReply ? "default" : "pointer"}
            onClick={threadAuthorDetailFunc}
          >
            <Flex flexDir={{ base: "column", md: "row" }}>
              <Text
                fontWeight="semibold"
                fontSize={{ base: "15px", md: "16px", lg: "16px" }}
              >
                {displayThread.author?.fullname}
              </Text>
              <Flex>
                <Text
                  ms={{ base: 0, md: "2" }}
                  color="grey"
                  fontSize={{ base: "15px", md: "16px" }}
                >
                  @{displayThread.author?.username}
                </Text>
                <Text
                  ms="2"
                  color="grey"
                  fontSize={{ base: "15px", md: "16px", }}
                >
                  •{" "}
                  {displayThread.create
                    ? formatDistanceToNow(new Date(displayThread.create), {
                        addSuffix: false,
                      }).replace("about", "")
                    : ""}
                  {displayThread.isEdited ? " • Edited" : ""}
                </Text>
              </Flex>
            </Flex>
          </Flex>
          <Flex alignItems="center" gap={3}>
            {thread.userId === myId && !isReply && !isPureRepost ? (
              <Component_PinButton
                threadId={thread.id}
                isPinned={Boolean(thread.isPinned)}
                callback={getThreadFunc}
              />
            ) : null}
            {thread.userId === myId ? (
              <Modal_EditThread
                threadId={thread.id}
                initialContent={thread.content || ""}
                callback={getThreadFunc}
              />
            ) : null}
            {thread.userId === myId ? (
              <Modal_DeleteThread
                threadId={thread.id}
                callback={getThreadFunc}
              />
            ) : myId && displayThread.userId && displayThread.userId !== myId ? (
              <Box onClick={(e) => e.stopPropagation()}>
                <Menu>
                  <MenuButton
                    as={IconButton}
                    aria-label="Thread moderation options"
                    icon={<BsThreeDotsVertical size={15} />}
                    size="xs"
                    variant="ghost"
                    color="gray.400"
                    _hover={{ color: "var(--circle-text)" }}
                  />
                  <MenuList
                    bg="var(--circle-card)"
                    borderColor="var(--circle-border)"
                    minW="170px"
                  >
                    <MenuItem
                      bg="var(--circle-card)"
                      color="var(--circle-text)"
                      _hover={{ bg: "var(--circle-input)" }}
                      icon={<MdVolumeOff size={16} />}
                      onClick={async () => {
                        try {
                          const res = await toggleMuteUser(
                            displayThread.userId as number
                          );
                          toast.success(
                            res.data.data.muted
                              ? t("userMutedMsg")
                              : t("userUnmutedMsg")
                          );
                          await queryClient.invalidateQueries({
                            queryKey: ["threads"],
                          });
                        } catch {
                          toast.error(t("toastMuteFailed"));
                        }
                      }}
                    >
                      {t("muteUser")} @{displayThread.author?.username}
                    </MenuItem>
                    <MenuItem
                      bg="var(--circle-card)"
                      color="red.400"
                      _hover={{ bg: "var(--circle-input)" }}
                      icon={<MdBlock size={16} />}
                      onClick={async () => {
                        try {
                          const res = await toggleBlockUser(
                            displayThread.userId as number
                          );
                          toast.success(
                            res.data.data.blocked
                              ? t("userBlockedMsg")
                              : t("userUnblockedMsg")
                          );
                          await queryClient.invalidateQueries({
                            queryKey: ["threads"],
                          });
                        } catch {
                          toast.error(t("toastBlockFailed"));
                        }
                      }}
                    >
                      {t("blockUser")} @{displayThread.author?.username}
                    </MenuItem>
                    {displayThread.id && (
                      <MenuItem
                        bg="var(--circle-card)"
                        color="orange.300"
                        _hover={{ bg: "var(--circle-input)" }}
                        icon={<MdFlag size={16} />}
                        onClick={onReportOpen}
                      >
                        {t("reportThreadTitle")}
                      </MenuItem>
                    )}
                  </MenuList>
                </Menu>
              </Box>
            ) : null}
          </Flex>
        </Flex>
        <Box onClick={threadDetailFunc}>
          <Text
            mb={0}
            cursor={isReply ? "default" : "pointer"}
            fontSize={{ base: "14px", md: "15px" }}
          >
            <Component_RichThreadText content={displayThread.content} />
          </Text>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "auto auto",
              gap: "12px",
              margin: "6px 0",
            }}
          >
            {displayThread.image &&
              displayThread.image.map((image, index: number) =>
                isVideoUrl(image.image) ? (
                  <Box
                    key={index}
                    as="video"
                    src={image.image}
                    controls
                    playsInline
                    preload="metadata"
                    maxHeight="360px"
                    width="100%"
                    borderRadius="8px"
                    bg="black"
                    onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  />
                ) : (
                  <Image
                    key={index}
                    src={image.image}
                    alt="image not found!"
                    cursor={"pointer"}
                    maxHeight={"300px"}
                    objectFit={"contain"}
                    borderRadius="8px"
                    onClick={(e) => {
                      e.stopPropagation();
                      const onlyImages = (displayThread.image || [])
                        .map((img) => img.image)
                        .filter(
                          (src): src is string =>
                            Boolean(src) && !isVideoUrl(src)
                        );
                      const imgIdx = onlyImages.indexOf(image.image || "");
                      setLightboxState({
                        isOpen: true,
                        images: onlyImages,
                        index: imgIdx >= 0 ? imgIdx : 0,
                      });
                    }}
                  />
                )
              )}
          </div>
          {displayThread.poll && <Component_PollCard poll={displayThread.poll} />}
          {!displayThread.poll && extractFirstUrl(displayThread.content) && (
            <Component_LinkPreview
              url={extractFirstUrl(displayThread.content) as string}
            />
          )}
          {!isPureRepost && thread.repostOf && (
            <Box
              mt={2}
              mb={2}
              p={3}
              borderRadius="10px"
              border="1px solid var(--circle-border)"
              bg="var(--circle-card)"
              cursor="pointer"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`../detail/${thread.repostOf?.id}`);
              }}
            >
              <Flex alignItems="center" gap={2} mb={1}>
                <Avatar
                  size="xs"
                  src={thread.repostOf.author?.profile?.avatar || ""}
                  name={thread.repostOf.author?.fullname}
                />
                <Text fontSize="xs" fontWeight="bold" color="var(--circle-text)">
                  {thread.repostOf.author?.fullname}
                </Text>
                <Text fontSize="xs" color="gray.400">
                  @{thread.repostOf.author?.username}
                </Text>
              </Flex>
              {thread.repostOf.content && (
                <Text fontSize="sm" color="var(--circle-text)">
                  <Component_RichThreadText content={thread.repostOf.content} />
                </Text>
              )}
              {thread.repostOf.image && thread.repostOf.image.length > 0 && (
                isVideoUrl(thread.repostOf.image[0].image) ? (
                  <Box
                    as="video"
                    src={thread.repostOf.image[0].image}
                    controls
                    playsInline
                    preload="metadata"
                    mt={2}
                    maxHeight="240px"
                    width="100%"
                    borderRadius="8px"
                    bg="black"
                    onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  />
                ) : (
                  <Image
                    src={thread.repostOf.image[0].image}
                    mt={2}
                    maxHeight="200px"
                    objectFit="contain"
                    borderRadius="8px"
                    cursor="pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxState({
                        isOpen: true,
                        images: (thread.repostOf?.image || [])
                          .map((img) => img.image)
                          .filter(
                            (src): src is string =>
                              Boolean(src) && !isVideoUrl(src)
                          ),
                        index: 0,
                      });
                    }}
                  />
                )
              )}
            </Box>
          )}
        </Box>
        <Flex gap={6} marginTop={"0"}>
          <Flex gap={2} alignItems="center" cursor={"pointer"}>
            <Component_LikeButton
              threadId={displayThread.id as number}
              callback={getThreadFunc}
            />
            <Text color="#858585">{displayThread._count?.like}</Text>
          </Flex>
          {isReply ? null : (
            <>
              <Flex
                gap={2}
                alignItems="center"
                cursor={"pointer"}
                onClick={() => navigate(`../detail/${displayThread.id}`)}
              >
                <TfiCommentAlt style={{ fontSize: "18px", color: "gray" }} />
                <Text color="#858585">{displayThread._count?.replies} Reply</Text>
              </Flex>
              {displayThread.id ? (
                <Component_RepostButton
                  thread={displayThread}
                  callback={getThreadFunc}
                />
              ) : null}
              {displayThread.id ? (
                <Component_BookmarkButton threadId={displayThread.id as number} />
              ) : null}
            </>
          )}
        </Flex>
      </Box>
      {displayThread.id && (
        <Modal_ReportThread
          threadId={displayThread.id}
          isOpen={isReportOpen}
          onClose={onReportClose}
        />
      )}
      <Modal_ImageLightbox
        isOpen={lightboxState.isOpen}
        images={lightboxState.images}
        initialIndex={lightboxState.index}
        onClose={() =>
          setLightboxState((prev) => ({ ...prev, isOpen: false }))
        }
      />
    </Flex>
  );
};

export default Component_ThreadCard;

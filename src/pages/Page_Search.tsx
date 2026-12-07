import SearchIcon from "@/assets/iconsSvg/SearchIcon";
import {
  Box,
  Flex,
  Heading,
  Input,
  InputGroup,
  InputLeftElement,
  Tab,
  TabList,
  Tabs,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useCallback, useEffect, useState } from "react";
import { searchUsers } from "@/libs/api/call/user";
import { searchThreads } from "@/libs/api/call/thread";
import Component_UserCard from "@/components/Component_UserCard";
import Component_ThreadCard from "@/components/Component_ThreadCard";
import Component_ThreadSkeleton from "@/components/Skeletons/Component_ThreadSkeleton";
import Component_UserListSkeleton from "@/components/Skeletons/Component_UserListSkeleton";
import { IThread, IUser } from "@/type/app";
import nav from "../../src/css/home.module.css";
import { useAppSelector } from "@/store";
import { useLanguage } from "@/libs/i18n/LanguageContext";

type SearchTab = "users" | "threads" | "media" | "videos";

const Page_Search = () => {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<SearchTab>("users");
  const [users, setUsers] = useState<IUser[]>([]);
  const [threads, setThreads] = useState<IThread[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchStatus, setSearchStatus] = useState("");
  const { user: loginUser } = useAppSelector((state) => state.auth);
  const { t } = useLanguage();

  const isLargeScreen = useBreakpointValue({
    base: false,
    md: true,
    lg: true,
  });

  const executeSearch = useCallback(async (
    searchQuery: string,
    tab: SearchTab,
    isCancelled?: () => boolean
  ) => {
    const trimmed = searchQuery.trim();

    if (tab === "users") {
      if (!trimmed) {
        setUsers([]);
        setSearchStatus(t("searchPromptUsers"));
        return;
      }
      setLoading(true);
      setUsers([]);
      setSearchStatus("");
      try {
        const foundUsers = await searchUsers(trimmed);
        if (isCancelled?.()) return;
        const tempUsers: IUser[] = foundUsers.data?.data ?? [];
        const filteredUsers: IUser[] = loginUser
          ? tempUsers.filter((usr) => usr.id !== loginUser.id)
          : tempUsers;
        setUsers(filteredUsers);
        setSearchStatus(
          filteredUsers.length === 0
            ? `${t("searchUserNotFound")} "${trimmed}"${t("notFoundSuffix") ? ` ${t("notFoundSuffix")}` : "."}`
            : ""
        );
      } catch (error) {
        console.error("Error searching users:", error);
        if (!isCancelled?.()) {
          setUsers([]);
          setSearchStatus(t("searchUsersFailed"));
        }
      } finally {
        if (!isCancelled?.()) setLoading(false);
      }
      return;
    }

    if (!trimmed && tab === "threads") {
      setThreads([]);
      setSearchStatus(t("searchPromptThreads"));
      return;
    }

    setLoading(true);
    setThreads([]);
    setSearchStatus("");
    try {
      const response = await searchThreads(
        trimmed,
        tab === "media",
        tab === "videos"
      );
      if (isCancelled?.()) return;
      const foundThreads: IThread[] = response.data?.data ?? [];
      setThreads(foundThreads);
      const suffix = t("notFoundSuffix") ? ` ${t("notFoundSuffix")}` : ".";
      setSearchStatus(
        foundThreads.length === 0
          ? tab === "videos"
            ? trimmed
              ? `${t("searchVideoNotFound")} "${trimmed}"${suffix}`
              : t("noVideoThreads")
            : tab === "media"
            ? trimmed
              ? `${t("searchMediaNotFound")} "${trimmed}"${suffix}`
              : t("noMediaThreads")
            : `${t("searchThreadNotFound")} "${trimmed}"${suffix}`
          : ""
      );
    } catch (error) {
      console.error("Error searching threads:", error);
      if (!isCancelled?.()) {
        setThreads([]);
        setSearchStatus(t("searchThreadsFailed"));
      }
    } finally {
      if (!isCancelled?.()) setLoading(false);
    }
  }, [loginUser, t]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      executeSearch(query, activeTab, () => cancelled);
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, activeTab, executeSearch]);

  return (
    <Box minHeight={"100vh"} bg={"brand.900"}>
      <div className={nav.navv}>
        <Box padding={isLargeScreen ? "24px 0 0" : "16px 0 0"} bg="var(--circle-bg)">
          <Box px={4}>
            <Heading
              color="var(--circle-text)"
              fontSize={isLargeScreen ? "22px" : "18px"}
              marginTop="8px"
              marginBottom="12px"
              fontWeight="semibold"
              textAlign={isLargeScreen ? "left" : "center"}
            >
              {t("searchTitle")}
            </Heading>
            <InputGroup marginBottom={"16px"}>
              <InputLeftElement pointerEvents="none" paddingLeft="12px">
                <SearchIcon />
              </InputLeftElement>
              <Input
                type="text"
                placeholder={
                  activeTab === "users"
                    ? t("searchUsersPlaceholder")
                    : activeTab === "threads"
                    ? t("searchThreadsPlaceholder")
                    : activeTab === "videos"
                    ? t("searchVideosPlaceholder")
                    : t("searchMediaPlaceholder")
                }
                color={"var(--circle-text)"}
                borderRadius={"24px"}
                border={"none"}
                bg={"var(--circle-input)"}
                paddingLeft="48px"
                focusBorderColor={"transparent"}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </InputGroup>
          </Box>

          <Tabs
            index={
              activeTab === "users"
                ? 0
                : activeTab === "threads"
                ? 1
                : activeTab === "media"
                ? 2
                : 3
            }
            onChange={(index) =>
              setActiveTab(
                index === 0
                  ? "users"
                  : index === 1
                  ? "threads"
                  : index === 2
                  ? "media"
                  : "videos"
              )
            }
            variant="unstyled"
            width="100%"
            color="var(--circle-text)"
          >
            <TabList borderBottom="1px solid var(--circle-border)" mb={0}>
              <Tab
                width="25%"
                fontWeight="bold"
                fontSize="14px"
                py={3}
                color="gray.400"
                borderBottom="3px solid transparent"
                _selected={{ color: "var(--circle-text)",
                  borderBottom: "3px solid #04a51e",
                }}
              >
                {t("users")}
              </Tab>
              <Tab
                width="25%"
                fontWeight="bold"
                fontSize="14px"
                py={3}
                color="gray.400"
                borderBottom="3px solid transparent"
                _selected={{ color: "var(--circle-text)",
                  borderBottom: "3px solid #04a51e",
                }}
              >
                {t("threads")}
              </Tab>
              <Tab
                width="25%"
                fontWeight="bold"
                fontSize="14px"
                py={3}
                color="gray.400"
                borderBottom="3px solid transparent"
                _selected={{ color: "var(--circle-text)",
                  borderBottom: "3px solid #04a51e",
                }}
              >
                {t("media")}
              </Tab>
              <Tab
                width="25%"
                fontWeight="bold"
                fontSize="14px"
                py={3}
                color="gray.400"
                borderBottom="3px solid transparent"
                _selected={{
                  color: "var(--circle-text)",
                  borderBottom: "3px solid #04a51e",
                }}
              >
                {t("videosTab")}
              </Tab>
            </TabList>
          </Tabs>
        </Box>
      </div>

      {loading ? (
        activeTab === "users" ? (
          <Component_UserListSkeleton count={5} />
        ) : (
          <Component_ThreadSkeleton count={4} />
        )
      ) : (
        <Box>
          {searchStatus && (
            <Flex justifyContent="center" alignItems="center" py={12} px={4}>
              <Text color="gray.400" fontSize="sm" textAlign="center">
                {searchStatus}
              </Text>
            </Flex>
          )}

          {activeTab === "users" ? (
            <Box px={4} py={2}>
              {users.map((user, index) => (
                <Component_UserCard
                  key={user.id ?? index}
                  fullname={user.fullname}
                  username={user.username}
                  avatar={user.profile?.avatar || ""}
                  followingId={user.id}
                />
              ))}
            </Box>
          ) : (
            threads.map((thread) => (
              <Component_ThreadCard
                key={thread.id}
                thread={thread}
                isProfile={false}
                userId={thread.userId as number}
                isReply={false}
                callback={() => executeSearch(query, activeTab)}
              />
            ))
          )}
        </Box>
      )}
    </Box>
  );
};

export default Page_Search;

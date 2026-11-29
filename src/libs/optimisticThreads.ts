import { QueryClient, QueryKey } from "@tanstack/react-query";
import { IThread } from "@/type/app";

interface ThreadPage {
  data?: IThread[];
  [key: string]: unknown;
}

interface InfiniteThreadsData {
  pages?: ThreadPage[];
  pageParams?: unknown[];
}

export type ThreadQueriesSnapshot = Array<[QueryKey, unknown]>;

const updateThreadCount = (
  thread: IThread,
  targetThreadId: number,
  field: "like" | "reposts",
  delta: number
): IThread => {
  if (thread.id === targetThreadId) {
    const current = thread._count?.[field] ?? 0;
    return {
      ...thread,
      _count: {
        replies: thread._count?.replies ?? 0,
        like: thread._count?.like ?? 0,
        reposts: thread._count?.reposts ?? 0,
        [field]: Math.max(0, current + delta),
      },
    };
  }

  if (thread.repostOf && thread.repostOf.id === targetThreadId) {
    const current = thread.repostOf._count?.[field] ?? 0;
    return {
      ...thread,
      repostOf: {
        ...thread.repostOf,
        _count: {
          replies: thread.repostOf._count?.replies ?? 0,
          like: thread.repostOf._count?.like ?? 0,
          reposts: thread.repostOf._count?.reposts ?? 0,
          [field]: Math.max(0, current + delta),
        },
      },
    };
  }

  return thread;
};

export const optimisticallyAdjustThreadCount = async (
  queryClient: QueryClient,
  targetThreadId: number,
  field: "like" | "reposts",
  delta: number
): Promise<ThreadQueriesSnapshot> => {
  await queryClient.cancelQueries({ queryKey: ["threads"] });
  const snapshot = queryClient.getQueriesData({ queryKey: ["threads"] });

  queryClient.setQueriesData<InfiniteThreadsData>(
    { queryKey: ["threads"] },
    (oldData) => {
      if (!oldData?.pages) return oldData;
      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          data: page.data?.map((item) =>
            updateThreadCount(item, targetThreadId, field, delta)
          ),
        })),
      };
    }
  );

  return snapshot;
};

export const rollbackThreadQueries = (
  queryClient: QueryClient,
  snapshot?: ThreadQueriesSnapshot
) => {
  if (!snapshot) return;
  for (const [queryKey, data] of snapshot) {
    queryClient.setQueryData(queryKey, data);
  }
};

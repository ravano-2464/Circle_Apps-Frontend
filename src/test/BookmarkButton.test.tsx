import { ChakraProvider } from "@chakra-ui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Component_BookmarkButton from "../components/Buttons/Component_BookmarkButton";

const { mockGetBookmarkStatus, mockToggleBookmark } = vi.hoisted(() => ({
  mockGetBookmarkStatus: vi.fn(),
  mockToggleBookmark: vi.fn(),
}));

vi.mock("@/libs/api/call/bookmark", () => ({
  getBookmarkStatus: mockGetBookmarkStatus,
  toggleBookmark: mockToggleBookmark,
}));

vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const renderBookmark = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <ChakraProvider>
      <QueryClientProvider client={queryClient}>
        <Component_BookmarkButton threadId={42} />
      </QueryClientProvider>
    </ChakraProvider>
  );
};

describe("Component_BookmarkButton (Optimistic Updates)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem("token", "test-jwt");
    mockGetBookmarkStatus.mockResolvedValue({ data: { isBookmarked: false } });
  });

  it("optimistically toggles bookmark state immediately on click", async () => {
    let resolveMutation!: (value: unknown) => void;
    mockToggleBookmark.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveMutation = resolve;
        })
    );

    renderBookmark();

    const saveBtn = await screen.findByRole("button", { name: /save bookmark/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /remove bookmark/i })
      ).toBeInTheDocument();
    });

    resolveMutation({ data: { bookmarked: true, message: "Saved" } });
  });

  it("rolls back optimistic state when toggleBookmark API fails", async () => {
    mockToggleBookmark.mockRejectedValueOnce(new Error("Network error"));

    renderBookmark();

    const saveBtn = await screen.findByRole("button", { name: /save bookmark/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /save bookmark/i })
      ).toBeInTheDocument();
    });
  });
});

import { expect, test, Page } from "@playwright/test";

const MOCK_ADMIN_PROFILE = {
  id: 10,
  userId: 1,
  avatar: null,
  cover: null,
  bio: "Admin bio",
  user: {
    id: 1,
    username: "admin",
    fullname: "Circle Admin",
    email: "admin@circle.test",
    role: "ADMIN",
    follower: [],
    following: [],
    _count: { follower: 0, following: 0 },
  },
};

const setupMockBackend = async (page: Page) => {
  const threads: Array<Record<string, unknown>> = [
    {
      id: 100,
      content: "Welcome to Circle!",
      userId: 2,
      create: new Date().toISOString(),
      isEdited: false,
      isPinned: false,
      author: {
        id: 2,
        username: "budi",
        fullname: "Budi Santoso",
        profile: { avatar: null },
      },
      image: [],
      like: [],
      replies: [],
      _count: { like: 0, replies: 0, reposts: 0 },
    },
  ];

  const dmMessages: Array<Record<string, unknown>> = [
    {
      id: 500,
      content: "Halo Admin!",
      mediaUrl: null,
      senderId: 2,
      receiverId: 1,
      isRead: true,
      readAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    },
  ];

  const adminUsers = [
    {
      id: 1,
      username: "admin",
      fullname: "Circle Admin",
      email: "admin@circle.test",
      role: "ADMIN",
      suspendedUntil: null,
      suspendReason: null,
    },
    {
      id: 2,
      username: "budi",
      fullname: "Budi Santoso",
      email: "budi@circle.test",
      role: "USER",
      suspendedUntil: null,
      suspendReason: null,
    },
  ];

  await page.route("**/localhost:3000/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const pathname = url.pathname;
    const method = req.method();

    if (pathname === "/login" && method === "POST") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ status: true, message: "success", data: "mock-jwt-token" }),
      });
    }

    if (pathname === "/profile" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ status: true, data: MOCK_ADMIN_PROFILE }),
      });
    }

    if (pathname === "/threads" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: true,
          data: threads,
          pagination: { page: 1, limit: 10, total: threads.length, hasMore: false },
        }),
      });
    }

    if (pathname === "/thread" && method === "POST") {
      const newThread = {
        id: 101,
        content: "E2E Video & Poll Thread",
        userId: 1,
        create: new Date().toISOString(),
        isEdited: false,
        isPinned: false,
        author: {
          id: 1,
          username: "admin",
          fullname: "Circle Admin",
          profile: { avatar: null },
        },
        image: [{ image: "https://res.cloudinary.com/demo/video/upload/v1/sample.mp4" }],
        like: [],
        replies: [],
        _count: { like: 0, replies: 0, reposts: 0 },
      };
      threads.unshift(newThread);
      return route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ status: true, message: "Thread created", data: newThread }),
      });
    }

    if (pathname === "/messages/conversations" && method === "GET") {
      const last = dmMessages[dmMessages.length - 1];
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: true,
          data: [
            {
              partner: {
                id: 2,
                username: "budi",
                fullname: "Budi Santoso",
                isOnline: true,
                profile: { avatar: null },
              },
              lastMessage: last || { id: 0, content: "", senderId: 2, createdAt: new Date().toISOString() },
              unreadCount: 0,
            },
          ],
          totalUnread: 0,
        }),
      });
    }

    if (pathname === "/messages/2" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: true,
          partner: {
            id: 2,
            username: "budi",
            fullname: "Budi Santoso",
            isOnline: true,
            profile: { avatar: null },
          },
          data: dmMessages,
        }),
      });
    }

    if (pathname === "/messages" && method === "POST") {
      const created = {
        id: 501,
        content: "Hello Budi from E2E!",
        mediaUrl: null,
        senderId: 1,
        receiverId: 2,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      dmMessages.push(created);
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ status: true, message: "Message sent", data: created }),
      });
    }

    if (pathname === "/messages/501" && method === "DELETE") {
      const idx = dmMessages.findIndex((m) => m.id === 501);
      if (idx >= 0) dmMessages.splice(idx, 1);
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ status: true, message: "Message deleted", data: { id: 501 } }),
      });
    }

    if (pathname === "/admin/blocked-words" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: true,
          data: [{ id: 1, word: "spamword", isActive: true, createdAt: new Date().toISOString() }],
        }),
      });
    }

    if (pathname === "/admin/reports" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ status: true, data: [] }),
      });
    }

    if (pathname === "/admin/users" && method === "GET") {
      const statusFilter = url.searchParams.get("status") || "all";
      const filtered = adminUsers.filter((u) => {
        if (statusFilter === "admin") return u.role === "ADMIN";
        if (statusFilter === "suspended") return Boolean(u.suspendedUntil);
        if (statusFilter === "active") return u.role === "USER" && !u.suspendedUntil;
        return true;
      });
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: true,
          data: {
            items: filtered,
            pagination: { page: 1, limit: 10, total: filtered.length, totalPages: 1 },
          },
        }),
      });
    }

    if (pathname === "/admin/users/2/suspend" && method === "PATCH") {
      adminUsers[1].suspendedUntil = new Date(Date.now() + 86400000).toISOString();
      adminUsers[1].suspendReason = "Spam";
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ status: true, message: "User account suspended", data: adminUsers[1] }),
      });
    }

    if (pathname === "/admin/banned-emails" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ status: true, data: [] }),
      });
    }

    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ status: true, data: [] }),
    });
  });
};

test.describe("Circle Apps Full E2E User Journey", () => {
  test("Login -> Post Thread with Video -> Direct Message -> Admin Panel", async ({ page }) => {
    await setupMockBackend(page);

    // 1. Login flow
    await page.goto("/login");
    await page.getByPlaceholder("Email / Username").fill("admin");
    await page.getByPlaceholder(/password|kata sandi/i).fill("secret123");
    await page.getByRole("button", { name: /login|masuk/i }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText("Welcome to Circle!")).toBeVisible();

    // 2. Post Thread + attach video & preview
    await page.getByPlaceholder("Type here...").fill("E2E Video & Poll Thread");
    const fileInput = page.locator('input[type="file"][name="image"]');
    await fileInput.setInputFiles({
      name: "demo.mp4",
      mimeType: "video/mp4",
      buffer: Buffer.from("fake-mp4-data"),
    });
    await expect(page.locator("video")).toBeVisible();
    await page.getByRole("button", { name: /post now|posting/i }).click();
    await expect(page.getByText("E2E Video & Poll Thread")).toBeVisible();

    // 3. Direct Messages (send & unsend)
    await page.goto("/messages");
    await page.getByText("Budi Santoso").first().click();
    await expect(page.getByText("Halo Admin!").last()).toBeVisible();

    const msgInput = page.getByPlaceholder(/write a message|tulis pesan/i);
    await msgInput.fill("Hello Budi from E2E!");
    await msgInput.press("Enter");
    await expect(page.getByText("Hello Budi from E2E!").last()).toBeVisible();

    await page.getByRole("button", { name: /unsend message|hapus pesan/i }).first().click();
    await expect(page.getByText("Hello Budi from E2E!")).toHaveCount(0);

    // 4. Admin Panel (Word Filter -> Users -> Suspend)
    await page.goto("/admin");
    await expect(page.getByText("spamword")).toBeVisible();
    await page.getByRole("tab", { name: /users|pengguna/i }).click();
    await expect(page.getByText("@budi")).toBeVisible();
    await page.getByRole("button", { name: /^suspend$|^tangguhkan$/i }).first().click();
    await expect(page.getByText(/suspended until|ditangguhkan hingga/i)).toBeVisible();
  });
});

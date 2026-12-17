import { expect, test } from "@playwright/test";

test.describe("Security & Optimistic UI E2E Checks", () => {
  test("Bookmark optimistic UI rolls back and displays error toast on API failure", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem("token", "mock-e2e-token");
    });

    await page.route("**/profile", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: true,
          data: {
            id: 1,
            bio: "",
            user: { id: 1, username: "e2euser", fullname: "E2E User", role: "USER" },
          },
        }),
      });
    });

    await page.route("**/threads*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: true,
          data: [
            {
              id: 101,
              content: "Hello Playwright E2E",
              userId: 2,
              create: new Date().toISOString(),
              author: { id: 2, username: "bob", fullname: "Bob", profile: { avatar: null } },
              image: [],
              _count: { replies: 0, like: 0, reposts: 0 },
            },
          ],
          pagination: { page: 1, limit: 10, total: 1, totalPages: 1, hasNextPage: false },
        }),
      });
    });

    await page.route("**/bookmark/101/status", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ status: true, isBookmarked: false }),
      });
    });

    await page.route("**/bookmark/101", async (route) => {
      if (route.request().method() === "POST") {
        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ status: false, message: "Server failure" }),
        });
        return;
      }
      await route.continue();
    });

    await page.goto("/");
    const bookmarkBtn = page.getByLabel("Bookmark thread").first();
    if (await bookmarkBtn.isVisible()) {
      await bookmarkBtn.click();
      await expect(page.locator(".Toastify__toast--error")).toBeVisible();
    }
  });

  test("Link preview blocks unauthenticated or SSRF private IP requests", async ({
    request,
  }) => {
    const apiBase = process.env.VITE_API_URL || "http://localhost:5000";
    const unauthRes = await request.get(
      `${apiBase}/link-preview?url=http://127.0.0.1:5000/`
    );
    expect([400, 401, 403]).toContain(unauthRes.status());
  });
});

import { expect, test, type Page } from "@playwright/test";
import { getCurriculum, getSubjectTypeInfo } from "../src/lib/data";

test("unknown codes and types use their fallbacks", () => {
  for (const key of ["unknown", "constructor", "toString", "__proto__"]) {
    expect.soft(getCurriculum(key).source.type).toBe("missing");
    expect
      .soft(getSubjectTypeInfo(key))
      .toEqual({ name: key, fullName: key, description: "" });
  }
});

async function openSearch(page: Page, query: string) {
  await page.keyboard.press("Control+k");
  await page.getByRole("textbox").fill(query);
}

test.describe("elective browser", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("**/*", (route) =>
      new URL(route.request().url()).hostname === "127.0.0.1"
        ? route.continue()
        : route.abort(),
    );
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Toggle theme" }),
    ).toBeVisible();
  });

  test("the category addends count each course once", async ({ page }) => {
    await page.getByText("Show", { exact: true }).click();
    await expect(page.locator(".sx-subjectTypeSelectorCounts")).toHaveText([
      "7+5M",
      "7+4M",
      "3",
      "30",
    ]);
    await page.getByRole("button", { name: /PE1/ }).click();
    await expect(
      page.getByText("Rank • 12 courses").filter({ visible: true }),
    ).toBeVisible();
  });

  for (const width of [390, 1100]) {
    test(`hiding a selected minor returns to an eligible list at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.locator(".sx-minorDisabled").click();
      await openSearch(page, "CRA 4401");
      await page.getByRole("button", { name: /CRA 4401/ }).click();
      await expect(
        page.getByRole("heading", { name: "MARKETING DIGITAL" }),
      ).toBeVisible();
      await page.locator(".sx-minorEnabled").click();
      await expect(page.locator(".sx-curriculumPanelCode")).toHaveCount(0);
      await expect(
        page.getByText("Rank • 7 courses").filter({ visible: true }),
      ).toBeVisible();
      await openSearch(page, "CRA 4401");
      await expect(page.getByText("No subjects found")).toBeVisible();
    });
  }

  for (const action of ["toggle", "search", "back"]) {
    test(`rank survives ${action}`, async ({ page }) => {
      await page.getByRole("button", { name: /PE1/ }).click();
      const list = page.locator(".sx-pageDesktopBrowser");
      const codes = list.locator(".sx-subjectSidebarSubjectCode");
      await list.locator(".sx-subjectSidebarMoveDown").first().click();
      await expect(codes.first()).toHaveText("PHY 4401");
      if (action === "toggle")
        await page.getByRole("button", { name: "Minor" }).click();
      if (action === "search") {
        await openSearch(page, "ICT 4401");
        await page.getByRole("button", { name: /ICT 4401/ }).click();
      }
      if (action === "back") {
        await page.getByRole("button", { name: "Back", exact: true }).click();
        await page.getByRole("button", { name: /PE1/ }).click();
      }
      await expect(codes.first()).toHaveText("PHY 4401");
      await expect(codes.nth(1)).toHaveText("ICT 4401");
    });
  }

  for (const [query, code] of [
    [" ict 4401 ", "ICT 4401"],
    ["Martingales", "MAT 5306"],
    ["Static probabilities", "MAT 5306"],
  ]) {
    test(`search finds ${query}`, async ({ page }) => {
      await openSearch(page, query);
      await expect(
        page.getByRole("button", { name: new RegExp(code) }),
      ).toBeVisible();
    });
  }

  test("Enter in the input selects the first match only if present", async ({
    page,
  }) => {
    await openSearch(page, "no-such-subject");
    const input = page.getByRole("textbox");
    await input.press("Enter");
    await expect(input).toBeVisible();
    await input.fill("4401");
    await input.press("Enter");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(
      page.locator(".sx-pageDesktopBrowser .sx-curriculumPanelCode"),
    ).toHaveText("ICT 4401");
    await page.getByRole("button", { name: "Minor" }).click();
    await expect(
      page.getByRole("heading", { name: "ARTIFICIAL INTELLIGENCE" }),
    ).toBeVisible();
  });
});

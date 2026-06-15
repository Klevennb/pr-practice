import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => indexedDB.deleteDatabase("pr-review-practice"));
  await page.reload();
});

test("skips the optional tutorial", async ({ page }) => {
  await expect(page.getByText("Learn the review workflow")).toBeVisible();
  await page.getByRole("button", { name: "Start tutorial" }).click();
  await page.getByRole("button", { name: "Skip tutorial" }).click();
  await expect(page.getByText("Learn the review workflow")).not.toBeVisible();
});

test("exits and resumes an in-progress tutorial", async ({ page }) => {
  await page.getByRole("button", { name: "Start tutorial" }).click();
  await page.getByRole("button", { name: "Begin walkthrough" }).click();
  await expect(page.getByRole("heading", { name: "Start with the diff" })).toBeVisible();
  await page.getByRole("button", { name: "Exit" }).click();
  await expect(page.getByText("Continue your Review Lab walkthrough")).toBeVisible();
  await page.getByRole("button", { name: "Resume tutorial" }).click();
  await expect(page.getByRole("heading", { name: "Start with the diff" })).toBeVisible();
});

test("completes the tutorial and opens the guide", async ({ page }) => {
  await page.getByRole("button", { name: "Start tutorial" }).click();
  await page.getByRole("button", { name: "Begin walkthrough" }).click();
  await expect(page.getByRole("heading", { name: "Start with the diff" })).toBeVisible();
  await page.getByRole("button", { name: "diff", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Check the full context" })).toBeVisible();
  await page.getByRole("button", { name: "file", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Use a hint deliberately" })).toBeVisible();
  await page.getByRole("button", { name: "Reveal hint" }).click();
  await expect(page.getByRole("heading", { name: "Anchor the finding" })).toBeVisible();
  await page.getByRole("button", { name: /2.*const total/ }).click();
  await expect(page.getByRole("heading", { name: "Classify the problem" })).toBeVisible();
  await page.getByLabel("Category").selectOption("Correctness");
  await expect(page.getByRole("heading", { name: "Explain your reasoning" })).toBeVisible();
  await page.getByRole("button", { name: "Continue without a note" }).click();
  await expect(page.getByRole("heading", { name: "Submit the finding" })).toBeVisible();
  await page.getByRole("button", { name: "Submit tutorial finding" }).click();
  await expect(page.getByRole("heading", { name: "Read the explanation" })).toBeVisible();
  await page.getByRole("button", { name: "Open feedback explanation" }).click();
  await page.getByRole("button", { name: "Explore the Issue Guide" }).click();
  await expect(page.getByRole("heading", { name: "Issue Guide" })).toBeVisible();
});

test("opens a direct guide URL and bookmarks it", async ({ page }) => {
  await page.goto("/guide/security/sql-injection");
  await expect(page.getByRole("heading", { name: "SQL built from user input" })).toBeVisible();
  await page.getByRole("button", { name: "Reveal diagnosis" }).click();
  await expect(page.getByRole("heading", { name: "Diagnosis and impact" })).toBeVisible();
  await page.getByRole("button", { name: "Bookmark" }).click();
  await page.goto("/");
  await expect(page.getByText("SQL built from user input")).toBeVisible();
});

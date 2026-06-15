import { expect, test } from "@playwright/test";

test("completes a review and reopens the immutable report from history", async ({ page }) => {
  await page.goto("/challenges");
  await page.getByRole("heading", { name: "Checkout hardening" }).isVisible();
  await page
    .locator("section")
    .filter({ hasText: "Checkout hardening" })
    .getByRole("button", { name: "Configure" })
    .click();
  await expect(page.getByRole("heading", { name: "Choose your review scope" })).toBeVisible();
  await page.getByRole("button", { name: "Start review" }).click();
  await expect(page.getByText("Correctness and the number of known issues")).toBeVisible();
  await page.getByRole("button", { name: "Submit review" }).click();
  await expect(page.getByText("Grade F - 0%")).toBeVisible();

  await page.getByRole("button", { name: "Review history" }).click();
  await expect(page.getByText("Checkout hardening")).toBeVisible();
  await page.getByRole("button", { name: "View report" }).click();
  await page.reload();
  await expect(page.getByText("Grade F - 0%")).toBeVisible();
});

test("submission clears the active review and abandonment cannot be undone by autosave", async ({
  page
}) => {
  await page.goto("/challenges/search-results-cache/setup");
  await page.getByRole("button", { name: "Start review" }).click();
  await page.getByRole("button", { name: "Submit review" }).click();
  await expect(page.getByText("Grade F - 0%")).toBeVisible();

  await page.getByRole("button", { name: "Next challenge" }).click();
  await page
    .locator("section")
    .filter({ hasText: "Profile endpoint cleanup" })
    .getByRole("button", { name: "Configure" })
    .click();

  await expect(page.getByRole("heading", { name: "Choose your review scope" })).toBeVisible();
  await expect(page.getByText("You already have an active review")).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Start review" })).toBeEnabled();

  await page.getByRole("button", { name: "Start review" }).click();
  await page.getByRole("link", { name: "Challenges" }).click();
  await page
    .locator("section")
    .filter({ hasText: "Activity polling" })
    .getByRole("button", { name: "Configure" })
    .click();
  await expect(page.getByRole("heading", { name: "Choose your review scope" })).toBeVisible();
  await expect(page.getByText("You already have an active review")).toBeVisible();
  await page.getByRole("button", { name: "Abandon review" }).click();

  await expect(page.getByText("You already have an active review")).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Start review" })).toBeEnabled();
  await page.waitForTimeout(400);
  await page.reload();
  await expect(page.getByText("You already have an active review")).not.toBeVisible();
});

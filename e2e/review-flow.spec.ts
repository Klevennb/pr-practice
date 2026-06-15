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

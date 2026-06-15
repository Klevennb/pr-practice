import { expect, test } from "@playwright/test";

test("tutorial code panes contain long lines without overlapping", async ({ page }) => {
  await page.setViewportSize({ width: 1365, height: 768 });
  await page.goto("/tutorial");

  const area = page.getByTestId("tutorial-code-area");
  const before = page.getByTestId("tutorial-code-pane-before");
  const after = page.getByTestId("tutorial-code-pane-after");

  await expect(area).toBeVisible();
  const [areaBox, beforeBox, afterBox] = await Promise.all([
    area.boundingBox(),
    before.boundingBox(),
    after.boundingBox()
  ]);

  expect(areaBox).not.toBeNull();
  expect(beforeBox).not.toBeNull();
  expect(afterBox).not.toBeNull();
  expect(beforeBox!.x + beforeBox!.width).toBeLessThanOrEqual(afterBox!.x + 1);
  expect(afterBox!.x + afterBox!.width).toBeLessThanOrEqual(areaBox!.x + areaBox!.width + 1);

  const overflowModes = await before.evaluate((element) => ({
    overflowX: getComputedStyle(element).overflowX,
    scrollable: element.scrollWidth > element.clientWidth
  }));
  expect(overflowModes.overflowX).toBe("auto");
  expect(overflowModes.scrollable).toBe(true);
});

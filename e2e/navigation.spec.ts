import { test, expect } from "@playwright/test";
test("homepage renders and links to live scores", async ({page}) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("heading",{name:"Every match. Every moment."})).toBeVisible();
  await page.getByRole("link",{name:"Live scores"}).first().click();
  await expect(page).toHaveURL(/\/en\/live$/);
});
test("Arabic locale renders RTL", async ({page}) => {
  await page.goto("/ar");
  await expect(page.locator(".site-shell")).toHaveAttribute("dir","rtl");
});

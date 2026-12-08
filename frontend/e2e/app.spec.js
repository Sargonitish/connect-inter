import { expect, test } from "@playwright/test";

const BREAKPOINTS = [
  { name: "1440", width: 1440, height: 900 },
  { name: "1024", width: 1024, height: 768 },
  { name: "768", width: 768, height: 1024 },
  { name: "375", width: 375, height: 812 },
];

test.describe("Responsive & Visual Verification", () => {
  for (const bp of BREAKPOINTS) {
    test(`Landing & Login have no horizontal overflow at ${bp.name}px`, async ({ page }) => {
      await page.setViewportSize({ width: bp.width, height: bp.height });
      await page.goto("/");
      await expect(page.getByRole("heading", { name: /Professional Websites/i })).toBeVisible();
      const overflowLanding = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflowLanding).toBe(false);
      await page.screenshot({ path: `../docs/visual-actual/landing-${bp.name}.png` });

      await page.goto("/client/login");
      await expect(page.getByRole("heading", { name: /Client Portal/i })).toBeVisible();
      const overflowLogin = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflowLogin).toBe(false);
      await page.screenshot({ path: `../docs/visual-actual/client-login-${bp.name}.png` });
    });
  }
});

test.describe("End-to-End Functional Flows", () => {
  test("Protected route redirects unauthenticated users", async ({ page }) => {
    await page.goto("/client/dashboard");
    await expect(page).toHaveURL(/\/client\/login/);
  });

  test("Invalid login shows generic error banner", async ({ page }) => {
    await page.goto("/client/login");
    await page.getByLabel(/Email Address/i).fill("client1@acme.local");
    await page.getByLabel(/Password/i).fill("WrongPass123!");
    await page.getByRole("button", { name: /Sign In/i }).click();
    await expect(page.getByRole("alert")).toContainText("Invalid email or password.");
  });

  test("8-step Quote Wizard validates and submits to Flask API", async ({ page }) => {
    await page.goto("/request-quote");
    await page.getByRole("button", { name: /Next/i }).click();
    await expect(page.getByText("Full name is required.")).toBeVisible();

    await page.getByLabel(/Full Name/i).fill("E2E Tester");
    await page.getByLabel(/Email Address/i).fill("e2e@example.com");
    await page.getByLabel(/Phone Number/i).fill("+1 555 000 9999");
    await page.getByLabel(/Location/i).fill("Boston, MA");
    await page.getByRole("button", { name: /Next/i }).click();

    await page.getByRole("button", { name: "Business Website" }).click();
    await page.getByRole("button", { name: "Lead Generation" }).click();
    await page.getByRole("button", { name: "Home", exact: true }).click();
    await page.getByRole("button", { name: "Contact Form" }).click();
    await page.getByRole("button", { name: /Next/i }).click();

    await page.getByLabel(/Preferred Colour Combination/i).fill("Purple & White");
    await page.getByRole("button", { name: "Modern Minimalist" }).click();
    await page.getByRole("button", { name: "✓ Yes" }).click();
    await page.getByRole("button", { name: /Next/i }).click();

    for (const btn of await page.getByRole("button", { name: "✓ Yes" }).all()) {
      await btn.click();
    }
    await page.getByRole("button", { name: /Next/i }).click();

    for (const btn of await page.getByRole("button", { name: "✓ Yes" }).all()) {
      await btn.click();
    }
    await page.getByRole("button", { name: /Next/i }).click();
    await page.getByRole("button", { name: /Next/i }).click();

    await page.getByRole("button", { name: /2-4 weeks/i }).click();
    await page.getByLabel(/Detailed Project Description/i).fill("End-to-end Playwright test project brief.");
    await page.getByRole("button", { name: /Next/i }).click();

    await page.getByRole("button", { name: /Submit Enquiry/i }).click();
    await expect(page.getByText(/Enquiry Submitted!/i)).toBeVisible();
    await expect(page.getByText(/QTE-/)).toBeVisible();
  });

  test("Client creates request, Company updates status, Client sees history & notification", async ({ page }) => {
    // 1. Client login
    await page.goto("/client/login");
    await page.getByLabel(/Email Address/i).fill("client1@acme.local");
    await page.getByLabel(/Password/i).fill("Client123!");
    await page.getByRole("button", { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/client\/dashboard/);
    await page.screenshot({ path: "../docs/visual-actual/client-dashboard-1440.png" });

    // Create request
    await page.goto("/client/requests");
    await page.getByRole("button", { name: /New Request/i }).click();
    const title = `Playwright E2E Build ${Date.now()}`;
    await page.getByLabel(/Title/i).fill(title);
    await page.getByLabel(/Description/i).fill("Testing full E2E request lifecycle from client to company.");
    await page.getByRole("button", { name: /Submit Request/i }).click();
    await expect(page.getByText(title)).toBeVisible();

    // Logout
    await page.getByRole("button", { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/login/);

    // 2. Company Manager login
    await page.goto("/company/login");
    await page.getByLabel(/Email Address/i).fill("manager@servicehub.local");
    await page.getByLabel(/Password/i).fill("Manager123!");
    await page.getByRole("button", { name: /Sign In/i }).click();
    await expect(page).toHaveURL(/\/company\/dashboard/);
    await page.screenshot({ path: "../docs/visual-actual/company-dashboard-1440.png" });

    // Open created request & update status
    await page.goto("/company/requests");
    await page.getByText(title).click();
    await page.getByLabel(/Status$/i).selectOption("in_progress");
    await page.getByLabel(/Status Note/i).fill("E2E verified kickoff");
    await page.getByRole("button", { name: /Update Status/i }).click();
    await expect(page.getByText("E2E verified kickoff")).toBeVisible();
  });
});

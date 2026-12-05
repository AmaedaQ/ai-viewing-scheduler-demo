import { test, expect } from "@playwright/test";

test.beforeEach(async ({ request }) => {
  await request.delete("/api/bookings");
});

async function bookFlow(page: any, opts: { serviceTestId: string; slot: string; name: string; phone: string }) {
  await page.goto("/");
  await page.getByRole("button", { name: "Book a viewing", exact: true }).first().click();
  await page.getByTestId(opts.serviceTestId).click();
  await page.getByTestId(`slot-${opts.slot}`).click();
  await page.getByTestId("booking-name").fill(opts.name);
  await page.getByTestId("booking-phone").fill(opts.phone);
  await page.getByTestId("booking-proof-of-funds").selectOption("Agreement in principle — ready");
  await page.getByTestId("confirm-booking").click();
}

test("1. Page loads with business name and AI viewing widget visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Hills Estate Agents").first()).toBeVisible();
  await expect(page.getByTestId("chat-widget")).toBeVisible();
  await expect(page.getByText("24/7 AI Viewing Assistant Online")).toBeVisible();
});

test("2. Asking 'What are your hours?' returns configured viewing hours", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("chat-input").fill("What are your hours?");
  await page.getByTestId("chat-send").click();
  // Scoped to the chat widget: the page header also contains the same
  // "Viewings by appointment" badge text, which made the unscoped
  // getByText strict-mode fail (2 matches).
  await expect(page.getByTestId("chat-widget").getByText(/Viewings by appointment/)).toBeVisible();
});

test("3. Full end-to-end viewing booking flow with confirmation card and dashboard SMS", async ({ page }) => {
  await bookFlow(page, {
    serviceTestId: "service-Viewing — Mather Road, Eccles",
    slot: "Monday 10:00 AM",
    name: "Sarah Johnson",
    phone: "01615550142",
  });
  await expect(page.getByTestId("confirmation-card")).toBeVisible();
  await expect(page.getByTestId("confirmation-card")).toContainText("Viewing — Mather Road, Eccles");
  await expect(page.getByTestId("confirmation-card")).toContainText("Monday 10:00 AM");
  await expect(page.getByTestId("confirmation-card")).toContainText("Agreement in principle — ready");
  const dashboard = page.getByTestId("owner-dashboard");
  await expect(dashboard).toContainText("Sarah Johnson");
  await expect(dashboard).toContainText("your viewing of Viewing — Mather Road, Eccles at Hills Estate Agents is confirmed for Monday 10:00 AM");
  await expect(dashboard).toContainText("New qualified viewing at Hills Estate Agents");
});

test("4. Double-booking the same slot shows a clear validation error", async ({ page, request }) => {
  // First booking via API
  const first = await request.post("/api/bookings", {
    data: { service: "Free Home Valuation — sell with Hills", slot: "Tuesday 11:00 AM", name: "First Buyer", phone: "01615550111", proofOfFunds: "Agreement in principle — ready" },
  });
  expect(first.status()).toBe(201);
  // Second booking same slot via API must be rejected
  const second = await request.post("/api/bookings", {
    data: { service: "Free Home Valuation — sell with Hills", slot: "Tuesday 11:00 AM", name: "Second Buyer", phone: "01615550222", proofOfFunds: "Agreement in principle — ready" },
  });
  expect(second.status()).toBe(409);
  const body = await second.json();
  expect(body.error).toContain("already booked");
  // UI: slot shows as Booked/disabled
  await page.goto("/");
  await page.getByRole("button", { name: "Book a viewing", exact: true }).first().click();
  await page.getByTestId("service-Free Home Valuation — sell with Hills").click();
  await expect(page.getByTestId("slot-Tuesday 11:00 AM")).toBeDisabled();
});

test("5. Clicking 'Reset Demo Data' clears test bookings cleanly", async ({ page, request }) => {
  const created = await request.post("/api/bookings", {
    data: { service: "Free Home Valuation — sell with Hills", slot: "Wednesday 10:00 AM", name: "Reset Tester", phone: "01615550333", proofOfFunds: "Bank statement — cash buyer" },
  });
  expect(created.status()).toBe(201);
  await page.goto("/");
  await expect(page.getByTestId("owner-dashboard")).toContainText("Reset Tester");
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("no-bookings")).toBeVisible();
  await expect(page.getByTestId("owner-dashboard")).not.toContainText("Reset Tester");
  const after = await (await request.get("/api/bookings")).json();
  expect(after.bookings).toHaveLength(0);
});

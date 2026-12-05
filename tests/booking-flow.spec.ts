import { test, expect, request as pwRequest } from "@playwright/test";

// Owner login for the dashboard. The dev server runs with test-only owner
// credentials (see playwright.config.ts): owner@hills.test / owner-test-pass.
async function loginAsOwner(request: any) {
  const res = await request.post("/api/auth/login", {
    data: { email: "owner@hills.test", password: "owner-test-pass" },
  });
  expect(res.status()).toBe(200);
}

test.beforeEach(async ({ request }) => {
  await loginAsOwner(request);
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
  // Scoped to the chat widget: the page no longer shows this phrase outside
  // the chat, but scoping keeps the assertion robust against future copy.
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
  // Owner dashboard is behind sign-in — sign in, then the booking + SMS appear.
  await page.getByTestId("owner-email").fill("owner@hills.test");
  await page.getByTestId("owner-password").fill("owner-test-pass");
  await page.getByTestId("owner-login").click();
  const dashboard = page.getByTestId("owner-dashboard");
  await expect(dashboard).toContainText("Sarah Johnson");
  await expect(dashboard).toContainText("your viewing of Viewing — Mather Road, Eccles at Hills Estate Agents is confirmed for Monday 10:00 AM");
  await expect(dashboard).toContainText("New qualified viewing at Hills Estate Agents");
  await expect(dashboard).toContainText("Proof of funds: Agreement in principle — ready");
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
  await page.getByTestId("owner-email").fill("owner@hills.test");
  await page.getByTestId("owner-password").fill("owner-test-pass");
  await page.getByTestId("owner-login").click();
  await expect(page.getByTestId("owner-dashboard")).toContainText("Reset Tester");
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("no-bookings")).toBeVisible();
  await expect(page.getByTestId("owner-dashboard")).not.toContainText("Reset Tester");
  const after = await (await request.get("/api/bookings")).json();
  expect(after.bookings).toHaveLength(0);
});

test("7. Search and category chips filter the property list; day strip filters slots", async ({ page }) => {
  await page.goto("/");
  // Search by street
  await page.getByTestId("property-search").fill("Mather");
  await expect(page.getByTestId("property-list")).toContainText("Mather Road");
  await expect(page.getByTestId("property-list")).not.toContainText("Mitchell Street");
  await page.getByTestId("property-search").fill("");
  // Category: Apartments shows only Corbel House
  await page.getByRole("button", { name: "Apartments", exact: true }).click();
  await expect(page.getByTestId("property-list")).toContainText("Corbel House");
  await expect(page.getByTestId("property-list")).not.toContainText("Mather Road");
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.getByTestId("property-list")).toContainText("Mather Road");
  // Day strip in the chat slot picker
  await page.getByRole("button", { name: "Book a viewing", exact: true }).first().click();
  await page.getByTestId("service-Viewing — Mather Road, Eccles").click();
  await page.getByTestId("day-Saturday").click();
  await expect(page.getByTestId("slot-Monday 10:00 AM")).toHaveCount(0);
  await expect(page.getByTestId("slot-Saturday 11:00 AM")).toBeVisible();
  await page.getByTestId("day-all").click();
  await expect(page.getByTestId("slot-Monday 10:00 AM")).toBeVisible();
});

test("8. Upcoming-viewing card appears after booking and Cancel frees the slot", async ({ page, request }) => {
  await bookFlow(page, {
    serviceTestId: "service-Viewing — Mather Road, Eccles",
    slot: "Monday 10:00 AM",
    name: "Sarah Johnson",
    phone: "01615550142",
  });
  await expect(page.getByTestId("confirmation-card")).toBeVisible();
  const upcoming = page.getByTestId("upcoming-viewing");
  await expect(upcoming).toBeVisible();
  await expect(upcoming).toContainText("Monday 10:00 AM");
  await upcoming.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.getByTestId("upcoming-viewing")).toHaveCount(0);
  const slots = await (await request.get("/api/bookings/slots")).json();
  expect(slots.taken).not.toContain("Monday 10:00 AM");
});
test("6. Bookings list and reset reject unauthenticated requests", async ({ request }) => {
  // Fresh unauthenticated context — no login cookie here.
  const fresh = await pwRequest.newContext({ baseURL: `http://127.0.0.1:${process.env.PORT || "3000"}` });
  const list = await fresh.get("/api/bookings");
  expect(list.status()).toBe(401);
  const del = await fresh.delete("/api/bookings");
  expect(del.status()).toBe(401);
  const badLogin = await fresh.post("/api/auth/login", {
    data: { email: "owner@hills.test", password: "wrong-password" },
  });
  expect(badLogin.status()).toBe(401);
  await fresh.dispose();
});

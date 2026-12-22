import { expect, test } from "@playwright/test";
import { homes, viewingTimes } from "../src/data/homes";
import { nextSlotDate } from "../src/lib/hours";

const login = { email: "agent@lantern.test", password: "owner-test-pass" };
const slot = viewingTimes[viewingTimes.length - 1];
const request_ = (over = {}) => ({ home: homes[0].slug, slot, name: "Nora Ellis", phone: "+1 555 010 0142", ...over });

test.beforeEach(async ({ request }) => {
  expect((await request.post("/api/auth/login", { data: login })).status()).toBe(200);
  await request.delete("/api/bookings");
});

test("every home has its own page, title, canonical and structured data", async ({ page }) => {
  const titles = new Set<string>();
  for (const h of homes) {
    await page.goto(`/homes/${h.slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(h.street);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/homes/${h.slug}$`));
    expect(JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!).offers.price).toBe(h.price);
    titles.add(await page.title());
  }
  expect(titles.size).toBe(homes.length);
});

test("homes are real links in the HTML, not popups", async ({ request }) => {
  const html = await (await request.get("/")).text();
  for (const h of homes) expect(html).toContain(`href="/homes/${h.slug}"`);
  expect((await request.get("/homes/not-a-home")).status()).toBe(404);
});

test("a buyer asks for a viewing and the agent confirms it", async ({ page }) => {
  await page.goto(`/homes/${homes[0].slug}`);
  await page.getByRole("group", { name: "Time" }).getByRole("button").and(page.locator(":enabled")).first().click();
  await page.getByLabel("Your name").fill("Zoë O'Brien");
  await page.getByLabel("Phone").fill("+1 555 010 0142");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByTestId("confirmation")).toContainText("isn't confirmed until the agent replies");
  const ref = (await page.getByTestId("reference").textContent())!;
  await page.goto("/owner");
  await page.getByLabel("Email").fill(login.email);
  await page.getByLabel("Password").fill(login.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  const board = page.getByTestId("owner");
  await expect(board).toContainText(ref);
  await board.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(board).toContainText("You're all caught up");
});

test("one agent: a taken time is blocked on every home, on that date only", async ({ request }) => {
  const first = await request.post("/api/bookings", { data: request_() });
  expect(first.status()).toBe(201);
  expect((await first.json()).booking.date).toBe(nextSlotDate(slot));
  expect((await request.post("/api/bookings", { data: request_({ home: homes[1].slug }) })).status()).toBe(409);
});

test("bad input is refused and viewings stay private", async ({ request, playwright, baseURL }) => {
  for (const [over, code] of [[{ home: "nope" }, 404], [{ slot: "Sunday 3:00 AM" }, 400], [{ name: "<b>" }, 400], [{ phone: "12" }, 400]] as const)
    expect((await request.post("/api/bookings", { data: request_(over) })).status()).toBe(code);
  const stranger = await playwright.request.newContext({ baseURL });
  expect((await stranger.get("/api/bookings")).status()).toBe(401);
  expect((await stranger.delete("/api/bookings")).status()).toBe(401);
});

test("the illustrated houses are labelled links that work from the keyboard", async ({ page }) => {
  await page.goto("/");
  const house = page.getByRole("link", { name: new RegExp(`^${homes[1].street}, \\$742,000, 4 bedrooms$`) });
  await house.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/homes/${homes[1].slug}$`));
});

test("filters narrow the list and can be cleared", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("group", { name: "Bedrooms" }).getByRole("button", { name: "4 or more" }).click();
  await expect(page.locator("#homes").getByRole("status")).toHaveText("1 home");
  await expect(page.locator(".house.is-off")).toHaveCount(homes.length - 1); // the street follows the same choice
  await page.getByRole("group", { name: "Highest price" }).getByRole("button", { name: "$350,000" }).click();
  await page.getByRole("button", { name: "Show every home" }).click();
  await expect(page.locator("#homes").getByRole("status")).toHaveText(`${homes.length} homes`);
});

test("the front opens to show every room, and closes again", async ({ page }) => {
  for (const h of homes) {
    await page.goto(`/homes/${h.slug}`);
    await expect(page.getByRole("button", { name: "Close the front" })).toBeVisible();
    await expect(page.locator(".front.is-open")).toHaveCount(h.inside.length);
    for (const r of h.inside.flatMap((f) => f.rooms)) await expect(page.getByRole("button", { name: `${r.name} ${r.size}` })).toBeVisible();
    for (const f of h.inside) expect(f.rooms.reduce((a, r) => a + r.share, 0)).toBeCloseTo(1);
    // The rooms shown must match the numbers in the listing.
    expect(h.inside.flatMap((f) => f.rooms).filter((r) => r.kind === "sleep").length).toBe(h.beds);
    expect(h.inside.flatMap((f) => f.rooms).filter((r) => r.kind === "wash").length).toBe(h.baths);
  }
  await page.getByRole("button", { name: "Close the front" }).click();
  await expect(page.locator(".front.is-open")).toHaveCount(0);
});

test("no sideways page scroll at phone, tablet or desktop sizes", async ({ page }) => {
  for (const width of [390, 768, 915, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", `/homes/${homes[1].slug}`, "/owner"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} at ${width}`).toBeLessThanOrEqual(0);
    }
  }
});

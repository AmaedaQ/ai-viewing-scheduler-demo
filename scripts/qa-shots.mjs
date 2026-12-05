// Visual QA screenshots: 390 / 768 / 1280, top + booking flow + signed-in dashboard.
import { chromium } from "@playwright/test";

const base = process.env.BASE || "http://127.0.0.1:3000";
const out = "/home/hatch/workspace/app-screenshots";
const browser = await chromium.launch();

async function shot(name, width, height, fn) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForTimeout(1800);
  if (fn) await fn(page);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: false });
  await page.close();
  console.log("saved", name);
}

// Top of page at each width
await shot("scheduler-prod-1280", 1280, 900);
await shot("scheduler-prod-768", 768, 1024);
await shot("scheduler-prod-390", 390, 844);

// Desktop: booking flow open (property picker) + dashboard signed in
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Book a viewing", exact: true }).first().click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/scheduler-prod-1280-booking.png` });
  // complete a booking, then sign in to the dashboard
  await page.getByTestId("service-Viewing — Mather Road, Eccles").click();
  await page.getByTestId("slot-Monday 10:00 AM").click();
  await page.getByTestId("booking-name").fill("Sarah Johnson");
  await page.getByTestId("booking-phone").fill("01615550142");
  await page.getByTestId("booking-proof-of-funds").selectOption("Agreement in principle — ready");
  await page.getByTestId("confirm-booking").click();
  await page.waitForTimeout(700);
  await page.getByTestId("owner-email").fill("amaeda.dev@gmail.com");
  await page.getByTestId("owner-password").fill(process.env.SCHED_OWNER_PASSWORD || "");
  await page.getByTestId("owner-login").click();
  await page.waitForTimeout(1200);
  await page.getByTestId("owner-dashboard").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/scheduler-prod-1280-dashboard.png` });
  await page.close();
  console.log("saved desktop booking + dashboard");
}

// Mobile: booking flow open
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Book a viewing", exact: true }).first().click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/scheduler-prod-390-booking.png` });
  await page.close();
  console.log("saved mobile booking");
}

await browser.close();
console.log("done");

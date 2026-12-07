import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = "https://foundrmap-proofr.vercel.app";
const OUT_DIR = path.resolve("demo_recordings");

async function installCursor(page) {
  await page.evaluate(() => {
    if (document.getElementById("foundrmap-demo-cursor")) return;

    const style = document.createElement("style");
    style.id = "foundrmap-demo-cursor-style";
    style.textContent = `
      #foundrmap-demo-cursor {
        position: fixed;
        top: 0;
        left: 0;
        width: 22px;
        height: 22px;
        margin-left: -11px;
        margin-top: -11px;
        border-radius: 9999px;
        border: 2px solid #C88A1E;
        background: rgba(17, 24, 39, 0.22);
        box-shadow: 0 4px 14px rgba(200, 138, 30, 0.35);
        pointer-events: none;
        z-index: 999999;
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), width 0.15s ease, height 0.15s ease;
        transform: translate3d(960px, 540px, 0);
      }
      #foundrmap-demo-cursor.clicking {
        width: 14px;
        height: 14px;
        margin-left: -7px;
        margin-top: -7px;
        background: rgba(200, 138, 30, 0.55);
      }
    `;
    document.head.appendChild(style);

    const cursor = document.createElement("div");
    cursor.id = "foundrmap-demo-cursor";
    document.body.appendChild(cursor);
  });
}

async function moveAndClick(page, locator, pauseAfterMs = 450) {
  await locator.waitFor({ state: "visible", timeout: 20000 });
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (box) {
    const x = Math.round(box.x + box.width / 2);
    const y = Math.round(box.y + box.height / 2);
    await installCursor(page);
    await page.evaluate(
      ({ x, y }) => {
        const el = document.getElementById("foundrmap-demo-cursor");
        if (el) el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      },
      { x, y }
    );
    await page.waitForTimeout(320);
    await page.evaluate(() => {
      const el = document.getElementById("foundrmap-demo-cursor");
      if (el) el.classList.add("clicking");
    });
    await page.waitForTimeout(140);
  }
  await locator.click();
  await page.evaluate(() => {
    const el = document.getElementById("foundrmap-demo-cursor");
    if (el) el.classList.remove("clicking");
  });
  await page.waitForTimeout(pauseAfterMs);
}

async function smoothScrollTo(page, y, durationMs = 1100) {
  await page.evaluate(
    async ({ targetY, duration }) => {
      const startY = window.scrollY;
      const diff = targetY - startY;
      const start = performance.now();
      await new Promise((resolve) => {
        function step(now) {
          const t = Math.min((now - start) / duration, 1);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          window.scrollTo(0, startY + diff * eased);
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        }
        requestAnimationFrame(step);
      });
    },
    { targetY: y, duration: durationMs }
  );
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: {
      dir: OUT_DIR,
      size: { width: 1920, height: 1080 },
    },
  });

  const page = await context.newPage();
  page.on("load", async () => {
    await installCursor(page).catch(() => {});
  });

  console.log("Scene 1: Landing Page (/)...");
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await installCursor(page);
  await page.waitForTimeout(2500);

  await smoothScrollTo(page, 1450, 1200);
  await page.waitForTimeout(1500);
  await smoothScrollTo(page, 2350, 1100);
  await page.waitForTimeout(1500);
  await smoothScrollTo(page, 0, 1000);
  await page.waitForTimeout(500);

  await moveAndClick(page, page.getByRole("link", { name: /Try it out/i }).first(), 600);
  await page.waitForURL("**/onboarding?demo=1", { timeout: 15000 });
  await installCursor(page);

  console.log("Scene 2: Onboarding (/onboarding?demo=1)...");
  await page.locator('input[value*="Aarav Sharma"]').first().waitFor({ state: "visible", timeout: 15000 });
  await page.waitForTimeout(2000);
  await moveAndClick(page, page.getByRole("button", { name: /Find Matching Founders/i }), 600);
  await page.waitForURL("**/discover", { timeout: 15000 });
  await installCursor(page);

  console.log("Scene 3: Discover & Live Email Waterfall (/discover)...");
  await page.getByText("Soham Ganatra").filter({ visible: true }).first().waitFor({ state: "visible", timeout: 20000 });
  await page.waitForTimeout(2000);

  await moveAndClick(page, page.getByRole("button", { name: /Test Any Founder \/ Domain Live/i }), 500);
  await moveAndClick(page, page.getByRole("button", { name: /Composio · composio\.dev/i }), 500);
  await page.getByText(/Google Workspace/i).first().waitFor({ state: "visible", timeout: 15000 });
  await page.waitForTimeout(2500);

  await moveAndClick(page, page.locator("table tbody tr").first(), 600);
  await page.getByRole("button", { name: /Book Coffee Chat/i }).waitFor({ state: "visible", timeout: 10000 });
  await page.waitForTimeout(2000);
  await moveAndClick(page, page.getByRole("button", { name: /Close drawer/i }), 500);

  // Select top 2 founders via row checkboxes
  const row1Check = page.locator("table tbody tr").nth(0).locator("button").first();
  const row2Check = page.locator("table tbody tr").nth(1).locator("button").first();
  await moveAndClick(page, row1Check, 350);
  await moveAndClick(page, row2Check, 450);

  await moveAndClick(page, page.getByRole("button", { name: /Generate emails/i }), 600);
  await page.waitForURL("**/drafts**", { timeout: 15000 });
  await installCursor(page);

  console.log("Scene 4: Drafts, 4-Touch Cadence & Spam-Guard (/drafts)...");
  await page.locator("textarea").waitFor({ state: "visible", timeout: 30000 });
  await page.waitForTimeout(2000);

  // Hover/click first Grounded Facts Used chip for Verified Citation Preview
  const factChip = page.locator('button:has-text("Verified Citation Preview")').first();
  const firstFactBtn = page.locator("div.border-\\[\\#F2D694\\] button").nth(1);
  if (await firstFactBtn.isVisible().catch(() => false)) {
    await moveAndClick(page, firstFactBtn, 1500);
  } else if (await factChip.isVisible().catch(() => false)) {
    await page.waitForTimeout(1000);
  }

  // Pause on Spam-Guard Meter
  await page.waitForTimeout(1500);

  // Click Day 3 and Day 7 tabs
  await moveAndClick(page, page.getByRole("button", { name: /2\. Day 3/i }).first(), 1500);
  await page.waitForFunction(() => {
    const ta = document.querySelector("textarea");
    return ta && ta.value.trim().length > 20;
  }, { timeout: 20000 });
  await page.waitForTimeout(1200);

  await moveAndClick(page, page.getByRole("button", { name: /3\. Day 7/i }).first(), 1500);
  await page.waitForFunction(() => {
    const ta = document.querySelector("textarea");
    return ta && ta.value.trim().length > 20;
  }, { timeout: 20000 });
  await page.waitForTimeout(1200);

  // Back to Initial touch & open Weekly Scheduler
  await moveAndClick(page, page.getByRole("button", { name: /1\. Initial/i }).first(), 500);
  await moveAndClick(page, page.getByRole("button", { name: /^Schedule$/i }), 600);
  await page.getByText("When should these emails start?").waitFor({ state: "visible" });
  // Toggle Tue-Fri buttons if visible
  for (const day of ["Tue", "Wed", "Thu", "Fri"]) {
    const dayBtn = page.getByRole("button", { name: new RegExp(`^${day}$`, "i") });
    if (await dayBtn.isVisible().catch(() => false)) {
      await dayBtn.click();
      await page.waitForTimeout(120);
    }
  }
  await page.waitForTimeout(600);
  await moveAndClick(page, page.getByRole("button", { name: /Schedule \d+ email/i }), 500);
  await moveAndClick(page, page.getByRole("button", { name: /^Schedule emails$/i }), 800);

  console.log("Scene 5: Safe Test Send (Ethereal)...");
  await page.getByRole("button", { name: /Send Safe Test Now/i }).first().waitFor({ state: "visible", timeout: 10000 });
  await moveAndClick(page, page.getByRole("button", { name: /Send Safe Test Now/i }).first(), 600);
  await page.getByRole("link", { name: /Ethereal Preview/i }).first().waitFor({ state: "visible", timeout: 20000 });
  await page.waitForTimeout(2000);

  console.log("Scene 6: Pipeline & Meetings...");
  await page.goto(`${BASE}/pipeline`, { waitUntil: "networkidle" });
  await installCursor(page);
  await moveAndClick(page, page.getByRole("button", { name: /Kanban/i }), 2000);

  await page.goto(`${BASE}/meetings`, { waitUntil: "networkidle" });
  await installCursor(page);
  await page.getByText("December 2026").waitFor({ state: "visible" });
  await moveAndClick(page, page.getByRole("button", { name: /Prep Brief/i }).first(), 2500);
  await moveAndClick(page, page.getByRole("button", { name: /Done/i }), 500);

  console.log("Scene 7: Dashboard Finale (/dashboard)...");
  await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  await installCursor(page);
  await page.getByText("Discovered Founders").waitFor({ state: "visible" });
  await page.waitForTimeout(2500);

  const videoPath = await page.video()?.path();
  await context.close();
  await browser.close();

  const targetWebm = path.join(OUT_DIR, "foundrmap_demo_1080p.webm");
  if (videoPath && fs.existsSync(videoPath)) {
    fs.copyFileSync(videoPath, targetWebm);
  }
  console.log("Recorded 1080p WebM:", targetWebm);

  const targetMp4 = path.join(OUT_DIR, "foundrmap_demo_1080p.mp4");
  try {
    execFileSync(
      "ffmpeg",
      ["-y", "-i", targetWebm, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", targetMp4],
      { stdio: "inherit" }
    );
    console.log("Converted 1080p MP4:", targetMp4);
  } catch {
    console.log("System ffmpeg (libx264) not found on PATH; WebM saved at:", targetWebm);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

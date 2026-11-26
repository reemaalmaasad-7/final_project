import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const baseURL = `https://${process.env.REPLIT_DEV_DOMAIN}`;
// Optional real-browser test. Requires Playwright's system browser libraries.
await mkdir("generated-artifacts/evidence", { recursive: true });
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, baseURL });
const errors = [];
page.on("pageerror", error => errors.push(error.message));
try {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByTestId("button-run-fixture").click();
  await page.getByTestId("text-question").waitFor();
  const state = await (await page.request.get("/api/review/state")).json();
  assert.equal(state.draft.questions.length, 3);
  for (let i = 0; i < 3; i++) {
    const q = state.draft.questions[i];
    await page.getByTestId(`tab-question-${i + 1}`).click();
    await page.getByTestId("button-toggle-source").click();
    assert.equal(await page.getByTestId("text-excerpt").textContent(), q.excerpt);
    assert.equal(await page.getByTestId("text-source-file").textContent(), q.sourceFile);
    assert.equal(await page.getByTestId("text-question").textContent(), q.question);
    if (i === 0) await page.screenshot({ path: "generated-artifacts/evidence/01-source.png", fullPage: true });
  }
  // A previous-format response has no excerpt; React must display the exact fallback.
  await page.route("**/api/review/state", route => {
    const legacy = structuredClone(state);
    delete legacy.draft.questions[0].excerpt;
    return route.fulfill({ json: legacy });
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.getByTestId("button-toggle-source").click();
  assert.equal(await page.getByTestId("text-excerpt").textContent(), "المقتطف غير متاح لهذه المسودة");
  await page.unroute("**/api/review/state");
  await page.reload({ waitUntil: "networkidle" });
  assert.deepEqual(errors, []);
  const report = { result: "PASS", tested: ["opened source for each of three questions", "filename and excerpt exact match to saved API snapshot", "legacy missing excerpt fallback"], browserErrors: errors };
  await writeFile("generated-artifacts/source-browser.json", JSON.stringify(report, null, 2));
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
} finally { await browser.close(); }

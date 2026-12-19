import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
await mkdir("checks", { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1", port: 4186 } });
const browser = await chromium.launch({ channel: "msedge" });
try {
  let p = await browser.newPage({
    baseURL: server.resolvedUrls.local[0],
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error" && !e.text().includes("409"))
      errors.push(e.text());
  });
  for (const route of [
    "/",
    "/about",
    "/contact",
    "/guide",
    "/book",
    "/treatments",
    "/doctors",
    "/treatments/general",
    "/treatments/skin",
    "/treatments/dental",
    "/doctors/maya",
    "/doctors/omar",
    "/doctors/lina",
  ]) {
    await p.goto(route);
    await p.waitForSelector("main");
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images, (x) => {
          x.loading = "eager";
          return x.decode();
        }),
      );
    });
    for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440]) {
      await p.setViewportSize({ width, height: 875 });
      const overflow = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow) errors.push([route, width, overflow]);
      assert.equal(await p.locator(".dock").isVisible(), width < 768);
      if (route === "/" && [390, 1440, 320].includes(width))
        await sharp(await p.screenshot())
          .resize(Math.min(width, 900))
          .toFile("checks/" + width + ".jpg");
    }
    console.log(route);
  }
  await p.setViewportSize({ width: 375, height: 800 });
  await p.goto("/");
  await p.locator("summary").first().click();
  assert(await p.locator("details[open]").isVisible());
  await p.locator(".gallery button").first().click();
  await p.keyboard.press("Escape");
  for (const link of await p
    .locator(".dock a")
    .all()
    .then((a) => a.slice(0, 2))) {
    await link.click();
    await p.waitForSelector("#notice[open]");
    await p.keyboard.press("Escape");
  }
  await p.locator('main a[href*="Directions"]').click();
  await p.keyboard.press("Escape");
  await p.locator(".menu").click();
  await p.locator('.drawer a[href="/doctors"]').click();
  await p.locator("article .btn").first().click();
  await p.waitForSelector("fieldset");
  assert.equal(await p.inputValue("[name=doctor]"), "omar");
  await p.click("fieldset button");
  assert((await p.locator("input:invalid").count()) > 0);
  await p.fill("[name=name]", "Test Demo");
  await p.fill("[name=mobile]", "invalid");
  assert(await p.locator("[name=mobile]:invalid").count());
  await p.fill("[name=mobile]", String(Date.now()));
  await p.fill("[name=date]", "2000-01-01");
  assert(await p.locator("[name=date]:invalid").count());
  await p.fill("[name=date]", "2099-01-05");
  await p.selectOption("[name=time]", "10:00");
  const data = await p
    .locator(".booking form")
    .evaluate((f) => Object.fromEntries(new FormData(f)));
  await p.click("fieldset button");
  await p.waitForSelector("fieldset:disabled");
  await p.getByText(/Request submitted ·/).waitFor();
  assert.equal((await p.request.post("/api/requests", { data })).status(), 409);
  assert.equal(
    (
      await p.request.post("/api/requests", {
        data: { ...data, date: "2000-01-01" },
      })
    ).status(),
    400,
  );
  let loads = 0;
  await p.route("https://www.gstatic.com/firebasejs/**", async (route) => {
    loads++;
    await route.fulfill({
      contentType: "text/javascript",
      headers: { "access-control-allow-origin": "*" },
      body: route.request().url().endsWith("firebase-app.js")
        ? "export const initializeApp = config => config"
        : "export const isSupported=async()=>true;export const initializeAnalytics=app=>app;export const setAnalyticsCollectionEnabled=(app,value)=>window.tracking=value?app.measurementId:'disabled'",
    });
  });
  await p.goto("/about");
  const consent = p.getByRole("checkbox");
  await consent.waitFor();
  assert.equal(loads, 0);
  await consent.check();
  await p.waitForFunction(() => window.tracking === "G-2H4LJ2LS81");
  await consent.uncheck();
  await p.waitForFunction(() => window.tracking === "disabled");
  await consent.check();
  await p.waitForFunction(() => window.tracking === "G-2H4LJ2LS81");
  for (const url of ["/", "/book", "/guide?example=1", "/doctors/maya"]) {
    await p.goto(url);
    await consent.waitFor();
    assert(await consent.isChecked());
    assert.equal(loads, 2);
  }
  await p.goto("/guide");
  await p.waitForFunction(() => window.tracking === "G-2H4LJ2LS81");
  assert.deepEqual(errors, []);
  await p.close();
  const { build } = await import("vite");
  await build({
    logLevel: "error",
    build: { outDir: "checks/fixture" },
    plugins: [
      {
        name: "demo-contact-test",
        enforce: "pre",
        transform(code, id) {
          if (id.endsWith("/clinic.ts"))
            return code
              .replace('phone: ""', 'phone: "+1 2025550100"')
              .replace('whatsapp: ""', 'whatsapp: "+1 2025550100"')
              .replace('map: ""', 'map: "https://maps.google.com/?q=Dubai"')
              .replace('api: "/api/requests"', 'api: ""');
        },
      },
    ],
  });
  const fixture = await preview({
    build: { outDir: "checks/fixture" },
    preview: { host: "127.0.0.1", port: 4187 },
  });
  try {
    p = await browser.newPage({
      baseURL: fixture.resolvedUrls.local[0],
      viewport: { width: 375, height: 800 },
    });
    p.setDefaultTimeout(5000);
    await p.goto("/");
    assert.equal(
      await p.locator(".dock a").first().getAttribute("href"),
      "tel:+12025550100",
    );
    assert.equal(
      await p.locator('main a[href*="maps.google"]').getAttribute("href"),
      "https://maps.google.com/?q=Dubai",
    );
    await p.goto("/book?service=dental&doctor=maya");
    await p.fill("[name=name]", "Demo & Sample");
    await p.fill("[name=mobile]", "2025550100");
    await p.fill("[name=date]", "2099-01-05");
    await p.selectOption("[name=time]", "10:00");
    await p.click("fieldset button");
    const fallback = new URL(
      await p.locator('.booking a[href*="wa.me"]').getAttribute("href"),
    );
    assert.equal(fallback.pathname, "/12025550100");
    assert.match(
      fallback.searchParams.get("text"),
      /Demo & Sample.*Dental Care.*Maya Rao.*2099-01-05.*10:00/,
    );
    console.log("Passed");
  } finally {
    fixture.httpServer.close();
  }
} finally {
  await browser.close();
  server.httpServer.close();
}

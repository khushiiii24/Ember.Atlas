const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ channel: "msedge" });
  try {
    const p = await b.newPage({
      viewport: { width: 1366, height: 850 },
      geolocation: { latitude: 19.08, longitude: 72.88 },
      permissions: ["geolocation"],
    });
    p.on("pageerror", (err) => console.log(err.message));
    p.setDefaultTimeout(5000);
    await p.route("https://api.open-meteo.com/**", (r) => {
      console.log(r.request().url());
      r.fulfill({
        json: {
          current: { time: "2026-12-18T17:00", temperature_2m: 24 },
          daily: { temperature_2m_min: [16, 18] },
        },
      });
    });
    await p.goto("http://127.0.0.1:8018/", { waitUntil: "domcontentloaded" });
    await p.locator(".snowHero[data-time=Morning]").waitFor();
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: "landing.png" });
    await p.mouse.wheel(0, 420);
    await p.locator(".snowHero[data-time=Sunset]").waitFor();
    await p.getByTitle("Night").click();
    await p.locator(".snowHero[data-time=Night]").waitFor();
    await p.waitForTimeout(1200);
    await p.screenshot({ path: "evening.png" });
    await p.getByRole("button", { name: "Sign in" }).click();
    await p.locator(".auth").waitFor();
    await p.waitForTimeout(1400);
    await p.screenshot({ path: "first.png" });
    await p.mouse.move(120, 300);
    await p.mouse.wheel(0, 420);
    await p.locator(".alpine[data-time=Sunset]").waitFor();
    await p.getByTitle("Night").click();
    await p.waitForTimeout(400);
    await p.screenshot({ path: "night.png" });
    await p.getByLabel("Choose location").click();
    await p.getByText("Use current location").click();
    await p.getByText("24°C").waitFor();
    for (const width of [390, 320, 768, 1024]) {
      await p.setViewportSize({ width, height: 844 });
      await p.waitForTimeout(350);
      console.log(width, await p.evaluate(() => document.body.scrollWidth));
      if (await p.evaluate(() => document.body.scrollWidth > window.innerWidth))
        throw Error("Horizontal overflow");
      if (width === 390)
        await p.screenshot({ path: "entryMobile.png", fullPage: true });
    }
  } finally {
    await b.close();
  }
})();

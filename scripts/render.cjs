const { chromium } = require("playwright"),
  fs = require("node:fs");
(async () => {
  const b = await chromium.launch({
    channel: "msedge",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1.5,
    });
    p.on("pageerror", (e) => console.error(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text());
    });
    await p.goto("http://127.0.0.1:8018", {
      waitUntil: "domcontentloaded",
      timeout: 10000,
    });
    await p.waitForSelector('.village canvas[style*="opacity: 1"]', {
      timeout: 10000,
    });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1300);
    const data = await p
      .locator(".village canvas")
      .evaluate((c) => c.toDataURL());
    if (data.length > 30000)
      fs.writeFileSync(
        "images/app/winter-village.png",
        Buffer.from(data.split(",")[1], "base64"),
      );
    await p.screenshot({ path: "images/previews/landing.png", scale: "css" });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(500);
    await p.screenshot({ path: "images/local/phone-preview.png", scale: "css" });
  } finally {
    await b.close();
  }
})();

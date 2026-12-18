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
    p.setDefaultTimeout(15000);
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
    await p.screenshot({ path: "images/previews/landing.png" });
    const model=p.locator(".village canvas");
    if(await model.evaluate(el=>el.style.opacity==="1")){
      const rect=await model.boundingBox();
      await model.click({position:{x:rect.width*.37,y:rect.height*.48}});
      await p.getByText("Pledge blankets",{exact:true}).first().waitFor();
      await p.getByLabel("Close village guide").click();
      console.log("Snowman click verified");
    }
    for (const name of ["Snowman", "Igloo", "Truck"]) {
      await p.getByRole("button", { name, exact: true }).click();
      await p.locator(".tourStory").waitFor();
      await p.waitForTimeout(650);
    }
    await p.screenshot({ path: "images/previews/truckTour.png" });
    await p.getByLabel("Close village guide").click();
    for (const width of [320, 390, 768]) {
      await p.setViewportSize({ width, height: 844 });
      await p.waitForTimeout(350);
      if (await p.evaluate(() => document.body.scrollWidth > innerWidth))
        throw Error("Landing overflow " + width);
      if (width === 390) await p.screenshot({ path: "images/previews/landingMobile.png" });
    }
    await p.setViewportSize({ width: 1366, height: 850 });
    await p.waitForTimeout(400);
    await p.mouse.wheel(0, 420);
    await p.locator(".snowHero[data-time=Sunset]").waitFor();
    await p.getByTitle("Night").click();
    await p.locator(".snowHero[data-time=Night]").waitFor();
    await p.waitForTimeout(1200);
    await p.screenshot({ path: "images/local/evening.png" });
    await p.evaluate(() =>
      window.scrollTo({ top: innerHeight * 1.36, behavior: "instant" }),
    );
    await p.waitForTimeout(500);
    await p.screenshot({ path: "images/previews/journey.png" });
    await p.evaluate(() =>
      window.scrollTo({ top: innerHeight * 0.75, behavior: "instant" }),
    );
    await p.getByRole("button", { name: "Sign in" }).click();
    await p.locator(".auth").waitFor();
    await p.waitForTimeout(1400);
    await p.screenshot({ path: "images/local/first.png" });
    await p.locator(".choices button").last().click();
    await p.locator(".rolePath button").last().click();
    await p.locator("#roleHelp").getByText(/shelter’s code/).waitFor();
    await p.getByText("Verify delivery", { exact: false }).waitFor();
    await p.locator(".choices button").first().click();
    await p.mouse.move(120, 300);
    await p.mouse.wheel(0, 420);
    await p.locator(".alpine[data-time=Sunset]").waitFor();
    await p.getByTitle("Night").click();
    await p.waitForTimeout(400);
    await p.screenshot({ path: "images/previews/night.png" });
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
        await p.screenshot({ path: "images/previews/entryMobile.png", fullPage: true });
    }
  } finally {
    await b.close();
  }
})();

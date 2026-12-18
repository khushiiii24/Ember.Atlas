const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
    p.setDefaultTimeout(12000);
    p.setDefaultNavigationTimeout(30000);
    p.on("pageerror", (e) => console.error(e));
    await p.goto(process.env.TEST_SITE || "http://127.0.0.1:8018", {
      waitUntil: "domcontentloaded",
    });
    await p.getByRole("button", { name: "Sign in" }).click();
    await p.waitForSelector(".auth");
    await p.waitForTimeout(1250);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: "images/previews/welcome.png" });
    await p.locator("input[name=name]").fill("Admin");
    await p.locator("input[name=password]").fill("Temporary-test-key");
    await p.getByText("Create account", { exact: true }).click();
    await p.waitForSelector(".map");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1300);
    await p.screenshot({ path: "images/previews/desktop.png" });
    await p.screenshot({ path: "images/previews/overview.png", fullPage: true });
    await p.locator(".skySwitch").click();
    await p.waitForTimeout(800);
    await p.screenshot({ path: "images/previews/nightfall.png" });
    await p.locator(".skySwitch").click();
    await p.locator(".priorityJump").click();
    await p.locator(".needLine[aria-pressed=true]").waitFor();
    await p.locator(".needLine").first().click();
    if ((await p.locator(".needLine").count()) !== 2)
      throw Error("Urgent chart");
    await p.getByLabel("Next pickup").click();
    await p.locator(".needLine").first().click();
    const load = p.locator(".loadSlider input");
    await load.press("Home");
    await p.locator(".afterRun strong").getByText("239").waitFor();
    await p.getByText("Review assignment").click();
    await p.locator(".dialog").waitFor();
    if ((await p.locator(".dialog input[type=number]").inputValue()) !== "1")
      throw Error("Wrong preview quantity");
    await p.locator(".shade").click({ position: { x: 5, y: 5 } });
    await p.locator(".needLine").first().click();
    await p.getByText("Review assignment").click();
    await p.locator(".shade").click({ position: { x: 5, y: 5 } });
    const download = p.waitForEvent("download");
    await p.getByText("Shift CSV").click();
    if (!(await download).suggestedFilename().endsWith(".csv"))
      throw Error("Shift export failed");
    await p.locator(".priority .switches button").last().click();
    await p.locator(".job").first().waitFor();
    await p.keyboard.press("Control+k");
    await p.getByLabel("Search workspace").fill("EA-101");
    await p.getByLabel("Search workspace").press("Enter");
    await p.locator(".dialog").waitFor();
    await p.locator(".shade").click({ position: { x: 5, y: 5 } });
    for (const i of [1, 2, 3, 4, 5, 6, 7, 0]) {
      await p.locator(".nav").nth(i).click();
      if (i > 0 && i <= 6) {
        await p.waitForTimeout(650);
        await p.screenshot({ path: "images/previews/workspace-" + i + ".png" });
        await p.setViewportSize({ width: 390, height: 844 });
        if (await p.evaluate(() => document.body.scrollWidth > 390))
          throw Error("Mobile overflow " + i);
        await p.setViewportSize({ width: 1440, height: 960 });
      }
      if (i === 2) await p.locator(".tool2 input").press("ArrowRight");
      if (i === 3) await p.locator(".crew button").first().click();
      if (i === 4) await p.locator(".tool4 button").nth(1).click();
      if (i === 6) await p.locator(".tool6 button").nth(1).click();
      if (i === 1) {
        await p.getByLabel("Select shelter").selectOption("1");
        await p.locator(".tableFilters").getByText("Urgent").click();
        await p.locator("tbody tr").first().waitFor();
        if (await p.locator("tbody tr").filter({ hasText: "Standard" }).count())
          throw Error("Urgent filter included standard requests");
      }
      console.log(await p.locator("h1").first().innerText());
      if (i === 5) {
        await p.waitForTimeout(1300);
        await p.screenshot({ path: "images/previews/twin.png", fullPage: true });
        await p.locator(".tool5 button").last().click();
        await p
          .locator(".scenario input")
          .fill("60 arrivals, 2 volunteers cancel, 50 blankets donated");
        await p.getByText("Set inputs").click();
        if (
          (await p.locator("input[type=range]").first().inputValue()) !== "60"
        )
          throw Error("scenario");
        await p.getByText("Play scenario").click();
        await p.getByText("Reset", { exact: true }).click();
      }
    }
    if (process.env.TEST_SITE) {
      const click = (name) =>
        p.getByRole("button", { name, exact: true }).click();
      await click("New entry");
      await click("Receive stock");
      await p.locator("input[type=number]").fill("10");
      await click("Save entry");
      await p.getByText("1,250").waitFor();
      await p.locator(".nav").nth(4).click();
      await click("Assign delivery");
      await p.locator("input[type=number]").fill("10");
      await click("Reserve and assign");
      await p.getByText("EA-105").click();
      await click("Cancel & release stock");
      await p.getByText(/Stock released/).waitFor();
      await click("Reserve and assign");
      await p.getByText("EA-106").click();
      await click("Confirm pickup");
      await p.locator(".dialog").waitFor({ state: "hidden" });
      await p.getByText("EA-106").click();
      const data = async () =>
        await (
          await p.request.get(process.env.TEST_SITE + "/api", {
            headers: {
              Authorization: await p.evaluate(
                () =>
                  JSON.parse(sessionStorage.getItem("ember-atlas-session"))
                    .token,
              ),
            },
          })
        ).json();
      await p
        .getByPlaceholder("4-digit code")
        .fill((await data()).trips.at(-1).code);
      await p.context().setOffline(true);
      await click("Verify delivery");
      await p.getByText(/queued/).waitFor();
      await p.context().setOffline(false);
      await p.getByText(/queued/).waitFor({ state: "hidden", timeout: 8000 });
      if ((await data()).delivered !== 870) throw Error("handover");
      console.log(
        "Donation, reservation, cancellation, reassignment and offline verification passed",
      );
      const visit = async (i) => p.locator(".nav").nth(i).click();
      await visit(8);
      await p.getByPlaceholder(/Search shelter/).fill("Katra Maula");
      await p
        .getByText(/Katra Maula/)
        .first()
        .waitFor();
      const rolePage = async (role) => {
        let invite = "";
        if (role !== "Donor") {
          await visit(9);
          await p.getByLabel("Invite role").selectOption(role);
          await click("Generate invite");
          invite = await p.locator("output").innerText();
        }
        const tab = await b.newPage({
          viewport: { width: 390, height: 844 },
          geolocation: { latitude: 28.66, longitude: 77.21 },
          permissions: ["geolocation"],
        });
        tab.setDefaultTimeout(8000);
        await tab.goto(process.env.TEST_SITE);
        await tab.locator(".rolegrid button").filter({ hasText: role }).click();
        await tab.locator("input[name=name]").fill("Local" + role);
        await tab.locator("input[name=password]").fill("Test-only-password");
        if (invite) await tab.locator("input[name=invite]").fill(invite);
        await tab.locator(".auth form button.primary").click();
        await tab.locator(".personal").waitFor();
        if (await tab.evaluate(() => document.body.scrollWidth > 390))
          throw Error(role + " overflow");
        return tab;
      };
      const donor = await rolePage("Donor");
      await donor.locator("input[name=q]").fill("15");
      await donor.getByText("Pledge blankets", { exact: true }).click();
      await donor.getByText("Pledged", { exact: true }).waitFor();
      await visit(2);
      await p.getByText("Confirm receipt").click({ timeout: 7000 });
      await donor.getByText(/Receipt confirmed/).waitFor();
      const shelter = await rolePage("Shelter");
      await shelter.locator("input[name=q]").fill("12");
      await shelter.getByText("Submit request").click();
      await shelter.getByText("Changes saved.").waitFor();
      const driver = await rolePage("Volunteer");
      await driver.getByText("Share GPS").click();
      await driver.getByText(/Shared at/).waitFor();
      await visit(10);
      await p.locator(".gpsmap").waitFor();
      await driver.getByText("Stop sharing").click();
      await p.locator(".gpsmap").waitFor({ state: "hidden", timeout: 7000 });
      const code = (
        await shelter
          .locator("output")
          .filter({ hasText: "Handover code" })
          .first()
          .innerText()
      ).slice(-4);
      await driver.locator("input[name=code]").fill(code);
      await driver.getByText("Verify handover").click();
      await driver.getByText("Find a pickup").waitFor();
      await driver
        .getByRole("button", { name: /Claim / })
        .first()
        .click();
      await driver.getByText("Confirm pickup").click();
      await donor.getByText(/15 assigned/).waitFor();
      const newCode = (
        await shelter
          .locator(".leg")
          .filter({ hasText: "EA-107" })
          .locator("output")
          .innerText()
      ).slice(-4);
      await driver.locator("input[name=code]").fill(newCode);
      await driver.context().setOffline(true);
      await driver.getByText("Verify handover").click();
      await driver.getByText(/Handover queued/).waitFor();
      await driver.context().setOffline(false);
      await driver.getByText("Find a pickup").waitFor({ timeout: 12000 });
      await donor.getByText(/15 delivered/).waitFor({ timeout: 11000 });
      console.log(
        "Volunteer claim, offline sync and donor allocation verified",
      );
      for (const tab of [donor, shelter, driver]) await tab.close();
      console.log(
        "Verified directory, invites, four dashboards, receipt, request, simulated GPS start/stop, handover",
      );
      await p.locator(".nav").nth(0).click();
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(1300);
    await p.screenshot({ path: "images/previews/mobile.png" });
    console.log(await p.evaluate(() => document.body.scrollWidth));
  } finally {
    await b.close();
  }
})();

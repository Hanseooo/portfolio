// Copy that says what is true and shows in full.
async page => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const base = "http://localhost:3000";
  const report = {};

  await page.goto(base + "/nope-not-a-page");
  report.title404 = await page.title();
  assert(report.title404 === "Page Not Found | Hans Amoguis", `404 tab title must say what happened: ${report.title404}`);

  await page.goto(base + "/projects");
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  assert(/PlanTrace/.test(description), `Projects description must name the hackathon winner: ${description}`);

  // LFMS updates notifications by polling, which its own technical notes say.
  await page.goto(base + "/projects/hcdc-lfms");
  const body = await page.locator("main").innerText();
  assert(!/real-time/i.test(body), "LFMS must not claim real-time notifications; it polls");

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(base + "/");
  await page.evaluate(() => document.getElementById("stack").scrollIntoView());
  await page.waitForTimeout(2500);
  report.cut = await page.evaluate(() => [...document.querySelectorAll("#stack li span:last-child")]
    .filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent.trim()));
  assert(report.cut.length === 0, `Tool names must show in full at 375px: ${report.cut}`);
  return "PASS " + JSON.stringify(report);
}

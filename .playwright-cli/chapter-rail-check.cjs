// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- Playwright CLI expects a function expression.
// Every chapter in the desktop rail marks itself current and moves focus to its section.
async (page) => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("http://localhost:3000");
  await page.locator('div[aria-hidden="true"][class*="z-[10000]"]').waitFor({ state: "hidden" });

  const nav = page.getByRole("navigation", { name: "Homepage sections", exact: true });
  const chapters = ["01 Identity", "02 Selected Work", "03 Capabilities", "04 Experience", "05 Hackathon", "06 Presence", "07 Contact"];
  assert((await nav.getByRole("button").count()) === chapters.length, "The rail must list all seven chapters");
  const landed = [];
  for (const chapter of chapters) {
    const button = nav.getByRole("button", { name: `Go to section ${chapter}`, exact: true });
    await button.click();
    await page.waitForTimeout(1100);
    assert((await button.getAttribute("aria-current")) === "true", `Wrong current chapter after ${chapter}`);
    const focused = await page.evaluate(() => document.activeElement?.id);
    assert(focused && focused === (await page.evaluate(() => location.hash.slice(1))), `Focus must land on the section for ${chapter}, got ${focused}`);
    landed.push(focused);
  }
  assert(errors.length === 0, `Page errors: ${errors.join(" | ")}`);
  return "PASS " + JSON.stringify(landed);
}

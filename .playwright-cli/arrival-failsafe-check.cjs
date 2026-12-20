// The arrival cover never strands a visitor: without JavaScript it is never shown,
// and if the scripts fail to load it gets out of the way on its own.
async page => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const browser = page.context().browser();
  const base = "http://localhost:3000/";
  // What a visitor sees at the middle of the screen: the cover, or the page.
  const covered = (p) => p.evaluate(() => {
    const hit = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    return !!hit?.closest("[data-arrival-cover]") || (hit === document.documentElement || hit === document.body) && !!document.querySelector("[data-arrival-cover]");
  });
  const report = {};

  const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  try {
    const p = await noJs.newPage();
    await p.goto(base);
    assert(await p.locator("[data-arrival-cover]").count() === 1, "The cover must be in the server markup (marker missing)");
    report.noJs = await covered(p);
    assert(report.noJs === false, "Without JavaScript the arrival cover must not hide the page");
  } finally { await noJs.close(); }

  const broken = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    const p = await broken.newPage();
    await p.route(/\/_next\/static\/chunks\/.*\.js(\?|$)/, (route) => route.abort());
    await p.goto(base);
    report.brokenAt1s = await covered(p);
    await p.waitForTimeout(4500);
    report.brokenAt4_5s = await covered(p);
    assert(report.brokenAt4_5s === false, `With its scripts failing, the cover must clear by itself: ${JSON.stringify(report)}`);
  } finally { await broken.close(); }

  return "PASS " + JSON.stringify(report);
}

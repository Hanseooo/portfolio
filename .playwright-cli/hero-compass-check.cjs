// The hero compass is sized and drawn by a ResizeObserver (no layout read during
// hydration). Its viewBox must match its box once the page settles, and follow it
// when the width changes.
async page => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const state = () => page.evaluate(() => {
    const s = document.querySelector('svg[data-draw="compass"]');
    const r = s.getBoundingClientRect();
    const paths = [...s.querySelectorAll("path")];
    return { viewBox: s.getAttribute("viewBox"), w: Math.round(r.width), h: Math.round(r.height), drawn: paths.filter((p) => p.getAttribute("d")).length, total: paths.length };
  });
  const check = (s, tag) => {
    if (s.w === 0 && s.h === 0) return; // hidden at this width
    const [, , vw, vh] = (s.viewBox || "").split(" ").map(Number);
    assert(s.total > 0 && s.drawn === s.total, `${tag}: every compass path must be drawn: ${JSON.stringify(s)}`);
    assert(Math.abs(vw - s.w) <= 1 && Math.abs(vh - s.h) <= 1, `${tag}: viewBox must match the drawing's box: ${JSON.stringify(s)}`);
  };
  const report = {};
  for (const w of [1440, 768, 375]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto("http://localhost:" + (globalThis.PORT || 3200) + "/");
    await page.waitForTimeout(2500);
    const s = await state(); check(s, `load ${w}`); report[w] = s;
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(500);
  const r = await state(); check(r, "resize 375->1280"); report.resized = r;
  return "PASS " + JSON.stringify(report);
}

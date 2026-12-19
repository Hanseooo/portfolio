// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- Playwright CLI expects a function expression.
async (page) => {
  const base = "http://localhost:3000";
  const errors = [];
  const onError = (error) => errors.push(error.message);
  const onConsole = (message) => {
    if (message.type() === "error") errors.push(message.text());
  };
  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  const report = {};
  page.on("pageerror", onError);
  page.on("console", onConsole);

  // US-02 moments, from the spec table (hand-written, not read from the code).
  const MOMENTS = [
    ["21:56", "Spec written"],
    ["00:17", "Skeleton deployed"],
    ["01:30", "Demo city seeded"],
    ["03:07", "AI upload and extraction"],
    ["04:23", "Planner review table"],
    ["04:59", "Duplicate, orphan and zone checks"],
    ["05:38", "CCC matrix"],
    ["06:29", "Code freeze"],
  ];
  const TOKENS = {
    light: { signal: "rgb(225, 6, 0)" },
    dark: { signal: "rgb(0, 229, 255)" },
  };

  async function ready(url) {
    await page.goto(url);
    await page.locator('div[aria-hidden="true"][class*="z-[10000]"]').waitFor({ state: "hidden" });
  }
  async function setTheme(theme) {
    await page.evaluate((value) => {
      localStorage.setItem("theme", value);
      document.documentElement.classList.toggle("dark", value === "dark");
      document.documentElement.classList.toggle("light", value === "light");
    }, theme);
  }

  // Everything about the drawing that can be measured without motion.
  async function measure() {
    return page.evaluate(() => {
      const section = document.querySelector("#hackathon");
      if (!section) return null;
      const shown = (el) => el.getClientRects().length > 0;
      const svgs = [...section.querySelectorAll("svg[data-build-night]")].filter(shown);
      const svg = svgs[0];
      const ticks = svg ? [...svg.querySelectorAll("[data-build-tick]")] : [];
      const axis = svg?.querySelector("[data-build-axis]");
      const moments = svg ? [...svg.querySelectorAll("[data-build-moment]")] : [];
      const freeze = svg?.querySelector("[data-build-freeze]");
      const rect = (el) => el.getBoundingClientRect();
      const ariaHiddenAncestor = (el) => Boolean(el.closest('[aria-hidden="true"]'));
      const items = [...section.querySelectorAll("ol > li")];
      const labelRects = items.map((li) => rect(li));
      let overlaps = [];
      for (let i = 0; i < labelRects.length; i++) {
        for (let j = i + 1; j < labelRects.length; j++) {
          const a = labelRects[i];
          const b = labelRects[j];
          if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) overlaps.push([i, j]);
        }
      }
      const clipped = labelRects
        .map((r, i) => ({ i, r }))
        .filter(({ r }) => r.left < -0.5 || r.right > document.documentElement.clientWidth + 0.5)
        .map(({ i }) => i);
      const truncated = items.filter((li) => li.scrollWidth > li.clientWidth + 1).length;
      const ar = axis ? rect(axis) : null;
      const horizontal = ar ? ar.width > ar.height : null;
      const pos = (el) => {
        const r = rect(el);
        return horizontal ? r.left + r.width / 2 : r.top + r.height / 2;
      };
      const freezeColor = freeze ? getComputedStyle(freeze).stroke : null;
      const strokes = [...new Set([...svg?.querySelectorAll("line") ?? []].map((l) => getComputedStyle(l).stroke))];
      return {
        svgCount: svgs.length,
        labelledBy: section.getAttribute("aria-labelledby"),
        heading: document.getElementById(section.getAttribute("aria-labelledby") ?? "")?.textContent.trim(),
        tickCount: ticks.length,
        allHidden: ticks.every(ariaHiddenAncestor) && (axis ? ariaHiddenAncestor(axis) : false),
        horizontal,
        axis: ar && { left: ar.left, right: ar.right, top: ar.top, bottom: ar.bottom },
        firstTick: ticks[0] && rect(ticks[0]),
        lastTick: ticks.at(-1) && rect(ticks.at(-1)),
        tickPositions: ticks.map(pos),
        momentPositions: moments.map(pos),
        freezePos: freeze ? pos(freeze) : null,
        endPos: ar ? (horizontal ? ar.right : ar.bottom) : null,
        freezeColor,
        strokes,
        items: items.map((li) => li.textContent.replace(/\s+/g, " ").trim()),
        overlaps,
        clipped,
        truncated,
        text: section.innerText,
        scrollOk: document.documentElement.scrollWidth <= innerWidth,
      };
    });
  }

  try {
    // ── Static drawing (reduced motion: what the server renders) ──
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const theme of ["light", "dark"]) {
      for (const width of [1440, 768, 375, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await ready(base);
        await setTheme(theme);
        await page.locator("#hackathon").scrollIntoViewIfNeeded();
        const m = await measure();
        const at = `${theme} ${width}px`;
        assert(m, `#hackathon not found (${at})`);
        assert(m.labelledBy === "hackathon-heading" && m.heading, `#hackathon must be labelled by its heading (${at})`);
        assert(m.svgCount === 1, `Exactly one drawing must show, got ${m.svgCount} (${at})`);
        assert(m.tickCount === 101, `Drawing must have 101 ticks, has ${m.tickCount} (${at})`);
        assert(m.allHidden, `Ticks and axis must sit inside aria-hidden markup (${at})`);
        if (width >= 1440) {
          assert(m.horizontal === true, `Axis must be horizontal at ${at}`);
          assert(Math.abs(m.firstTick.left + m.firstTick.width / 2 - m.axis.left) <= 1, `First tick must sit at the axis start (${at})`);
          assert(Math.abs(m.lastTick.left + m.lastTick.width / 2 - m.axis.right) <= 1, `Last tick must sit at the axis end (${at})`);
        }
        if (width <= 375) {
          assert(m.horizontal === false, `Axis must be vertical at ${at}`);
          assert(m.tickPositions.every((y, i) => i === 0 || y >= m.tickPositions[i - 1]), `Tick y must increase with time (${at})`);
          assert(Math.abs(m.firstTick.top + m.firstTick.height / 2 - m.axis.top) <= 1, `First tick must sit at the axis start (${at})`);
          assert(Math.abs(m.lastTick.top + m.lastTick.height / 2 - m.axis.bottom) <= 1, `Last tick must sit at the axis end (${at})`);
        }
        if (width === 768) report.tablet = m.horizontal ? "horizontal" : "vertical";
        // Moment markers: 05:38 is the 7th, the freeze lies between it and the axis end.
        assert(m.momentPositions.length === 8, `Drawing must mark 8 moments, has ${m.momentPositions.length} (${at})`);
        assert(m.freezePos > m.momentPositions[6] && m.freezePos < m.endPos, `Freeze must lie between 05:38 and 07:04 (${at})`);
        assert(m.scrollOk, `No horizontal scroll (${at})`);
        assert(m.items.length === 8, `#hackathon ol must have 8 items, has ${m.items.length} (${at})`);
        MOMENTS.forEach(([time, label], i) => {
          assert(m.items[i]?.includes(time) && m.items[i]?.includes(label), `Item ${i + 1} must read "${time} ${label}", reads "${m.items[i]}" (${at})`);
        });
        assert(/\b101 commits\b/.test(m.text), `Chapter must say "101 commits" (${at})`);
        assert(m.overlaps.length === 0, `Moment labels overlap: ${JSON.stringify(m.overlaps)} (${at})`);
        assert(m.clipped.length === 0, `Moment labels clipped by the viewport: ${m.clipped} (${at})`);
        assert(m.truncated === 0, `Moment labels truncated (${at})`);
        assert(m.freezeColor === TOKENS[theme].signal, `Freeze must use --cs-signal, is ${m.freezeColor} (${at})`);
        const tokenValues = await page.evaluate(() => {
          const s = getComputedStyle(document.documentElement);
          const probe = document.createElement("span");
          document.body.append(probe);
          const out = ["--cs-signal", "--cs-text-primary", "--cs-text-secondary", "--cs-structural-line", "--cs-structural-line-strong"].map((name) => {
            probe.style.color = s.getPropertyValue(name).trim();
            return getComputedStyle(probe).color;
          });
          probe.remove();
          return out;
        });
        const foreign = m.strokes.filter((stroke) => !tokenValues.includes(stroke));
        assert(foreign.length === 0, `Drawing strokes outside the --cs-* tokens: ${foreign} (${at})`);
        assert(!/\bS[0-6]\b/.test(m.text) && !/slice/i.test(m.text), `Chapter must not show slice IDs (${at})`);
        const result = await page.locator("[data-build-result]").evaluate((el) => ({
          text: el.textContent.replace(/\s+/g, " "),
          link: el.querySelector('a[href="/projects/plantrace"]')?.textContent.trim(),
          images: el.querySelectorAll("img").length,
        }));
        for (const fact of ["Overall Champion", "Davao Student Startup Summit 4: Hackathon Edition", "November 14–15, 2026", "On the Spot", "Hans Amoguis", "Catherine Arnado", "Aaron Seth Nagtalon"]) {
          assert(result.text.includes(fact), `Result block must say "${fact}" (${at})`);
        }
        assert(result.link, `Result block must link to /projects/plantrace (${at})`);
        assert(result.images === 0, `Result block must hold no photo until consent (${at})`);
        if (theme === "light" && (width === 1440 || width === 375)) {
          await page.locator("#hackathon").screenshot({ path: `.playwright-cli/hackathon-${theme}-${width}.png` });
        }
      }
    }

    assert(errors.length === 0, `Browser errors: ${errors.join("\n")}`);
    return `PASS: ${JSON.stringify(report)}`;
  } finally {
    page.off("pageerror", onError);
    page.off("console", onConsole);
  }
}

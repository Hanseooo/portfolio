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
        assert(/\b101 commits, drawn as tall as the lines it changed\b/.test(m.text), `Chapter must say "101 commits" and what a tick's height means (${at})`);
        // Copy approved by Hans 2026-12-19: sole developer for a team of three, not "solo".
        assert(m.text.includes("built by me as sole developer for team On the Spot") && !/built solo/.test(m.text), `Intro must credit the team (${at})`);
        assert(m.overlaps.length === 0, `Moment labels overlap: ${JSON.stringify(m.overlaps)} (${at})`);
        assert(m.clipped.length === 0, `Moment labels clipped by the viewport: ${m.clipped} (${at})`);
        assert(m.truncated === 0, `Moment labels truncated (${at})`);
        assert(m.freezeColor === TOKENS[theme].signal, `Freeze must use --cs-signal, is ${m.freezeColor} (${at})`);
        // Small signal-colored text (freeze time and label, See PlanTrace) must meet WCAG AA, 4.5:1, on the section.
        const smallSignal = await page.evaluate(() => {
          const rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
          const lum = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
          const ratio = (a, b) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
          const section = document.getElementById("hackathon");
          const bg = getComputedStyle(section).backgroundColor;
          const signal = getComputedStyle(document.documentElement).getPropertyValue("--cs-signal-text").trim();
          const probe = document.createElement("span");
          probe.style.color = signal;
          section.append(probe);
          const signalRgb = getComputedStyle(probe).color;
          probe.remove();
          const small = [...section.querySelectorAll("time, span, a")].filter((el) => getComputedStyle(el).color === signalRgb && parseFloat(getComputedStyle(el).fontSize) < 24);
          return { bg, count: small.length, worst: Math.min(...small.map((el) => ratio(getComputedStyle(el).color, bg))) };
        });
        assert(smallSignal.count >= 3 && smallSignal.worst >= 4.5, `Small red text must reach 4.5:1 on the section: ${JSON.stringify(smallSignal)} (${at})`);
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
        for (const fact of ["Overall Champion", "Davao Student Startup Summit 4: Hackathon Edition", "November 14–15, 2026", "of 7 entries (6 teams, 1 solo)", "On the Spot", "Hans Amoguis, development", "Catherine Arnado, pitch and slides", "Aaron Seth Nagtalon, demo video"]) {
          assert(result.text.includes(fact), `Result block must say "${fact}" (${at})`);
        }
        assert(result.link, `Result block must link to /projects/plantrace (${at})`);
        assert(result.images === 1, `Result block must hold the team photo, has ${result.images} images (${at})`);
        const photo = page.locator("[data-build-result] img");
        await photo.scrollIntoViewIfNeeded();
        await photo.evaluate((img) => img.complete || new Promise((done) => img.addEventListener("load", done, { once: true })));
        const shot = await photo.evaluate((img) => ({ alt: img.alt, loaded: img.naturalWidth > 0, ratio: img.clientWidth / img.clientHeight }));
        assert(shot.loaded && shot.alt === "Four people standing together, one holding the Overall Champion certificate", `Team photo: ${JSON.stringify(shot)} (${at})`);
        assert(Math.abs(shot.ratio - 1.5) < 0.02, `Team photo must keep its 3:2 shape: ${shot.ratio} (${at})`);
        if (theme === "light" && (width === 1440 || width === 375)) {
          await page.locator("#hackathon").screenshot({ path: `.playwright-cli/hackathon-${theme}-${width}.png` });
        }
      }
    }

    // ── Scroll-linked draw (normal motion) ──
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => {
      window.__chapterShift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.hadRecentInput) continue;
          if (entry.sources?.some((s) => s.node && document.getElementById("hackathon")?.contains(s.node))) window.__chapterShift += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    const drawState = () =>
      page.evaluate(() => {
        const svg = [...document.querySelectorAll("#hackathon svg[data-build-night]")].find((el) => el.getClientRects().length > 0);
        const ticks = [...svg.querySelectorAll("[data-build-tick]")];
        return {
          dash: parseFloat(getComputedStyle(svg.querySelector("[data-build-axis]")).strokeDashoffset) || 0,
          hidden: ticks.filter((t) => Number(getComputedStyle(t).opacity) < 0.01).length,
          labels: [...document.querySelectorAll("#hackathon ol > li")].map((li) => Number(getComputedStyle(li).opacity) > 0.99),
          height: document.getElementById("hackathon").getBoundingClientRect().height,
        };
      });
    // Where the axis line visibly ends, read from screen pixels: the computed dash
    // offset alone passed while Chromium rendered the line short of the last ticks.
    const axisEnd = async () => {
      const geo = await page.evaluate(() => {
        const svg = [...document.querySelectorAll("#hackathon svg[data-build-night]")].find((el) => el.getClientRects().length > 0);
        for (const el of [...document.querySelectorAll("body *")]) {
          const covers = getComputedStyle(el).position === "fixed" || el.matches("#hackathon ol, [data-build-tick], [data-build-moment]");
          if (covers) { el.dataset.probeHide = el.style.visibility; el.style.visibility = "hidden"; }
        }
        // Only the on-screen part: a full-page capture resizes the viewport, which
        // refreshes ScrollTrigger and disturbs the scrub this check is measuring.
        const r = svg.getBoundingClientRect();
        const top = Math.max(0, r.top);
        return { x: r.x, y: top, w: r.width, h: r.bottom - top, horizontal: svg.dataset.buildNight === "horizontal" };
      });
      const clip = geo.horizontal
        ? { x: geo.x, y: geo.y + geo.h / 2 - 4, width: geo.w, height: 9 }
        : { x: geo.x + geo.w / 2 - 4, y: geo.y, width: 9, height: geo.h };
      const png = (await page.screenshot({ clip })).toString("base64");
      return page.evaluate(async ({ png, horizontal }) => {
        for (const el of document.querySelectorAll("[data-probe-hide]")) { el.style.visibility = el.dataset.probeHide; delete el.dataset.probeHide; }
        const img = new Image();
        img.src = `data:image/png;base64,${png}`;
        await img.decode();
        const canvas = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height });
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const px = (a, b) => { const d = ctx.getImageData(horizontal ? a : b, horizontal ? b : a, 1, 1).data; return d[0] + d[1] + d[2]; };
        const length = horizontal ? img.width : img.height;
        const scale = (horizontal ? img.height : img.width) / 9;
        const mid = Math.round(4 * scale);
        let end = -1;
        for (let i = 0; i < length; i++) if (Math.abs(px(i, mid) - px(i, 0)) > 60) end = i;
        return { end: (end + 1) / scale, length: length / scale };
      }, { png, horizontal: geo.horizontal });
    };
    const scrollTo = async (y) => {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
      await page.waitForTimeout(1500);
    };
    report.draw = {};
    for (const width of [1440, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await ready(base);
      await page.waitForTimeout(500);
      const box = await page.locator("#hackathon [data-build-drawing]").evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top + scrollY, height: r.height, vh: innerHeight };
      });
      const at = `motion ${width}px`;
      const s0 = box.top - box.vh;
      const s1 = box.top - 0.85 * box.vh;
      const s2 = box.top + box.height - 0.6 * box.vh;
      await scrollTo(s0);
      const before = await drawState();
      await scrollTo((s1 + s2) / 2);
      const mid = await drawState();
      await scrollTo(s2 + 50);
      const after = await drawState();
      const line = await axisEnd();
      assert(line.end >= line.length - 2, `Axis line must reach its end when drawn: ${JSON.stringify(line)} (${at})`);
      await scrollTo(s0);
      const back = await drawState();
      // Labels appear as the line reaches them, so the freeze is not shown early.
      const shown = (s) => s.labels.filter(Boolean).length;
      assert(shown(before) === 0, `No moment label before the line reaches it: ${JSON.stringify(before.labels)} (${at})`);
      assert(shown(mid) > 0 && shown(mid) < 8 && !mid.labels[7], `Mid-draw shows only the labels already reached: ${JSON.stringify(mid.labels)} (${at})`);
      assert(mid.labels.indexOf(false) === shown(mid), `Labels must appear in time order: ${JSON.stringify(mid.labels)} (${at})`);
      assert(shown(after) === 8 && shown(back) === 0, `All labels when drawn, none after scrolling back: ${shown(after)}, ${shown(back)} (${at})`);
      assert(before.dash > 0.95 && before.hidden > 95, `Drawing must start undrawn: ${JSON.stringify(before)} (${at})`);
      assert(mid.dash < before.dash && mid.dash > 0.02 && mid.hidden < before.hidden && mid.hidden > 0, `Drawing must be part drawn mid-chapter: ${JSON.stringify(mid)} (${at})`);
      assert(after.dash < 0.01 && after.hidden === 0, `Drawing must be complete at the end: ${JSON.stringify(after)} (${at})`);
      assert(back.dash > 0.95 && back.hidden > 95, `Drawing must reverse when scrolling back: ${JSON.stringify(back)} (${at})`);
      assert(before.height === after.height, `Chapter height changed while drawing: ${before.height} → ${after.height} (${at})`);
      const shift = await page.evaluate(() => window.__chapterShift);
      assert(shift === 0, `Layout shift inside the chapter: ${shift} (${at})`);
      report.draw[width] = { before, mid, after, back };
    }

    // ── JavaScript off: the server markup is the finished drawing ──
    const noJs = await page.context().browser().newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    try {
      const plain = await noJs.newPage();
      await plain.goto(base);
      const state = await plain.evaluate(() => {
        const svg = [...document.querySelectorAll("#hackathon svg[data-build-night]")].find((el) => el.getClientRects().length > 0);
        const ticks = [...svg.querySelectorAll("[data-build-tick]")];
        return {
          ticks: ticks.length,
          hidden: ticks.filter((t) => Number(getComputedStyle(t).opacity) < 0.01).length,
          dash: getComputedStyle(svg.querySelector("[data-build-axis]")).strokeDashoffset,
          heights: ticks.map((t) => Math.round(t.getBoundingClientRect().height)),
        };
      });
      assert(state.ticks === 101 && state.hidden === 0 && (parseFloat(state.dash) || 0) === 0, `Without JS the drawing must be complete: ${JSON.stringify(state)}`);
      // Waveform: a tick spans 2 × (3 + 8·ln(1 + lines)/ln(1 + 1457)) px, so a merge
      // (0 lines) is 6px and the largest commit (d4c4fa0, 1457 lines) 22px.
      const { heights } = state;
      assert(Math.min(...heights) === 6 && Math.max(...heights) === 22 && new Set(heights).size > 8, `Tick heights must follow lines changed: ${heights}`);
      delete state.heights;
      report.noJs = state;
    } finally {
      await noJs.close();
    }

    // ── Hero award card (US-01) ──
    const CARD_NAME = "Overall Champion, Davao Student Startup Summit 4 hackathon. Go to section 05 Hackathon";
    const PROOF = [
      ["Client-reported, Le Doux", "75%", "faster order processing"],
      ["Hackathon · Nov 2026", "Overall Champion", "Davao Student Startup Summit 4"],
      ["Building since", "2023", "from coursework to client work"],
    ];
    const inHackathon = () =>
      page.evaluate(() => {
        const r = document.getElementById("hackathon").getBoundingClientRect();
        return {
          hash: location.hash,
          focused: document.activeElement?.id,
          inView: r.top < innerHeight && r.bottom > 0 && Math.abs(r.top) < innerHeight / 2,
        };
      });
    for (const width of [1440, 375]) {
      for (const activate of ["keyboard", "click"]) {
        await page.setViewportSize({ width, height: 900 });
        await ready(base);
        await page.waitForTimeout(800);
        const cards = await page.locator('[data-reveal-id="hero-proof"] > div > *').evaluateAll((nodes) =>
          nodes.map((n) => ({ tag: n.tagName, spans: [...n.children].map((c) => c.textContent.trim()), name: n.getAttribute("aria-label"), href: n.getAttribute("href") })),
        );
        const at = `hero ${activate} ${width}px`;
        assert(JSON.stringify(cards.map((c) => c.spans)) === JSON.stringify(PROOF), `Proof cards must read ${JSON.stringify(PROOF)}, read ${JSON.stringify(cards.map((c) => c.spans))} (${at})`);
        const links = cards.filter((c) => c.tag === "A");
        assert(links.length === 1 && cards[1].tag === "A", `Exactly the middle card must be a link (${at})`);
        assert(links[0].name === CARD_NAME && links[0].href === "/#hackathon", `Card link: ${JSON.stringify(links[0])} (${at})`);
        const card = page.getByRole("link", { name: CARD_NAME, exact: true });
        if (activate === "keyboard") {
          await card.focus();
          await page.keyboard.press("Enter");
        } else {
          await card.click();
        }
        await page.waitForTimeout(1600);
        const state = await inHackathon();
        assert(state.hash === "#hackathon" && state.focused === "hackathon" && state.inView, `Card must land on #hackathon with focus: ${JSON.stringify(state)} (${at})`);
        // From md the whole drawing is in view on arrival, so it must be finished there.
        if (width >= 768) {
          await page.waitForTimeout(1500);
          const drawn = await drawState();
          assert(drawn.dash < 0.01 && drawn.hidden === 0, `Arriving from the card must show the finished drawing: ${JSON.stringify(drawn)} (${at})`);
        }
      }
    }
    // Focus ring: Tab to the card and read its outline.
    await page.setViewportSize({ width: 1440, height: 900 });
    await ready(base);
    await setTheme("light");
    const card = page.getByRole("link", { name: CARD_NAME, exact: true });
    await card.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await page.waitForTimeout(500); // transition-colors also eases the outline color
    const ring = await card.evaluate((el) => ({ active: document.activeElement === el, style: getComputedStyle(el).outlineStyle, color: getComputedStyle(el).outlineColor }));
    assert(ring.active && ring.style === "solid" && ring.color === TOKENS.light.signal, `Card focus ring must use --cs-focus-ring: ${JSON.stringify(ring)}`);

    // ── Person JSON-LD award and the About sentence (US-04) ──
    const AWARD = "Overall Champion, Davao Student Startup Summit 4: Hackathon Edition (November 2026)";
    const ABOUT_SENTENCE =
      "In November 2026, my team On the Spot won Overall Champion at the Davao Student Startup Summit 4: Hackathon Edition with PlanTrace, a plan consistency checker for city LGUs that I built as the sole developer.";
    await ready(base);
    const person = await page.evaluate(() =>
      [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent)).find((d) => d["@type"] === "Person"),
    );
    assert(person?.award === AWARD, `Person JSON-LD award: ${person?.award}`);
    await ready(`${base}/about`);
    const about = await page.locator('section[aria-labelledby="about-focus"]').evaluate((s) => ({
      text: s.textContent.replace(/\s+/g, " "),
      links: [...s.querySelectorAll('a[href="/#hackathon"]')].map((a) => a.textContent.trim()),
    }));
    assert(about.text.includes(ABOUT_SENTENCE), `About must carry the award sentence: ${about.text}`);
    assert(about.links.length === 1, `About must link the award to /#hackathon: ${about.links}`);
    await page.locator('section[aria-labelledby="about-focus"] a[href="/#hackathon"]').click();
    await page.waitForURL(`${base}/#hackathon`);
    await page.waitForTimeout(2500);
    const fromAbout = await inHackathon();
    // Cross-route arrival scrolls like existing chapters (/about → /#contact); none of them moves focus yet.
    assert(fromAbout.hash === "#hackathon" && fromAbout.inView, `From /about the link must land on #hackathon: ${JSON.stringify(fromAbout)}`);

    assert(errors.length === 0, `Browser errors: ${errors.join("\n")}`);
    return `PASS: ${JSON.stringify(report)}`;
  } finally {
    page.off("pageerror", onError);
    page.off("console", onConsole);
  }
}

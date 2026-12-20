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

  async function ready(url) {
    await page.goto(url);
    await page.locator('div[aria-hidden="true"][class*="z-[10000]"]').waitFor({ state: "hidden" });
  }
  const AWARD = "Overall Champion, Davao Student Startup Summit 4: Hackathon Edition (November 2026)";

  try {
    // ── PlanTrace project record (US-03) ──
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto(`${base}/projects/plantrace`);
    assert(response.status() === 200, `/projects/plantrace must answer 200, answers ${response.status()}`);
    await ready(`${base}/projects/plantrace`);
    const main = await page.locator("main").first().textContent();
    const brief = await page.locator("#project-brief p").allTextContents();
    assert(brief.length === 3, `PlanTrace page must have problem, response and result, has ${brief.length} paragraphs`);
    assert(brief[1].startsWith("PlanTrace is a plan consistency checker for city LGUs"), `Response must open with the descriptor: ${brief[1]}`);
    assert(/Aaron.s GitHub account.*second machine[^.]*\.$/.test(brief[1]), `Overview must end with the Aaron sentence: ${brief[1]}`);
    const meta = (await page.locator("main").first().innerText()).toLowerCase();
    for (const word of ["hackathon", "2026", "sole developer"]) assert(meta.includes(word), `Masthead must say ${word}`);
    const steps = (await page.locator("#project-pipeline").textContent()).replace(/\s+/g, " ");
    let from = 0;
    for (const step of ["Upload", "Extract", "Confirm", "Check", "Review", "Export"]) {
      const i = steps.indexOf(step, from);
      assert(i >= 0, `Pipeline must list ${step} in order: ${steps}`);
      from = i + step.length;
    }
    for (const id of ["#project-capabilities", "#project-system", "#project-screenshots"]) assert(await page.locator(id).count() === 1, `Missing ${id}`);
    const award = page.locator('#project-brief a[href="/#hackathon"]');
    assert((await award.textContent())?.trim() === AWARD, `Award link must read the award: ${await award.textContent()}`);
    assert(!/\d+\s?%|\b(accuracy|faster|saves?|reduced)\b/i.test(main), "No measured figures (AC-15)");
    assert(!/\bDS3\b/.test(main), "No DS3 abbreviation (SH-01)");
    for (const name of [/^Previous:/, /^Next:/]) {
      const link = page.getByRole("link", { name });
      const label = await link.getAttribute("aria-label");
      assert(!/: (Previous|Next)$/.test(label), `Record step link must name its destination: "${label}"`);
      const step = (await link.innerText()).trim();
      assert((step.match(/[←→]/g) ?? []).length === 1, `Record step link must show one arrow: "${step}"`);
    }
    const live = page.locator('a[href="https://plan-trace-gov.vercel.app"]').first();
    assert(await live.getAttribute("target") === "_blank", "Live link must open a new tab");
    const status = (await page.request.get("https://plan-trace-gov.vercel.app")).status();
    assert(status >= 200 && status < 400, `Live app must answer 2xx/3xx, answers ${status}`);
    report.liveStatus = status;
    const ld = () => page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => [JSON.parse(s.textContent)].flat()));
    const data = await ld();
    const code = data.find((d) => d["@type"] === "SoftwareSourceCode");
    const crumbs = data.find((d) => d["@type"] === "BreadcrumbList");
    assert(code?.codeRepository === "https://github.com/Hanseooo/PlanTrace", `codeRepository: ${code?.codeRepository}`);
    assert(crumbs?.itemListElement.at(-1).name === "PlanTrace", "Breadcrumb must end in PlanTrace");
    await ready(base);
    const personId = (await ld()).find((d) => d["@type"] === "Person")?.["@id"];
    assert(personId && code.author?.["@id"] === personId, `Author @id ${code.author?.["@id"]} vs ${personId}`);
    assert((await (await page.request.get(`${base}/sitemap.xml`)).text()).includes("/projects/plantrace"), "Sitemap must list PlanTrace");
    await ready(`${base}/projects`);
    const order = await page.locator('main a[href^="/projects/"]').evaluateAll((a) => [...new Set(a.map((n) => n.getAttribute("href").split("/")[2]))]);
    assert(JSON.stringify(order) === JSON.stringify(["story-buddy", "le-doux", "clarift", "plantrace", "simply-note", "the-podium", "hcdc-lfms"]), `Order: ${order}`);
    assert((await page.locator("main").first().textContent()).includes("7 projects"), "Count must read 7 projects");
    for (const width of [1440, 768, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await ready(base);
      await page.locator("footer").last().scrollIntoViewIfNeeded();
      await page.waitForTimeout(1500);
      // AC-14 is about the floors. The ground strip and jib tip bleed a few px by design, at any floor count.
      const drawing = await page.evaluate(() => {
        const label = [...document.querySelectorAll("footer svg text")].find((t) => t.textContent.includes("PROJECTS"));
        if (!label) return null;
        const svg = label.ownerSVGElement, box = svg.viewBox.baseVal;
        const inside = (el) => { const b = el.getBBox(); return b.x >= 0 && b.y >= 0 && b.x + b.width <= box.width && b.y + b.height <= box.height; };
        const floors = [...svg.querySelectorAll("rect.wall")].filter((r) => r.width.baseVal.value > 20); // 20 is the counterweight
        return { label: label.textContent.trim(), floors: floors.length, fits: [...floors, label].every(inside) };
      });
      assert(drawing?.label === "07 PROJECTS" && drawing.floors === 7 && drawing.fits, `Footer drawing at ${width}: ${JSON.stringify(drawing)}`);
    }

    assert(errors.length === 0, `Browser errors: ${errors.join("\n")}`);
    return `PASS: ${JSON.stringify(report)}`;
  } finally {
    page.off("pageerror", onError);
    page.off("console", onConsole);
  }
}

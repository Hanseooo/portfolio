// Each top-level page shares its own link preview, not the homepage's.
async page => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const meta = (sel) => page.locator(sel).first().getAttribute("content");
  const pages = [
    ["/about", "About | Hans Amoguis"],
    ["/projects", "Projects | Hans Amoguis"],
    ["/experience", "Experience | Hans Amoguis"],
    ["/certificates", "Certificates | Hans Amoguis"],
    ["/resources", "Resources | Hans Amoguis"],
  ];
  const report = {};
  for (const [path, title] of pages) {
    await page.goto("http://localhost:3000" + path);
    const description = await meta('meta[name="description"]');
    const got = {
      url: await meta('meta[property="og:url"]'),
      ogTitle: await meta('meta[property="og:title"]'),
      ogDescription: await meta('meta[property="og:description"]'),
      twTitle: await meta('meta[name="twitter:title"]'),
      twDescription: await meta('meta[name="twitter:description"]'),
      image: await meta('meta[property="og:image"]'),
      twImage: await meta('meta[name="twitter:image"]'),
    };
    assert((got.url || "").replace(/^https?:\/\/[^/]+/, "") === path, `${path}: og:url must be the page's own, got ${got.url}`);
    assert(got.ogTitle === title && got.twTitle === title, `${path}: preview titles must be "${title}": ${JSON.stringify(got)}`);
    assert(got.ogDescription === description && got.twDescription === description, `${path}: preview descriptions must match the page description`);
    assert(got.image && got.twImage, `${path}: preview must keep an image: ${JSON.stringify(got)}`);
    report[path] = got.image.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  }
  return "PASS " + JSON.stringify(report);
}

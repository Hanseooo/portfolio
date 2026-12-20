// Contact reasons are a one-of-many choice, so their markers read as radios (round), not checkboxes.
async page => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("http://localhost:3000/#contact");
  await page.getByRole("button", { name: "Write a message", exact: true }).click();
  const form = page.getByRole("dialog", { name: "New message" }).getByRole("form", { name: "Contact form", exact: true });
  await form.waitFor();
  await form.getByText("Project", { exact: true }).click();
  const marks = await form.locator("label:has(input[type=radio]) > span[aria-hidden]").evaluateAll((els) => els.map((el) => {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    const checked = el.parentElement.querySelector("input").checked;
    return { round: parseFloat(cs.borderTopLeftRadius) >= r.width / 2 - 0.5, w: r.width, h: r.height, checked, fill: cs.backgroundColor, ring: cs.borderTopColor };
  }));
  assert(marks.length >= 3, `Expected reason markers, got ${marks.length}`);
  assert(marks.every((m) => m.round && Math.abs(m.w - m.h) < 0.5), `Reason markers must be circles: ${JSON.stringify(marks)}`);
  const on = marks.filter((m) => m.checked), off = marks.filter((m) => !m.checked);
  assert(on.length === 1 && off.every((m) => m.fill !== on[0].fill), `Only the chosen reason is filled: ${JSON.stringify(marks)}`);
  return "PASS " + JSON.stringify({ count: marks.length, size: marks[0].w });
}

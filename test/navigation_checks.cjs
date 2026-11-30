const assert = require("node:assert/strict");

// Poll from Node so the no-JavaScript Firefox check does not depend on
// page-side promise callbacks; keep every wait bounded.
async function waitForPageCheck(page, predicate, argument) {
  const deadline = Date.now() + 10000;
  do {
    if (await page.evaluate(predicate, argument)) return;
    await page.waitForTimeout(50);
  } while (Date.now() < deadline);
  assert.fail(`Navigation condition did not settle: ${predicate}`);
}

// The same direct links must work on desktop, touch screens and without scripts.
async function checkNavigation(page) {
  await waitForPageCheck(page, () => {
    const image = document.querySelector(".site-mobile-brand img");
    // Native cross-document fades temporarily cover controls. Check actual hit
    // targets from Node before clicking, including WebKit without scripts.
    const reachable = [...document.querySelectorAll("#navbar a, #navbar button")].every((element) => {
      const rect = element.getBoundingClientRect();
      return !rect.width || element.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
    });
    return (
      reachable && document.fonts.status === "loaded" && (!matchMedia("(max-width: 575px)").matches || (image.complete && image.naturalWidth > 0))
    );
  });
  const sample = await page.evaluate(() => {
    const rect = (element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    };
    const links = [...document.querySelectorAll("#navbar .nav-link")];
    const active =
      links.find((link) => link.pathname === location.pathname) || links.slice(1).find((link) => location.pathname.startsWith(link.pathname));
    const brand = document.querySelector(".site-mobile-brand");
    return {
      mobile: matchMedia("(max-width: 575px)").matches,
      header: rect(document.getElementById("navbar")),
      padding: parseFloat(getComputedStyle(document.body).paddingTop),
      toggle: !!document.querySelector("[data-site-nav-toggle], .navbar-toggler"),
      brand: { ...rect(brand), home: brand.href === links[0].href, loaded: brand.querySelector("img").naturalWidth > 0 },
      tools: [...document.querySelectorAll("#navbar .site-nav-tool")].map(rect),
      links: links.map((link) => {
        const range = document.createRange();
        range.selectNodeContents(link);
        return {
          ...rect(link),
          textWidth: range.getBoundingClientRect().width,
          inert: !!link.closest("[inert]"),
          visibility: getComputedStyle(link).visibility,
          active: link.parentElement.classList.contains("active"),
          current: link.getAttribute("aria-current"),
          expected: link === active ? (link.pathname === location.pathname ? "page" : "location") : null,
        };
      }),
    };
  });
  assert.equal(sample.links.length, 4);
  assert.equal(sample.toggle, false, "Primary navigation should not require opening a menu");
  assert.equal(sample.header.height, sample.mobile ? 88 : 60);
  assert.equal(sample.padding, sample.header.height, "Reserve the full fixed header height");
  assert.ok(sample.brand.home, "The mobile logo must link to the localized homepage");
  assert.equal(sample.brand.width > 0, sample.mobile);
  if (sample.mobile) assert.ok(sample.brand.loaded, "The visible brand image must load");
  for (const link of sample.links) {
    assert.ok(link.width > 0 && link.height > 0 && link.visibility === "visible" && !link.inert, "Every section must remain reachable");
    assert.equal(link.current, link.expected, "Details must identify their parent section");
    assert.equal(link.active, !!link.expected);
    assert.ok(link.textWidth <= link.width + 0.5, "Navigation labels must not be clipped");
    assert.ok(Math.abs(link.y - sample.links[0].y) < 0.5, "Section labels must share a row");
    if (sample.mobile) {
      assert.equal(link.height, 44);
      assert.equal(link.y, 44);
      assert.ok(Math.abs(link.width - sample.links[0].width) < 0.5, "Mobile sections need equal space");
    }
  }
  for (const tool of sample.tools) {
    assert.equal(tool.width, sample.mobile ? 44 : 32);
    assert.equal(tool.height, sample.mobile ? 44 : 32);
    if (sample.mobile) assert.equal(tool.y, 0);
  }
}

async function checkStaticNavigation(browser, base) {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    for (const locale of ["/zh", ""]) {
      await page.goto(`${base}${locale}/projects/railway-knowledge/`, { waitUntil: "load" });
      await checkNavigation(page);
      for (const section of ["projects", "blog", "awards"]) {
        const link = page.locator(`#navbar .nav-link[href$="${locale}/${section}/"]`);
        await link.focus();
        await page.keyboard.press("Enter");
        await page.waitForURL(`${base}${locale}/${section}/`);
        await checkNavigation(page);
      }
      await page.locator(".site-mobile-brand").click();
      await page.waitForURL(`${base}${locale}/`);
      await checkNavigation(page);
      await page.goto(`${base}${locale}/blog/python-qt/`, { waitUntil: "load" });
      await checkNavigation(page);
      await page.locator(".blog-toc-inline summary").click();
      const anchor = page.locator(".blog-toc-inline nav a").first();
      const hash = await anchor.getAttribute("href");
      await anchor.click();
      await waitForPageCheck(
        page,
        (hash) => {
          const heading = document.getElementById(decodeURIComponent(hash.slice(1)));
          const top = heading.getBoundingClientRect().top;
          return location.hash === hash && top >= document.getElementById("navbar").getBoundingClientRect().bottom && top < innerHeight;
        },
        hash
      );
    }
  } finally {
    await context.close();
  }
}

module.exports = { checkNavigation, checkStaticNavigation };

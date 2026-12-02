// Puts a footer tangerine into the live Tangi Studio page (no files changed) and screenshots the footer.
// node mock.mjs <geo.json> <A|B> <light|dark> <out.png> [label]
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

const [geoPath, layout, theme, out] = process.argv.slice(2);
const geo = JSON.parse(readFileSync(geoPath, "utf8"))[layout];
const dir = dirname(resolve(geoPath));
const exe = join(homedir(), "Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.addInitScript(t => localStorage.setItem("tangi-theme", t), theme);
await page.route("**/__mock/**", route => route.fulfill({ path: join(dir, route.request().url().split("/__mock/")[1]) }));
await page.goto("http://127.0.0.1:5173/plain.html", { waitUntil: "networkidle" });
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(1200);
const clip = await page.evaluate(({ geo, layout }) => {
  const links = document.querySelector(".pl-links");
  const tang = document.querySelector(".pl-tangerine");
  const lr = links.getBoundingClientRect();
  const subBottom = Math.max(...[...links.querySelectorAll(".pl-link span")].map(e => e.getBoundingClientRect().bottom)) - lr.top;
  links.style.position = "relative";
  links.style.zIndex = "0";
  tang.innerHTML = "";
  tang.style.position = "relative";
  tang.style.zIndex = "1";
  tang.style.pointerEvents = "none";
  tang.style.clipPath = "inset(-800px -800px 0 -800px)";
  tang.style.height = `${geo.h}px`;
  tang.style.marginTop = `${subBottom + 14 - lr.height - geo.dome}px`;
  if (layout === "B") {
    tang.style.width = "100vw";
    tang.style.marginLeft = "calc(50% - 50vw)";
    tang.style.maxWidth = "none";
  }
  const img = new Image();
  img.src = `/__mock/${geo.src}`;
  img.style.cssText = `position:absolute;left:${geo.left}px;top:0;width:${geo.w}px;height:auto;max-width:none`;
  tang.appendChild(img);
  if (layout === "B") {
    const word = document.createElement("div");
    word.textContent = "Tangi Studio";
    const font = getComputedStyle(links.querySelector(".pl-link b")).fontFamily;
    word.style.cssText = `position:absolute;left:0;right:0;top:${geo.fold + 120}px;text-align:center;font:600 168px/1 ${font};letter-spacing:-.045em;color:#FFFBF5`;
    tang.appendChild(word);
  }
  const top = Math.min(lr.top, img.getBoundingClientRect().top) + scrollY - 48;
  return { x: 0, y: top, width: 1440, height: tang.getBoundingClientRect().bottom + scrollY - top };
}, { geo, layout });
await page.waitForFunction(() => [...document.images].every(i => i.complete));
await page.waitForTimeout(300);
await page.screenshot({ path: out, clip, fullPage: true });
await browser.close();
console.log(out, clip);

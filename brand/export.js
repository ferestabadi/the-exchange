// Exports PNG (transparent) and PDF versions of every SVG in brand/logo/.
// Run from the repository root:  node brand/export.js
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "logo");
const sizes = (f) => f.includes("favicon") ? [16, 32, 180, 512] : f.includes("-mark-") ? [512, 1024, 2048] : [1000, 2000, 4000];
(async () => {
  const b = await chromium.launch();
  fs.mkdirSync(path.join(dir, "png"), { recursive: true });
  fs.mkdirSync(path.join(dir, "pdf"), { recursive: true });
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".svg"))) {
    const svg = fs.readFileSync(path.join(dir, f), "utf8");
    const [, vw, vh] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
    for (const w of sizes(f)) {
      const h = Math.round((w * vh) / vw);
      const p = await b.newPage({ viewport: { width: w, height: h } });
      await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${w}" height="${h}"`)}</body></html>`);
      await p.screenshot({ path: path.join(dir, "png", f.replace(".svg", `-${w}.png`)), omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
      await p.close();
    }
    if (!f.includes("favicon")) {
      const p = await b.newPage();
      await p.setContent(`<html><body style="margin:0">${svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${vw}" height="${vh}"`)}</body></html>`);
      await p.pdf({ path: path.join(dir, "pdf", f.replace(".svg", ".pdf")), width: `${vw}px`, height: `${vh}px`, printBackground: true, pageRanges: "1" });
      await p.close();
    }
  }
  await b.close();
})();

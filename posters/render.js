// Renders every poster design to PNG (300 dpi A4) and PDF.
// Run from the repository root:  node posters/render.js [scale]
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const ids = ["folio","dots","circles","kasumi","lilies","wheat","wave","zojoji","nocturne"];
const scale = +(process.argv[2] || 3.125); // 794 css px * 3.125 = 2481 px = A4 at 300 dpi
const out = path.join(__dirname, "out");
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: scale });
  for (const [i, id] of ids.entries()) {
    await p.goto("file://" + path.join(__dirname, "poster.html") + "#" + id);
    await p.reload({ waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    const name = `${String(i + 1).padStart(2, "0")}-${id}`;
    await p.screenshot({ path: path.join(out, name + ".png"), clip: { x: 0, y: 0, width: 794, height: 1123 } });
    console.log(name);
  }
  await b.close();
})();

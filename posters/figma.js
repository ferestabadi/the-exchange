// Turns each poster into an editable SVG for Figma: real text layers,
// vector logos and QR, and the artwork as image layers.
// Usage: node figma.js   ->  posters/figma/NN-id.svg and all-posters.svg
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const IDS = ["folio", "dots", "circles", "kasumi", "lilies", "wheat", "wave", "zojoji", "nocturne"];
const NAMES = ["01 Folio", "02 Spray dots", "03 Watercolour", "04 Kasumi glass", "05 Monet glass",
  "06 Monet wheat", "07 Hokusai band", "08 Ghost print", "09 Nocturne"];
const K = 595.28 / 793.7; // CSS px -> pt, so the Figma frame is exactly A4 (595 x 842)
const W = 595.28, H = 841.89, GAP = 120;
const OUT = path.join(__dirname, "figma");
const n = v => +(v * K).toFixed(2);
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function rgba(c) {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return { fill: c, op: 1 };
  const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
  const hex = "#" + [r, g, b].map(x => Math.round(x).toString(16).padStart(2, "0")).join("");
  return { fill: hex, op: +a };
}

function inlineSvg(file, x, y, w, h, opacity) {
  const src = fs.readFileSync(file, "utf8");
  const vb = src.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const inner = src.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/<title>.*?<\/title>/, "");
  const sx = (w * K) / vb[2], sy = (h * K) / vb[3];
  return `<g${opacity < 1 ? ` opacity="${opacity}"` : ""} transform="translate(${n(x)} ${n(y)}) scale(${sx.toFixed(5)} ${sy.toFixed(5)}) translate(${-vb[0]} ${-vb[1]})">${inner}</g>`;
}

function dataUri(file) {
  const ext = path.extname(file).slice(1).replace("jpg", "jpeg");
  return `data:image/${ext};base64,` + fs.readFileSync(file).toString("base64");
}
const img = (id, href, x, y, w, h, op = 1) =>
  `<image id="${id}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="none"${op < 1 ? ` opacity="${op}"` : ""} href="${href}"/>`;

// Runs in the page: collects text lines, images, rules and boxes
function extract() {
  const page = document.getElementById("page"), card = document.getElementById("card");
  const P = page.getBoundingClientRect();
  const R = r => ({ x: r.left - P.left, y: r.top - P.top, w: r.width, h: r.height });
  const ctx = document.createElement("canvas").getContext("2d");
  const groups = new Map();
  const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node;
  while ((node = walker.nextNode())) {
    const t = node.textContent;
    if (!t.trim()) continue;
    const el = node.parentElement, cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const block = el.closest("h1,p,.cats b,.cats em,.cats span") || el;
    const upper = cs.textTransform === "uppercase";
    const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    const size = parseFloat(cs.fontSize);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${size}px "${family}"`;
    const desc = ctx.measureText("Hg").fontBoundingBoxDescent;
    const lines = [];
    const re = /\S+/g; let m;
    while ((m = re.exec(t))) {
      range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
      const b = range.getClientRects()[0];
      if (!b) continue;
      let line = lines.find(l => Math.abs(l.top - b.top) < 2);
      if (!line) { line = { top: b.top, bottom: b.bottom, x: b.left, words: [] }; lines.push(line); }
      line.words.push(m[0]);
    }
    if (!groups.has(block)) groups.set(block, { name: (block.className || block.tagName).toString(), runs: [] });
    for (const l of lines) {
      let text = l.words.join(" ");
      if (upper) text = text.toUpperCase();
      groups.get(block).runs.push({
        text, x: l.x - P.left, y: l.bottom - desc - P.top, family, size,
        weight: cs.fontWeight, style: cs.fontStyle, ls: cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing),
        color: cs.color
      });
    }
  }
  const texts = [...groups.values()];

  const images = [...page.querySelectorAll("img")].map(i => {
    const cs = getComputedStyle(i), r = R(i.getBoundingClientRect());
    const pl = parseFloat(cs.paddingLeft), pt = parseFloat(cs.paddingTop);
    return {
      src: i.getAttribute("src"), cls: i.className || "image", box: r, bg: cs.backgroundColor,
      content: { x: r.x + pl, y: r.y + pt, w: r.w - 2 * pl, h: r.h - 2 * pt },
      opacity: +cs.opacity, inCard: card.contains(i)
    };
  });

  // Hairlines and frames drawn with CSS borders (the card's own edge is baked into its image)
  const rules = [];
  for (const el of page.querySelectorAll("*")) {
    if (el === card) continue;
    const cs = getComputedStyle(el), r = R(el.getBoundingClientRect());
    const side = s => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none" ? { w: parseFloat(cs[`border${s}Width`]), c: cs[`border${s}Color`] } : null;
    const t = side("Top"), b = side("Bottom"), l = side("Left"), rt = side("Right");
    if (t && b && l && rt) rules.push({ type: "rect", ...r, w0: t.w, c: t.c });
    else {
      if (t) rules.push({ type: "line", x1: r.x, y1: r.y + t.w / 2, x2: r.x + r.w, y2: r.y + t.w / 2, w0: t.w, c: t.c });
      if (b) rules.push({ type: "line", x1: r.x, y1: r.y + r.h - b.w / 2, x2: r.x + r.w, y2: r.y + r.h - b.w / 2, w0: b.w, c: b.c });
    }
  }
  const cardCls = card.className;
  return { texts, images, rules, card: R(card.getBoundingClientRect()), cardCls, page: { w: P.width, h: P.height } };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "figma-"));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  const posters = [];

  for (let i = 0; i < IDS.length; i++) {
    const id = IDS[i], name = NAMES[i];
    await pg.goto("about:blank");
    await pg.goto("file://" + path.join(__dirname, "poster.html") + "#" + id);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForLoadState("networkidle");
    await pg.waitForTimeout(400);
    const d = await pg.evaluate(extract);
    const isBare = d.cardCls.includes("bare");
    const isPaper = d.cardCls.includes("paper") && !d.cardCls.includes("ghost");

    // 1. Background art: everything except the card, text, logos and frames
    const hideFront = `.stage,.credit{visibility:hidden!important}
      .page>img,.page>div:not(.bg):not(.grain):not(.stage):not([style*="url("]){visibility:hidden!important}`;
    let style = await pg.addStyleTag({ content: hideFront });
    const bgFile = path.join(tmp, id + "-bg.jpg");
    await pg.screenshot({ path: bgFile, type: "jpeg", quality: 86, clip: { x: 0, y: 0, width: 794, height: 1123 } });
    await style.evaluate(s => s.remove());

    // 2. Card surface (paper: transparent PNG with its shadow; glass/ghost: the blurred backdrop crop)
    let cardLayer = "";
    if (!isBare) {
      const m = 85, c = d.card;
      const clip = { x: Math.max(0, c.x - m), y: Math.max(0, c.y - m) };
      clip.width = Math.min(794, c.x + c.w + m) - clip.x;
      clip.height = Math.min(1123, c.y + c.h + m) - clip.y;
      const front = `.card>*,.credit{visibility:hidden!important}
        .page>img,.page>div:not(.bg):not(.grain):not(.stage):not([style*="url("]){visibility:hidden!important}`;
      const cardFile = path.join(tmp, id + "-card.png");
      if (isPaper) {
        style = await pg.addStyleTag({ content: front + `html,body,.page{background:transparent!important}.bg,.grain,.page>div[style*="url("]{visibility:hidden!important}` });
        await pg.screenshot({ path: cardFile, clip, omitBackground: true });
      } else {
        style = await pg.addStyleTag({ content: front });
        await pg.screenshot({ path: cardFile, clip });
      }
      await style.evaluate(s => s.remove());
      cardLayer = `<g id="Card">${img("Card surface", dataUri(cardFile), clip.x, clip.y, clip.width, clip.height)}</g>`;
    }

    // 3. Rules and frames
    const rules = d.rules.map((r, k) => {
      const { fill, op } = rgba(r.c);
      return r.type === "rect"
        ? `<rect id="Frame" x="${n(r.x + r.w0 / 2)}" y="${n(r.y + r.w0 / 2)}" width="${n(r.w - r.w0)}" height="${n(r.h - r.w0)}" fill="none" stroke="${fill}" stroke-opacity="${op}" stroke-width="${n(r.w0)}"/>`
        : `<line id="Rule ${k + 1}" x1="${n(r.x1)}" y1="${n(r.y1)}" x2="${n(r.x2)}" y2="${n(r.y2)}" stroke="${fill}" stroke-opacity="${op}" stroke-width="${n(r.w0)}"/>`;
    }).join("");

    // 4. Logos, QR, watermark
    const label = { iba: "IBA logo", ibacc: "IBACC logo", logo: "The Exchange logo", qr: "QR code" };
    const imgs = d.images.map(im => {
      const file = path.join(__dirname, im.src);
      const nm = label[im.cls] || "Temple watermark";
      let out = "";
      const { fill, op } = rgba(im.bg);
      if (op > 0) out += `<rect id="${nm} pad" x="${n(im.box.x)}" y="${n(im.box.y)}" width="${n(im.box.w)}" height="${n(im.box.h)}" fill="${fill}"/>`;
      const c = im.content;
      out += file.endsWith(".svg")
        ? `<g id="${nm}">${inlineSvg(file, c.x, c.y, c.w, c.h, im.opacity)}</g>`
        : img(nm, dataUri(file), c.x, c.y, c.w, c.h, im.opacity);
      return out;
    }).join("");

    // 5. Text layers
    const texts = d.texts.map(g => {
      const nm = g.runs.map(r => r.text).join(" ").slice(0, 40);
      const spans = g.runs.map(r => {
        const { fill, op } = rgba(r.color);
        return `<tspan x="${n(r.x)}" y="${n(r.y)}" font-family="${r.family}" font-size="${n(r.size)}" font-weight="${r.weight}"${r.style !== "normal" ? ` font-style="${r.style}"` : ""}${r.ls ? ` letter-spacing="${n(r.ls)}"` : ""} fill="${fill}"${op < 1 ? ` fill-opacity="${op}"` : ""}>${esc(r.text)}</tspan>`;
      }).join("");
      return `<text id="${esc(nm)}" xml:space="preserve">${spans}</text>`;
    }).join("\n");

    const body = `<g id="Background">${img("Background art", dataUri(bgFile), 0, 0, 794, 1123)}</g>
${cardLayer}
<g id="Lines">${rules}</g>
<g id="Logos and QR">${imgs}</g>
<g id="Text">
${texts}
</g>`;
    posters.push({ id, name, body });
    const file = `${String(i + 1).padStart(2, "0")}-${id}.svg`;
    fs.writeFileSync(path.join(OUT, file),
      `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<g id="${name}">
${body}
</g>
</svg>`);
    console.log("wrote", file);
  }

  const total = IDS.length * W + (IDS.length - 1) * GAP;
  fs.writeFileSync(path.join(OUT, "all-posters.svg"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${total.toFixed(2)}" height="${H}" viewBox="0 0 ${total.toFixed(2)} ${H}">
${posters.map((p, i) => `<g id="${p.name}" transform="translate(${(i * (W + GAP)).toFixed(2)} 0)">\n${p.body}\n</g>`).join("\n")}
</svg>`);
  console.log("wrote all-posters.svg");
  await browser.close();
})();

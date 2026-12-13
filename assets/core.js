/*
  THE EXCHANGE — shared engine
  ---------------------------------------------------------------
  Page switching, scroll reveals, filters and the submit form,
  shared by every design concept. Each design only decides how
  things LOOK; this file decides how they WORK.

  Pages are addressed with the part of the link after "#":
    #/            home
    #/hub         all content (Ledger / Index / Works ...)
    #/about       about
    #/submit      submit
    #/piece/<id>  one piece, e.g. #/piece/the-tong-economy
*/
(function () {
  const D = window.EXCHANGE;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const EX = (window.EX = {
    data: D,
    items: D.items,
    reduce,
    byId: (id) => D.items.find((i) => i.id === id),
    types: () => [...new Set(D.items.map((i) => i.type))],
    count: (t) => D.items.filter((i) => i.type === t).length,

    esc: (s) =>
      String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),

    date: (d, style = "long") =>
      new Date(d + "T00:00:00").toLocaleDateString("en-GB", style === "short" ? { day: "numeric", month: "short", year: "numeric" } : { month: "long", year: "numeric" }),

    byline: (i) => EX.esc(i.author) + (i.cohort ? ", " + EX.esc(i.cohort) : ""),

    /* Placeholder image block. Swap for <img> later. */
    ph: (i, cls = "", label = true) =>
      `<div class="ph ${cls}" style="--tone:${i.tone}" aria-hidden="true">${label ? `<span>${EX.esc(i.type)}</span>` : ""}</div>`,

    /* Filter buttons for the hub page. */
    filters: (cls = "filters", allLabel = "All") =>
      `<div class="${cls}" role="toolbar" aria-label="Filter by type">
        <button type="button" data-filter="*" aria-pressed="true">${allLabel} <sup>${D.items.length}</sup></button>
        ${EX.types()
          .map((t) => `<button type="button" data-filter="${EX.esc(t)}" aria-pressed="false">${EX.esc(t)} <sup>${EX.count(t)}</sup></button>`)
          .join("")}
      </div>`,

    /* Submit page body: shared structure, styled by each design. */
    submitBody: () => {
      const url = D.submitFormUrl;
      return `
      <div class="sub-options">
        <div class="sub-option">
          <p class="sub-k">Option A</p>
          <h3>Submit through the form</h3>
          <p>A short Google Form. Attach a document, a link to a video or audio file, or a folder of photographs.</p>
          ${url ? `<a class="btn" href="${EX.esc(url)}" target="_blank" rel="noopener">Open the form</a>` : `<span class="btn is-disabled" aria-disabled="true">Form opens soon</span>`}
        </div>
        <form class="sub-option sub-form" novalidate>
          <p class="sub-k">Option B</p>
          <h3>Submit here</h3>
          <label><span>Name</span><input name="name" autocomplete="name" required></label>
          <div class="sub-row">
            <label><span>Programme &amp; batch</span><input name="cohort" placeholder="e.g. BBA 28"></label>
            <label><span>Email</span><input name="email" type="email" autocomplete="email" required></label>
          </div>
          <label><span>Format</span>
            <select name="type">${["Essay", "Opinion", "Interview", "Photo essay", "Video", "Podcast", "Letter", "Something else"].map((t) => `<option>${t}</option>`).join("")}</select>
          </label>
          <label><span>Working title</span><input name="title"></label>
          <label><span>Link to your work</span><input name="link" type="url" placeholder="Google Drive, Dropbox, YouTube…"></label>
          <label><span>A note to the editors</span><textarea name="note" rows="4"></textarea></label>
          <button class="btn" type="submit">Send submission</button>
          <p class="sub-msg" role="status" aria-live="polite"></p>
        </form>
      </div>`;
    },

    /* Reveal elements marked data-reveal as they scroll into view. */
    reveal(root = document) {
      const els = root.querySelectorAll("[data-reveal]");
      if (reduce || !("IntersectionObserver" in window)) {
        els.forEach((e) => e.classList.add("in"));
        return;
      }
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add("in");
              io.unobserve(en.target);
            }
          }),
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      els.forEach((e, n) => {
        if (!e.style.getPropertyValue("--i")) e.style.setProperty("--i", n % 8);
        io.observe(e);
      });
    },

    wire(root) {
      // Filters
      const bar = root.querySelector("[data-filter]")?.parentElement;
      if (bar) {
        bar.addEventListener("click", (ev) => {
          const b = ev.target.closest("[data-filter]");
          if (!b) return;
          const f = b.dataset.filter;
          bar.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", x === b));
          root.querySelectorAll("[data-type]").forEach((el) => {
            const show = f === "*" || el.dataset.type === f;
            el.classList.toggle("is-hidden", !show);
            if (show && !reduce) {
              el.classList.remove("pop");
              void el.offsetWidth;
              el.classList.add("pop");
            }
          });
        });
      }
      // Submit form (preview only — nothing is sent)
      const form = root.querySelector(".sub-form");
      if (form) {
        form.addEventListener("submit", (ev) => {
          ev.preventDefault();
          const msg = form.querySelector(".sub-msg");
          if (!form.name.value.trim() || !form.email.value.includes("@")) {
            msg.textContent = "Please add your name and an email address.";
            return;
          }
          msg.textContent = "Thank you. This is a preview, so nothing was sent yet.";
          form.classList.add("is-sent");
        });
      }
    },

    /*
      router(views, opts)
      views: { home(){}, hub(){}, about(){}, submit(){}, piece(id){} } — each returns HTML.
      opts.outMs: how long the exit animation runs before the page swaps.
      opts.after(name, app): called after each render.
    */
    router(views, opts = {}) {
      const app = document.getElementById("app");
      const outMs = reduce ? 0 : opts.outMs ?? 320;
      let first = true;
      const parse = () => {
        const [name, param] = location.hash.replace(/^#\/?/, "").split("/");
        return { name: views[name] ? name : "home", param: param && decodeURIComponent(param) };
      };
      const render = async () => {
        const { name, param } = parse();
        if (!first) {
          document.documentElement.classList.add("is-leaving");
          await new Promise((r) => setTimeout(r, outMs));
        }
        app.innerHTML = views[name](param);
        app.dataset.view = name;
        document.querySelectorAll("[data-nav]").forEach((a) => {
          const on = a.dataset.nav === name || (name === "piece" && a.dataset.nav === "hub");
          a.classList.toggle("active", on);
          on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
        });
        window.scrollTo(0, 0);
        EX.wire(app);
        EX.reveal(app);
        opts.after && opts.after(name, app, first);
        requestAnimationFrame(() => {
          document.documentElement.classList.remove("is-leaving");
          document.documentElement.classList.add("is-entering");
          requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove("is-entering")));
        });
        if (!first) app.focus({ preventScroll: true });
        first = false;
      };
      addEventListener("hashchange", render);
      render();
    }
  });
})();

/* Pitch-only: small bar to jump between the five concepts.
   Shown when <body data-concept="1..5">. Delete once a design is chosen. */
(function () {
  const n = +document.body.dataset.concept;
  if (!n) return;
  const names = ["01-folio", "02-broadsheet", "03-gallery", "04-index", "05-quarterly"];
  const prev = names[(n + 3) % 5], next = names[n % 5];
  const bar = document.createElement("nav");
  bar.className = "concept-bar";
  bar.setAttribute("aria-label", "Design concepts");
  bar.innerHTML = `<a href="../${prev}/index.html" aria-label="Previous concept">&larr;</a><b>Concept ${n} of 5</b><a href="../${next}/index.html" aria-label="Next concept">&rarr;</a><a href="../../index.html">All concepts</a>`;
  document.body.appendChild(bar);
  let last = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    bar.classList.toggle("is-tucked", y > last && y > 300);
    last = y;
  }, { passive: true });
})();

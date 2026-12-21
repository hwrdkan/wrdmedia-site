/* ===== CONFIG: everything editable lives here ===== */
const CONFIG = {
  businessName: "WRD Media",
  email: "hk@wrdmedia.com",
  phone: "(469) 213-0162",
  phoneTel: "+14692130162",
  social: [
    { name: "Facebook", url: "https://www.facebook.com/hwrdkan/", icon: "facebook-icon.png" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/howardkan", icon: "linkedin-icon.png" },
  ],
  city: "Frisco, TX",
  timezone: "America/Chicago",
  bookingWorkerUrl: "https://wrdmedia-booking.hwrdkan.workers.dev",
  bookingDaysAhead: 14,
  formEndpoint: "https://formsubmit.co/ajax/3e8812d2bea3df413e5668aa60fa757e",
};
/* ===================================================== */

const $ = (s, r = document) => r.querySelector(s);
const show = (el, on = true) => { if (el) el.hidden = !on; };
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Keep static HTML contact links synchronized with CONFIG
document.querySelectorAll("[data-phone-link]").forEach(a => { a.href = "tel:" + CONFIG.phoneTel; a.textContent = CONFIG.phone; });
document.querySelectorAll("[data-email-link]").forEach(a => { a.href = "mailto:" + CONFIG.email; a.textContent = CONFIG.email; });

function socialLinks() {
  const group = document.createElement("div");
  group.className = "social-links";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Howard Kan on social media");
  for (const { name, url, icon } of CONFIG.social) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", name + " (opens in a new tab)");
    const image = document.createElement("img");
    image.src = `/assets/email-signature/${icon}`;
    image.alt = "";
    image.width = 22;
    image.height = 22;
    link.append(image);
    group.append(link);
  }
  return group;
}

// Only inject .social-links if not already present statically in HTML (prevents CLS and duplicates)
const contactHead = $("#book .close__head");
if (contactHead && !$(".social-links", contactHead)) {
  const direct = $(".direct", contactHead);
  if (direct) direct.after(socialLinks());
}
const footTop = $(".foot__top");
if (footTop && !$(".social-links", footTop.parentElement)) {
  footTop.append(socialLinks());
}

const fmtTime = iso => new Intl.DateTimeFormat("en-US", { timeZone: CONFIG.timezone, hour: "numeric", minute: "2-digit" }).format(new Date(iso));
const fmtDay = (iso, opts) => new Intl.DateTimeFormat("en-US", { timeZone: CONFIG.timezone, ...opts }).format(new Date(iso));
const dayKey = iso => new Intl.DateTimeFormat("en-CA", { timeZone: CONFIG.timezone }).format(new Date(iso));

/* ---------- Top bar scrolled border ---------- */
(function barState() {
  const bar = $("#bar");
  if (!bar) return;
  const set = () => bar.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", set, { passive: true });
  set();
})();

/* ---------- Scroll reveal ---------- */
(function reveal() {
  const els = [...document.querySelectorAll(".reveal, .rule")];
  if (reduceMotion() || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
  const io = new IntersectionObserver(list => list.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
  els.forEach(e => io.observe(e));
})();

/* ---------- Infographics ---------- */
(function infographics() {
  const reduce = reduceMotion();

  const person = (cls, i, qx, qy, tx, ty, gx, gy) =>
    '<g transform="translate(' + qx + ',' + qy + ')"><g class="pp ghost"><circle cx="0" cy="-10" r="7"/><path d="M-13 14a13 13 0 0 1 26 0z"/></g><g class="pi pi--' + cls + '" style="--i:' + i + ';--gx:' + (gx - qx) + 'px;--gy:' + (gy - qy) + 'px;--fx:' + (tx - qx) + 'px;--fy:' + (ty - qy) + 'px">' +
    '<g class="pp"><circle cx="0" cy="-10" r="7"/><path d="M-13 14a13 13 0 0 1 26 0z"/></g></g></g>';
  function funnel(cfg) {
    let s = '<svg class="' + cfg.cls + '" viewBox="0 0 ' + cfg.w + ' ' + cfg.h + '" focusable="false">';
    s += '<text class="t" x="' + cfg.shopX + '" y="' + cfg.shopY + '" text-anchor="' + cfg.shopA + '">shoppers</text>';
    s += '<text class="t t--gold" x="' + cfg.buyX + '" y="' + cfg.buyY + '" text-anchor="' + cfg.buyA + '">pre-sold buyers</text>';
    s += '<rect class="gate" x="' + (cfg.gx - 54) + '" y="' + (cfg.gy - 60) + '" width="108" height="120" rx="14"/>';
    s += '<path class="cube" d="M' + (cfg.gx - 22) + ' ' + (cfg.gy - 4) + 'h32v32h-32z M' + (cfg.gx - 22) + ' ' + (cfg.gy - 4) + 'l14-14h32l-14 14 M' + (cfg.gx + 24) + ' ' + (cfg.gy - 18) + 'v32l-14 14"/>';
    s += '<text class="t" x="' + cfg.gx + '" y="' + (cfg.gy + 87) + '" text-anchor="middle">sees it in 3D,</text>';
    s += '<text class="t" x="' + cfg.gx + '" y="' + (cfg.gy + 108) + '" text-anchor="middle">agrees to price</text>';
    let b = 0, r = 0;
    cfg.roles.forEach((role, i) => {
      const q = cfg.queue(i);
      if (role === "b") { const f = cfg.buyer(b++); s += person("buyer", i, q[0], q[1], f[0], f[1], cfg.gx, cfg.gy); }
      else { const f = cfg.reject(r++); s += person("reject", i, q[0], q[1], f[0], f[1], cfg.gx, cfg.gy); }
    });
    s += '<text class="t" x="' + cfg.rejX + '" y="' + cfg.rejY + '" text-anchor="middle">filtered out</text></svg>';
    return s;
  }
  const holder = $("[data-funnel]");
  if (holder) {
    holder.innerHTML =
      funnel({ cls: "fun fun-d", w: 900, h: 372, gx: 450, gy: 165, shopX: 60, shopY: 78, shopA: "start", buyX: 650, buyY: 78, buyA: "start",
        roles: "bbbrbbbbrb".split(""), queue: i => [60 + (i % 5) * 46, 130 + Math.floor(i / 5) * 64],
        buyer: k => [650 + (k % 4) * 56, 130 + Math.floor(k / 4) * 64], reject: k => [392 + k * 52, 322], rejX: 418, rejY: 362 }) +
      funnel({ cls: "fun fun-m", w: 360, h: 450, gx: 180, gy: 205, shopX: 180, shopY: 30, shopA: "middle", buyX: 130, buyY: 432, buyA: "middle",
        roles: "bbrbb".split(""), queue: i => [50 + i * 65, 80],
        buyer: k => [40 + k * 60, 385], reject: () => [310, 385], rejX: 310, rejY: 432 });
  }

  const loops = new Set(["funnel", "ad-burn", "phone", "minichat", "stale-bid"]);
  const items = [...document.querySelectorAll("[data-info]")];
  if (reduce || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(list => list.forEach(en => {
    const kind = en.target.dataset.info;
    if (en.isIntersecting) { en.target.classList.add("play"); if (!loops.has(kind)) io.unobserve(en.target); }
    else if (loops.has(kind)) en.target.classList.remove("play");
  }), { threshold: 0.25 });
  items.forEach(e => io.observe(e));

  document.querySelectorAll(".mini-search__result").forEach(result => {
    const typed = $(".mini-search__typed", result);
    const pending = $(".mini-search__pending", result);
    if (!typed || !pending) return;
    const answer = typed.textContent;
    let frame;
    const startTyping = event => {
      if (event.animationName !== "overviewDropdown") return;
      cancelAnimationFrame(frame);
      typed.textContent = "";
      pending.textContent = answer;
      const typeAt = performance.now() + 360;
      const type = now => {
        const progress = Math.max(0, Math.min(1, (now - typeAt) / 1450));
        const length = Math.floor(progress * answer.length);
        typed.textContent = answer.slice(0, length);
        pending.textContent = answer.slice(length);
        if (progress < 1) frame = requestAnimationFrame(type);
      };
      frame = requestAnimationFrame(type);
    };
    result.addEventListener("animationstart", startTyping);
    result.addEventListener("animationiteration", startTyping);
    result.addEventListener("animationcancel", event => {
      if (event.animationName !== "overviewDropdown") return;
      cancelAnimationFrame(frame);
      typed.textContent = answer;
      pending.textContent = "";
    });
  });
})();

/* ---------- Sticky CTA: hide on #book, footer, and active form inputs (WCAG 2.4.11) ---------- */
(function stickyCta() {
  const bar = $(".sticky-cta");
  if (!bar) return;
  let bookVis = false, footVis = false, fieldFocused = false;
  const sync = () => bar.classList.toggle("is-hidden", bookVis || footVis || fieldFocused);

  if ("IntersectionObserver" in window) {
    const book = $("#book");
    const foot = $("footer.foot");
    if (book) new IntersectionObserver(l => { bookVis = l[0].isIntersecting; sync(); }, { threshold: 0 }).observe(book);
    if (foot) new IntersectionObserver(l => { footVis = l[0].isIntersecting; sync(); }, { threshold: 0 }).observe(foot);
  }
  document.addEventListener("focusin", e => {
    if (e.target && e.target.matches("input, textarea, select")) { fieldFocused = true; sync(); }
  });
  document.addEventListener("focusout", () => {
    setTimeout(() => {
      const a = document.activeElement;
      fieldFocused = !!(a && a.matches && a.matches("input, textarea, select"));
      sync();
    }, 60);
  });
})();

/* ---------- Scroll progress line ---------- */
(function progress() {
  const bar = $("#progress");
  if (!bar || reduceMotion()) return;
  let q = false;
  const draw = () => {
    q = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0).toFixed(4) + ")";
  };
  const queue = () => { if (!q) { q = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  draw();
})();

/* ---------- 3D coverflow: dynamic height, dedicated bottom control bar, full keyboard + SR ---------- */
(function coverflow() {
  document.querySelectorAll("[data-coverflow]").forEach(root => {
    const stage = root.querySelector(".cf3d__stage"), cardsEl = root.querySelector(".cf3d__cards");
    const items = [...root.querySelectorAll("[data-cf-item]")];
    const n = items.length;
    if (!stage || !cardsEl || n < 2) return;
    root.dataset.ready = "";
    let active = Math.min(n - 1, Math.max(0, parseInt(root.dataset.start || "0", 10) || 0));
    const rel = i => { const raw = i - active; return raw > n / 2 ? raw - n : raw < -n / 2 ? raw + n : raw; };

    const controls = document.createElement("div");
    controls.className = "cf3d__choices";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Choose a service");
    const choices = items.map((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = item.querySelector("h3").textContent;
      button.addEventListener("click", () => go(index, true));
      controls.append(button);
      return button;
    });
    root.insertBefore(controls, stage);

    const bar = document.createElement("div");
    bar.className = "cf3d__bar";
    const arrow = (dir, label) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "cf3d__arrow cf3d__arrow--" + (dir < 0 ? "prev" : "next"); b.setAttribute("aria-label", label);
      b.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="' + (dir < 0 ? "M12 15l-5-5 5-5" : "M8 15l5-5-5-5") + '" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      b.addEventListener("click", () => go(active + dir, true));
      return b;
    };
    const counter = document.createElement("span");
    counter.className = "cf3d__count";
    counter.setAttribute("aria-hidden", "true");
    bar.append(arrow(-1, "Previous service"), counter, arrow(1, "Next service"));
    stage.insertAdjacentElement("afterend", bar);

    const live = document.createElement("p");
    live.className = "sr-only";
    live.setAttribute("aria-live", "polite");
    root.append(live);

    function syncHeight() {
      let maxH = 0;
      items.forEach(el => {
        const inner = el.querySelector(".cf3d__in");
        if (!inner) return;
        const prevH = inner.style.height;
        inner.style.height = "auto";
        maxH = Math.max(maxH, Math.ceil(inner.scrollHeight));
        inner.style.height = prevH;
      });
      if (maxH > 0) stage.style.minHeight = (maxH + 12) + "px";
    }

    function render(announce) {
      items.forEach((el, i) => {
        const o = rel(i), center = o === 0, vis = Math.abs(o) <= 1;
        el.style.transform = center ? "translateX(0%) translateZ(0) rotateY(0deg) scale(1)"
          : o < 0 ? "translateX(-62%) translateZ(-120px) rotateY(38deg) scale(0.78)" : "translateX(62%) translateZ(-120px) rotateY(-38deg) scale(0.78)";
        el.style.opacity = !vis ? 0 : center ? 1 : 0.62;
        el.style.zIndex = center ? 3 : 1;
        el.style.pointerEvents = vis ? "auto" : "none";
        el.dataset.state = center ? "center" : vis ? "side" : "hidden";
        el.setAttribute("aria-hidden", center ? "false" : "true");
        el.querySelectorAll("a,button").forEach(c => { if (center) c.removeAttribute("tabindex"); else c.setAttribute("tabindex", "-1"); });
      });
      choices.forEach((button, index) => button.setAttribute("aria-pressed", String(index === active)));
      counter.textContent = (active + 1) + " / " + n;
      if (announce) {
        const title = items[active].querySelector("h3")?.textContent || "";
        live.textContent = "Showing service " + (active + 1) + " of " + n + ": " + title;
      }
    }
    function go(i, announce) { active = (i + n) % n; render(announce); }

    let sx = null, swiped = false;
    cardsEl.addEventListener("pointerdown", e => { sx = e.clientX; swiped = false; });
    cardsEl.addEventListener("pointerup", e => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      swiped = Math.abs(dx) > 40;
      if (swiped) go(active + (dx < 0 ? 1 : -1), true);
      sx = null;
    });
    cardsEl.addEventListener("pointercancel", () => { sx = null; });
    cardsEl.addEventListener("pointerleave", () => { sx = null; });
    cardsEl.addEventListener("click", e => {
      if (swiped) { e.preventDefault(); e.stopPropagation(); swiped = false; return; }
      const card = e.target.closest("[data-cf-item]");
      if (card && card.dataset.state !== "center") { e.preventDefault(); e.stopPropagation(); go(items.indexOf(card), true); }
    }, true);
    root.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1, true); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1, true); }
    });

    render(false);
    syncHeight();
    if ("ResizeObserver" in window) {
      let rqf = 0;
      const ro = new ResizeObserver(() => { cancelAnimationFrame(rqf); rqf = requestAnimationFrame(syncHeight); });
      ro.observe(stage);
    } else {
      addEventListener("resize", syncHeight);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncHeight);
  });
})();

/* ---------- Scroll moment: "How it works" build line ---------- */
(function stepsTrack() {
  const ol = $(".steps");
  if (!ol) return;
  const items = [...ol.children];
  const reduce = reduceMotion();
  function draw() {
    const r = ol.getBoundingClientRect(), vh = innerHeight, mark = vh * 0.62;
    const p = reduce ? 1 : Math.min(1, Math.max(0, (mark - r.top) / r.height));
    ol.style.setProperty("--p", p.toFixed(4));
    items.forEach(li => li.classList.toggle("is-lit", reduce || li.getBoundingClientRect().top + 44 < mark));
  }
  draw();
  if (reduce) return;
  let q = false;
  const queue = () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; draw(); }); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
})();

/* ---------- Streamlined 2-step booking + direct message toggle ---------- */
(function bookingFlow() {
  const root = $("[data-flow]");
  if (!root || !$("#b-days")) return;

  const bookSection = $("#book");
  const dots = [...root.querySelectorAll(".flow__steps i")];
  const statusEl = $("#flow-status");
  const slidePick = $("#step-pick"), slideDetails = $("#step-details"), slideMsg = $("#step-message");
  const days = $("#b-days"), times = $("#b-times"), form = $("#b-form"), done = $("#b-done"), fallback = $("#b-fallback");
  const chosen = $("#b-chosen"), submit = $("#b-submit"), err = $("#b-error");
  const msgForm = $("#m-form"), msgBtn = $("#m-submit"), msgErr = $("#m-error"), msgDone = $("#m-done");
  const emailOk = v => /^\S+@\S+\.\S+$/.test(v);

  let byDay = {}, picked = null, loaded = false;

  function setStep(stepNum, activeSlide, headingText) {
    [slidePick, slideDetails, slideMsg].forEach(s => show(s, s === activeSlide));
    dots.forEach((d, i) => d.classList.toggle("on", i < stepNum));
    if (statusEl && headingText) statusEl.textContent = headingText;
    const heading = activeSlide && activeSlide.querySelector("h3");
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
  }

  function showFallback(msg) {
    show(days, false); show(times, false);
    fallback.innerHTML = "";
    const p = document.createElement("p");
    p.textContent = msg || "Live calendar slots are unavailable right now. Send a quick message below or call " + CONFIG.phone + ".";
    const row = document.createElement("div");
    row.className = "row";
    const msgCta = document.createElement("button");
    msgCta.type = "button"; msgCta.className = "btn"; msgCta.textContent = "Send a message instead";
    msgCta.addEventListener("click", () => setStep(1, slideMsg, "Send a message to WRD Media"));
    const callCta = document.createElement("a");
    callCta.className = "btn btn--ghost"; callCta.href = "tel:" + CONFIG.phoneTel; callCta.textContent = "Call " + CONFIG.phone;
    row.append(msgCta, callCta);
    fallback.append(p, row);
    show(fallback, true);
  }

  function loadAvailability() {
    if (loaded) return;
    loaded = true;
    if (!CONFIG.bookingWorkerUrl) { showFallback(); return; }
    days.innerHTML = '<p class="flow__hint" style="grid-column:1/-1">Loading open times...</p>';
    const base = CONFIG.bookingWorkerUrl.replace(/\/$/, "");
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 10000);
    fetch(base + "/availability?days=" + CONFIG.bookingDaysAhead, { signal: ctl.signal })
      .then(r => { if (!r.ok) throw new Error("avail " + r.status); return r.json(); })
      .then(data => {
        clearTimeout(t);
        byDay = {};
        (data.slots || []).forEach(s => { (byDay[dayKey(s)] ||= []).push(s); });
        const keys = Object.keys(byDay).sort();
        if (!keys.length) { showFallback("No open times in the next two weeks. Send a message or call " + CONFIG.phone + " and we'll find a time."); return; }
        renderDays(keys);
      })
      .catch(() => showFallback());
  }

  // Lazy-load calendar availability when approaching #book or clicking a #book link
  if (bookSection && "IntersectionObserver" in window) {
    const bio = new IntersectionObserver(list => {
      if (list[0].isIntersecting) { loadAvailability(); bio.disconnect(); }
    }, { rootMargin: "400px 0px" });
    bio.observe(bookSection);
  } else {
    loadAvailability();
  }
  document.querySelectorAll('a[href="#book"], a[href="/#book"], a[href="#contact"]').forEach(a => {
    a.addEventListener("click", loadAvailability, { once: true });
  });

  function renderDays(keys) {
    days.textContent = "";
    keys.forEach((k, idx) => {
      const first = byDay[k][0];
      const b = document.createElement("button");
      b.type = "button"; b.className = "day";
      b.setAttribute("aria-label", fmtDay(first, { weekday: "long", month: "long", day: "numeric" }));
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = "<small></small><b></b><small></small>";
      const [wd, mo, dn] = b.querySelectorAll("small, b");
      wd.textContent = fmtDay(first, { weekday: "short" });
      mo.textContent = fmtDay(first, { day: "numeric" });
      dn.textContent = fmtDay(first, { month: "short" });
      b.addEventListener("click", () => {
        days.querySelectorAll(".day").forEach(x => { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
        b.classList.add("on");
        b.setAttribute("aria-pressed", "true");
        renderTimes(k);
      });
      days.append(b);
      if (idx === 0) { b.classList.add("on"); b.setAttribute("aria-pressed", "true"); renderTimes(k); }
    });
  }

  function renderTimes(k) {
    times.textContent = "";
    const h = document.createElement("h4");
    h.textContent = fmtDay(byDay[k][0], { weekday: "long", month: "long", day: "numeric" }) + " (Central Time)";
    times.append(h);
    byDay[k].forEach(s => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "slot"; b.textContent = fmtTime(s);
      b.addEventListener("click", () => {
        picked = s;
        chosen.textContent = fmtDay(s, { weekday: "long", month: "long", day: "numeric" }) + " at " + fmtTime(s) + " CT";
        show(done, false); show(form, true); show(err, false);
        setStep(2, slideDetails, "Step 2 of 2: Enter your details to confirm " + chosen.textContent);
      });
      times.append(b);
    });
    show(times, true);
  }

  $("#b-back")?.addEventListener("click", () => {
    show(err, false);
    setStep(1, slidePick, "Step 1 of 2: Pick a day and time");
  });
  $("#to-message")?.addEventListener("click", () => {
    show(msgErr, false); show(msgDone, false); show(msgForm, true);
    setStep(1, slideMsg, "Send a direct message to WRD Media");
  });
  $("#to-calendar")?.addEventListener("click", () => {
    loadAvailability();
    setStep(1, slidePick, "Step 1 of 2: Pick a day and time");
  });

  function clearInvalid(fEl) {
    fEl.querySelectorAll("[aria-invalid]").forEach(el => el.removeAttribute("aria-invalid"));
  }

  form?.addEventListener("submit", e => {
    e.preventDefault();
    show(err, false);
    clearInvalid(form);
    const f = new FormData(form);
    if (f.get("company_site")) return;
    const nameIn = form.elements.name, emailIn = form.elements.email;
    const name = (f.get("name") || "").trim(), email = (f.get("email") || "").trim();
    const phone = (f.get("phone") || "").trim(), business = (f.get("business") || "").trim(), notes = (f.get("notes") || "").trim();

    if (!name) {
      nameIn.setAttribute("aria-invalid", "true");
      err.textContent = "Please enter your name."; show(err, true); nameIn.focus(); return;
    }
    if (!emailOk(email)) {
      emailIn.setAttribute("aria-invalid", "true");
      err.textContent = "Please enter a valid email address."; show(err, true); emailIn.focus(); return;
    }
    submit.disabled = true; submit.textContent = "Booking...";
    const base = CONFIG.bookingWorkerUrl.replace(/\/$/, "");
    const combinedNotes = [business && "Business: " + business, notes].filter(Boolean).join("\n");

    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 10000);
    fetch(base + "/book", {
      method: "POST",
      signal: ctl.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ start: picked, name, email, phone, notes: combinedNotes }),
    })
      .then(async r => { clearTimeout(t); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "book " + r.status); return j; })
      .then(() => {
        show(form, false);
        done.innerHTML = "";
        const h = document.createElement("h3"); h.textContent = "You're booked."; h.setAttribute("tabindex", "-1");
        const p = document.createElement("p"); p.textContent = chosen.textContent + ". A calendar invite is on its way to " + email + ".";
        done.append(h, p); show(done, true);
        h.focus({ preventScroll: true });
      })
      .catch(ex => {
        clearTimeout(t);
        if (/taken|unavailable/i.test(ex.message)) {
          err.textContent = "That time was just taken. Go back and pick another open slot.";
        } else {
          err.textContent = "Couldn't reach the booking calendar. Call or text " + CONFIG.phone + " or use the message form instead.";
        }
        show(err, true);
        submit.disabled = false; submit.textContent = "Confirm booking";
      });
  });

  msgForm?.addEventListener("submit", async e => {
    e.preventDefault();
    show(msgErr, false);
    clearInvalid(msgForm);
    const f = new FormData(msgForm);
    if (f.get("_honey")) return;
    const nameIn = msgForm.elements.name, emailIn = msgForm.elements.email, msgIn = msgForm.elements.message;
    const name = (f.get("name") || "").trim(), email = (f.get("email") || "").trim();
    const phone = (f.get("phone") || "").trim(), business = (f.get("business") || "").trim(), message = (f.get("message") || "").trim();

    if (!name) { nameIn.setAttribute("aria-invalid", "true"); msgErr.textContent = "Please enter your name."; show(msgErr, true); nameIn.focus(); return; }
    if (!emailOk(email)) { emailIn.setAttribute("aria-invalid", "true"); msgErr.textContent = "Please enter a valid email address."; show(msgErr, true); emailIn.focus(); return; }
    if (!message) { msgIn.setAttribute("aria-invalid", "true"); msgErr.textContent = "Please share a short note about what you need."; show(msgErr, true); msgIn.focus(); return; }

    msgBtn.disabled = true; msgBtn.textContent = "Sending...";
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
      const r = await fetch(CONFIG.formEndpoint, {
        method: "POST", signal: ctl.signal,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, phone, business, message, _subject: "New WRD Media inquiry from " + name, _honey: "", _captcha: "false" }),
      });
      clearTimeout(t);
      if (!r.ok) throw new Error(r.status);
      msgForm.reset();
      show(msgForm, false);
      msgDone.innerHTML = "";
      const h = document.createElement("h3"); h.textContent = "Message received."; h.setAttribute("tabindex", "-1");
      const p = document.createElement("p"); p.textContent = "Thanks, " + name.split(/\s+/)[0] + ". Howard replies within one business day.";
      msgDone.append(h, p); show(msgDone, true);
      h.focus({ preventScroll: true });
    } catch {
      msgErr.textContent = "Couldn't send that right now. Please email " + CONFIG.email + " or call " + CONFIG.phone + ".";
      show(msgErr, true);
      msgBtn.disabled = false; msgBtn.textContent = "Send message";
    }
  });
})();

/* ---------- Desktop Services dropdown + accessible mobile drawer ---------- */
(function navigation() {
  const bar = document.querySelector("header.bar, header.pagebar");
  if (!bar) return;
  const services = [
    ["Architect", "Fractional CMO strategy and direction", "/services/marketing-director/"],
    ["Ascend", "Google and AI search visibility", "/services/ai-answer-visibility/"],
    ["Studio", "Websites, funnels, and content", "/services/web-content-studio/"],
    ["Envision", "3D visualization and quoting tools", "/services/3d-sales-tools/"],
    ["Relay", "AI teams and sales automation", "/services/ai-phone-assistants/"],
  ];
  const path = location.pathname.replace(/\/index\.html$/, "/");
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const cur = h => (h === path ? ' aria-current="page"' : "");
  const serviceLinks = services.map(([name, description, href]) =>
    `<a href="${href}"${cur(href)}><strong>${esc(name)}</strong><span>${esc(description)}</span></a>`
  ).join("") + `<a href="/services/"${cur("/services/")}><strong>All services &amp; pricing</strong><span>Advisor and Embedded plans</span></a>`;

  const oldServices = $(".bar__nav a[href='/services/']", bar);
  if (oldServices) {
    const desktopServices = document.createElement("details");
    desktopServices.className = "desktop-services";
    desktopServices.innerHTML = `<summary${path.startsWith("/services/") ? ' class="is-current"' : ""}>Services</summary><div class="desktop-services__panel">${serviceLinks}</div>`;
    oldServices.replaceWith(desktopServices);
    document.addEventListener("click", e => { if (!desktopServices.contains(e.target)) desktopServices.open = false; });
    desktopServices.addEventListener("focusout", e => { if (!desktopServices.contains(e.relatedTarget)) desktopServices.open = false; });
    desktopServices.addEventListener("keydown", e => {
      if (e.key !== "Escape" || !desktopServices.open) return;
      desktopServices.open = false;
      $("summary", desktopServices).focus();
    });
  }

  const MENU = [
    { t: "Home", href: "/" },
    { t: "Services", links: serviceLinks },
    { t: "Fractional CMO", href: "/fractional-cmo/" },
    { t: "Guides", href: "/guides/" },
    { t: "About", href: "/about/" },
    { t: "Contact", href: "/#contact" },
  ];
  let html = "";
  MENU.forEach(m => {
    if (m.href) { html += '<a class="mnav__link" href="' + m.href + '"' + cur(m.href) + ">" + esc(m.t) + "</a>"; return; }
    html += `<details class="mnav__sec"><summary>${esc(m.t)}</summary><div class="mnav__sub">${m.links}</div></details>`;
  });
  html += '<a class="btn btn--block mnav__cta" href="/#book">Book a Call</a>';

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "burger";
  btn.setAttribute("aria-label", "Open menu");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "mnav");
  btn.innerHTML = '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
  bar.appendChild(btn);

  const backdrop = document.createElement("div");
  backdrop.className = "mnav-backdrop";
  backdrop.hidden = true;
  backdrop.setAttribute("aria-hidden", "true");

  const panel = document.createElement("nav");
  panel.id = "mnav";
  panel.className = "mnav";
  panel.setAttribute("aria-label", "Mobile menu");
  panel.hidden = true;
  panel.innerHTML = html;
  bar.insertAdjacentElement("afterend", backdrop);
  backdrop.insertAdjacentElement("afterend", panel);

  const mainEl = $("main"), footEl = $("footer.foot");
  const mq = matchMedia("(min-width:760px)");
  function setOpen(o, returnFocus) {
    if (o && mq.matches) return;
    if (!o) { const sec = $(".mnav__sec", panel); if (sec) sec.open = false; }
    const barH = bar.getBoundingClientRect().height + "px";
    panel.style.setProperty("--bar-h", barH);
    backdrop.style.setProperty("--bar-h", barH);
    panel.hidden = !o;
    backdrop.hidden = !o;
    btn.setAttribute("aria-expanded", String(o));
    btn.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    document.documentElement.classList.toggle("mnav-open", o);
    if (mainEl) mainEl.inert = o;
    if (footEl) footEl.inert = o;
    if (!o && returnFocus) btn.focus();
  }
  btn.addEventListener("click", () => setOpen(panel.hidden, false));
  backdrop.addEventListener("click", () => setOpen(false, true));
  panel.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false, false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) setOpen(false, true); });
  document.addEventListener("click", e => { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target) && e.target !== backdrop) setOpen(false, false); });
  mq.addEventListener("change", () => setOpen(false, false));
})();

/* ---------- Open a collapsed <details> when its #hash is navigated ---------- */
(function openHash() {
  function o() {
    const h = location.hash.slice(1);
    if (!h) return;
    const el = document.getElementById(h);
    if (el && el.tagName === "DETAILS") { el.open = true; el.scrollIntoView({ block: "start" }); }
  }
  o();
  addEventListener("hashchange", o);
})();

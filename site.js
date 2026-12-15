{
const P = window.PROJECTS || [];
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const img = (name, sm) => `img/${name}${sm ? "-sm" : ""}.webp`;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const HEX = { red: "#f20000", yellow: "#f6cf1f", blue: "#1336c2" };
const pc = p => HEX[p.color] || "#0a0a0a";

/* ---------- Router: #work, #index, #about, #<project-slug> ---------- */
const views = ["work", "index", "about"];
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || "work";
  const proj = P.find(p => p.slug === h);
  const v = proj ? "project" : (views.includes(h) ? h : "work");
  document.querySelectorAll("main>section").forEach(s => s.classList.toggle("on", s.id === v));
  document.body.classList.toggle("home", v === "work");
  document.querySelectorAll("header nav a").forEach(a => {
    const t = a.getAttribute("href").slice(1);
    if (t === v || (v === "project" && t === "index")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  if (proj) renderProject(proj);
  document.title = (proj ? proj.title + " — " : v === "index" ? "Index — " : v === "about" ? "About — " : "") + "Maddie Stein" + (v === "work" ? " — Visual and Technology Designer" : "");
  window.scrollTo(0, 0);
  const cur = $("#cur"); if (cur) cur.classList.remove("big", "link");
  carousel.active = v === "work";
  requestAnimationFrame(fitMail);
}
addEventListener("hashchange", route);

/* ---------- Index grid with hover flip ---------- */
const cats = [...new Set(P.map(p => p.category))];
let filter = "";
function renderPills() {
  $("#pills").innerHTML = ["", ...cats].map(c => `<button class="pill" type="button" data-c="${esc(c)}" aria-pressed="${c === filter}">${c ? esc(c) : "All"}</button>`).join("");
}
function renderGrid() {
  $("#grid").innerHTML = P.filter(p => !filter || p.category === filter).map(p => `
    <a class="card" href="#${esc(p.slug)}" data-n="${p.images.length}" data-s="${esc(p.slug)}">
      <div class="im"><img src="${img(p.images[0][0], true)}" alt="${esc(p.title)}" loading="lazy">
      ${p.images.length > 1 ? `<div class="pb">${p.images.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>` : ""}</div>
      <div class="t"><span>${esc(p.title)}</span><span class="m"><i class="cd" style="background:${pc(p)}"></i>${esc(p.category)}, ${esc(p.year)}</span></div>
    </a>`).join("");
  $("#list").innerHTML = P.filter(p => !filter || p.category === filter).map(p => `
    <a class="row" href="#${esc(p.slug)}" data-s="${esc(p.slug)}">
      <span class="m">${esc(p.year)}</span><span class="tt">${esc(p.title)}</span>
      <span class="m ct"><i class="cd" style="background:${pc(p)}"></i>${esc(p.category)}</span><span class="m fr">${p.images.length} ${p.images.length > 1 ? "frames" : "frame"}</span>
    </a>`).join("");
}
/* ---------- Index: grid or list, with a floating preview in the list ---------- */
let view = "grid"; try { view = localStorage.getItem("ms-view") || "grid"; } catch {}
function setView(v) {
  view = v === "list" ? "list" : "grid";
  $("#grid").hidden = view !== "grid"; $("#list").hidden = view !== "list";
  document.querySelectorAll("#views .pill").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === view));
  $("#hint").textContent = view === "grid" ? "Newest first. Hover a frame to flip through it, click to open." : "Newest first. Hover a row to see it, click to open.";
  try { localStorage.setItem("ms-view", view); } catch {}
}
$("#views").addEventListener("click", e => { const b = e.target.closest(".pill"); if (b) setView(b.dataset.v); });
{
  const peek = $("#peek"); let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const loop = () => { x += (tx - x) * .18; y += (ty - y) * .18; peek.style.transform = `translate(${x}px,${y}px)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(loop) : 0; };
  $("#list").addEventListener("pointermove", e => {
    const r = e.target.closest(".row");
    if (!r) { peek.classList.remove("on"); return; }
    const p = P.find(q => q.slug === r.dataset.s), src = img(p.images[0][0], true);
    if (!peek.src.endsWith(src)) peek.src = src;
    tx = Math.min(innerWidth - 220, e.clientX + 28); ty = Math.max(70, Math.min(innerHeight - 270, e.clientY - 130));
    if (!peek.classList.contains("on")) { x = tx; y = ty; peek.classList.add("on"); }
    if (!raf) raf = requestAnimationFrame(loop);
  });
  $("#list").addEventListener("pointerleave", () => peek.classList.remove("on"));
}
$("#pills").addEventListener("click", e => {
  const b = e.target.closest(".pill"); if (!b) return;
  filter = b.dataset.c; renderPills(); renderGrid();
});
$("#grid").addEventListener("pointermove", e => {
  const c = e.target.closest(".card"); if (!c || +c.dataset.n < 2) return;
  const p = P.find(x => x.slug === c.dataset.s);
  const r = c.getBoundingClientRect();
  const i = Math.min(p.images.length - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * p.images.length)));
  const im = $("img", c), src = img(p.images[i][0], true);
  if (!im.src.endsWith(src)) im.src = src;
  c.querySelectorAll(".pb i").forEach((d, k) => d.classList.toggle("on", k === i));
});
$("#grid").addEventListener("pointerleave", () => {
  document.querySelectorAll(".card").forEach(c => {
    const p = P.find(x => x.slug === c.dataset.s), im = $("img", c), src = img(p.images[0][0], true);
    if (!im.src.endsWith(src)) im.src = src;
    c.querySelectorAll(".pb i").forEach((d, k) => d.classList.toggle("on", k === 0));
  });
}, true);
// warm the flip frames so hovering is instant
P.forEach(p => p.images.slice(1).forEach(([n]) => { const i = new Image(); i.src = img(n, true); }));

/* ---------- Project page ---------- */
function renderProject(p) {
  const i = P.indexOf(p), nx = P[(i + 1) % P.length];
  $("#project").innerHTML = `
    <p class="m cat"><i class="cd" style="background:${pc(p)}"></i>${esc(p.category)} — ${esc(p.year)}</p>
    <h1 class="big">${esc(p.title)}</h1>
    <canvas class="band" data-v="2" aria-hidden="true"></canvas>
    <div class="meta">
      <div><p class="m">Year</p><p>${esc(p.year)}</p></div>
      <div><p class="m">Frames</p><p>${p.images.length}</p></div>
      <p class="sum">${esc(p.summary)}</p>
    </div>
    <div class="gal">${p.images.map(([n, cap], k) => `
      <figure><div class="fi"><img src="${img(n)}" alt="${esc(cap)}" loading="${k < 2 ? "eager" : "lazy"}"></div>
      <figcaption><span>${esc(cap)}</span><span class="m">${String(k + 1).padStart(2, "0")}</span></figcaption></figure>`).join("")}
    </div>
    <div class="next" style="--pc:${pc(nx)}">
      <h2>${esc(nx.title)}</h2>
      <a href="#${esc(nx.slug)}"><div class="im"><img src="${img(nx.images[0][0], true)}" alt="${esc(nx.title)}"></div>
      <div class="t"><span>Next project</span><span aria-hidden="true">→</span></div></a>
    </div>`;
  // photos rise and un-crop as they scroll into view
  const figs = [...document.querySelectorAll("#project .gal figure")];
  if (reduced || !("IntersectionObserver" in window)) { figs.forEach(f => f.classList.add("in")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  figs.forEach(f => io.observe(f));
}

/* ---------- Opening a project: straight to its page ---------- */
function openProject(slug) { location.hash = slug; }

/* ---------- About: copy email ---------- */
$("#copy").addEventListener("click", async () => {
  const out = $("#copied");
  try { await navigator.clipboard.writeText("maddiestein222@gmail.com"); out.textContent = "Copied: maddiestein222@gmail.com"; }
  catch { out.textContent = "maddiestein222@gmail.com"; }
});

/* ---------- Footer: big email fills the width ---------- */
function fitMail() {
  const m = $("#bigmail"), w = m.parentElement.clientWidth - 24;
  if (!w || !m.offsetParent) return;
  m.style.fontSize = "100px";
  m.style.fontSize = Math.floor(100 * w / m.scrollWidth * 0.98) + "px";
}
new ResizeObserver(fitMail).observe(document.body);
document.fonts && document.fonts.ready.then(fitMail);

/* ---------- Home: stretching, rippling WebGL carousel ---------- */
const carousel = { active: true };
{
  const cv = $("#gl"), tip = $("#tip");
  $("#worklist").innerHTML = P.map(p => `<a href="#${esc(p.slug)}">${esc(p.title)}</a>`).join("");
  $("#strip").innerHTML = P.map(p => `<a href="#${esc(p.slug)}"><img src="${img(p.images[0][0], true)}" alt="${esc(p.title)}"></a>`).join("");
  const gl = cv.getContext("webgl2", { antialias: false, premultipliedAlpha: false });
  if (!gl || !P.length) { document.body.classList.add("nogl"); }
  else {
    const VS = `#version 300 es
      in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
    const FS = `#version 300 es
      precision highp float;
      uniform sampler2D T;
      uniform vec2 R;            // canvas size in css px
      uniform float dpr, N, off, cw, ch, gap, D, cy, vel, time, intro;
      out vec4 o;
      // frames sit on the inside of a circle around the viewer:
      // further from the middle = closer to you = bigger
      float S(float x){ float c = (x - R.x * .5) / D; return sqrt(1. + c * c); }
      float U(float x){ float c = (x - R.x * .5) / D; return D * atan(c); }
      vec4 card(float x, float y){
        float s = S(x);
        float u = U(x) + off;
        // water: a soft travelling wave that grows with speed
        u += sin(y * .018 + time * 3.1) * vel * 5.;
        float yy = (y - cy) / s + sin(u * .011 - time * 2.4) * vel * 4. + sin(u * .005 + time * .9) * 2.5;
        float P = cw + gap, k = floor(u / P), w = u - k * P;
        float hx = cw - w, hy = ch * .5 - abs(yy);
        float aa = max(fwidth(w), 1e-3), ab = max(fwidth(yy), 1e-3);
        float m = clamp(min(hx, w) / aa + .5, 0., 1.) * clamp(hy / ab + .5, 0., 1.);
        float id = mod(k, N);
        vec2 uv = vec2((id + clamp(w / cw, .001, .999)) / N, clamp((yy + ch * .5) / ch, .001, .999));
        vec3 c = texture(T, uv).rgb;
        return vec4(c, m);
      }
      void main(){
        float x = gl_FragCoord.x / dpr, y = R.y - gl_FragCoord.y / dpr;
        vec4 acc = vec4(0.);
        // motion smear: a few taps along the direction of travel
        float sp = vel * 5.;
        for (int i = -2; i <= 2; i++) acc += card(x + float(i) * sp, y);
        acc /= 5.;
        o = vec4(acc.rgb / max(acc.a, 1e-4), acc.a * intro);
      }`;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(x); return x; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ["T", "R", "dpr", "N", "off", "cw", "ch", "gap", "D", "cy", "vel", "time", "intro"].forEach(n => U[n] = gl.getUniformLocation(pr, n));

    // build one texture with every cover side by side (cover-cropped)
    const CW = 512, CH = 636, N = P.length;
    const atlas = document.createElement("canvas"); atlas.width = CW * N; atlas.height = CH;
    const ax = atlas.getContext("2d"); ax.fillStyle = "#f3f3f3"; ax.fillRect(0, 0, atlas.width, atlas.height);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const upload = () => { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, atlas); };
    upload();
    let loaded = 0;
    P.forEach((p, i) => {
      const im = new Image(); im.decoding = "async";
      im.onload = () => {
        const s = Math.max(CW / im.width, CH / im.height), w = im.width * s, h = im.height * s;
        ax.save(); ax.beginPath(); ax.rect(i * CW, 0, CW, CH); ax.clip();
        ax.drawImage(im, i * CW + (CW - w) / 2, (CH - h) / 2, w, h); ax.restore();
        upload(); loaded++;
      };
      im.src = img(p.images[0][0], true);
    });

    // motion state
    let px = -1, py = -1, W = 0, H = 0, dpr = 1, off = 0, v = 0, auto = 30, drag = null, lastX = 0, lastT = 0, hover = -1, t0 = performance.now(), introStart = null;
    const size = () => {
      const cy = H * .63, it = $("#intro").offsetTop || H;
      // keep the tallest (edge) frames clear of the text at the bottom
      const room = (it - 18 - cy) * 2 / 1.45;
      const ch = Math.round(Math.max(120, Math.min(W < 810 ? 210 : 300, H * .32, room))), cw = Math.round(ch * .8);
      return { cw, ch, gap: 12, D: W * .476, cy };
    };
    function resize() {
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
    }
    const place = () => {
      const { ch, cy } = size(), top = 58, bottom = cy - ch * .5 * 1.12 - 22, lw = Math.min(W * .72, (bottom - top) / .1407, 560);
      carousel.nameBox = { x: 12, y: Math.max(top, (top + bottom) / 2 - lw * .1407 / 2), w: lw, h: lw * .1407 };
      carousel.onName && carousel.onName();
    };
    new ResizeObserver(() => { resize(); place(); }).observe(cv); resize(); place();

    // same maths as the shader, to know which frame is under the pointer
    function hit(x, y) {
      const { cw, ch, gap, D, cy } = size(), c = (x - W / 2) / D, s = Math.sqrt(1 + c * c), u = D * Math.atan(c);
      if (Math.abs((y - cy) / s) > ch / 2) return -1;
      const Pp = cw + gap, uu = u + off, k = Math.floor(uu / Pp);
      if (uu - k * Pp > cw) return -1;
      return ((k % N) + N) % N;
    }
    cv.addEventListener("wheel", e => { v += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 2; e.preventDefault(); }, { passive: false });
    cv.addEventListener("pointerdown", e => { drag = { x: e.clientX, moved: 0 }; lastX = e.clientX; lastT = performance.now(); cv.setPointerCapture(e.pointerId); cv.classList.add("drag"); });
    cv.addEventListener("pointermove", e => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (drag) {
        const dx = e.clientX - lastX, now = performance.now();
        off -= dx; drag.moved += Math.abs(dx);
        v = -dx / Math.max(1, now - lastT) * 1000 * .9; lastX = e.clientX; lastT = now;
      }
      px = x; py = y; hover = hit(x, y); carousel.hot = hover >= 0 && !drag; carousel.hoverColor = hover >= 0 ? pc(P[hover]) : null;
      cv.classList.toggle("hot", hover >= 0 && !drag);
      if (hover >= 0 && !drag && e.pointerType === "mouse") {
        tip.textContent = `${P[hover].title} — ${P[hover].category}, ${P[hover].year}`;
        tip.style.left = e.clientX + 14 + "px"; tip.style.top = e.clientY + 14 + "px"; tip.style.opacity = 1;
      } else tip.style.opacity = 0;
    });
    const end = e => {
      if (!drag) return;
      const r = cv.getBoundingClientRect();
      if (drag.moved < 6) {
        const x = e.clientX - r.left, y = e.clientY - r.top, k = hit(x, y);
        if (k >= 0) {
          // where that frame sits on screen right now, to grow it from there
          const { cw, ch, gap, D, cy } = size(), Pp = cw + gap, uu = D * Math.atan((x - W / 2) / D) + off, ka = Math.floor(uu / Pp);
          const sx = u => W / 2 + D * Math.tan(Math.max(-1.5, Math.min(1.5, u / D)));
          const x0 = sx(ka * Pp - off), x1 = sx(ka * Pp + cw - off), cm = (sx(ka * Pp + cw / 2 - off) - W / 2) / D, hh = ch * Math.sqrt(1 + cm * cm);
          openProject(P[k].slug, { left: r.left + x0, top: r.top + cy - hh / 2, width: x1 - x0, height: hh });
        }
      }
      drag = null; cv.classList.remove("drag");
    };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    cv.addEventListener("pointerleave", () => { tip.style.opacity = 0; hover = -1; px = -1; carousel.hot = false; carousel.hoverColor = null; carousel.wakeDots && carousel.wakeDots(); });
    addEventListener("keydown", e => { if (!carousel.active) return; if (e.key === "ArrowRight") v += 900; if (e.key === "ArrowLeft") v -= 900; });

    let last = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!carousel.active || !window.__introDone) return;
      if (introStart === null) introStart = now;
      if (!drag) { off += (reduced ? 0 : auto) * dt + v * dt; v *= Math.pow(.04, dt); }
      if (px >= 0 && !drag) { const k = hit(px, py); if (k !== hover) { hover = k; carousel.hot = k >= 0; carousel.hoverColor = k >= 0 ? pc(P[k]) : null; carousel.wakeDots && carousel.wakeDots(); cv.classList.toggle("hot", k >= 0); if (k >= 0) tip.textContent = `${P[k].title} — ${P[k].category}, ${P[k].year}`; else tip.style.opacity = 0; } }
      const sp = Math.min(1, Math.abs(v) / 3500);
      const s = size();
      gl.uniform1i(U.T, 0); gl.uniform2f(U.R, W, H); gl.uniform1f(U.dpr, dpr); gl.uniform1f(U.N, N);
      gl.uniform1f(U.off, off); gl.uniform1f(U.cw, s.cw); gl.uniform1f(U.ch, s.ch); gl.uniform1f(U.gap, s.gap);
      gl.uniform1f(U.D, s.D); gl.uniform1f(U.cy, s.cy);
      gl.uniform1f(U.vel, reduced ? 0 : sp); gl.uniform1f(U.time, (now - t0) / 1000);
      gl.uniform1f(U.intro, Math.min(1, (now - introStart) / 700));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    requestAnimationFrame(frame);
    // intro push: frames sweep in fast, then settle into the slow drift
    carousel.kick = () => { v = reduced ? 0 : 2200; };
  }
}

/* ---------- Home name: sits still above the carousel ---------- */
{
  const logo = $("#logo");
  const fit = () => {
    const w0 = Math.min(innerWidth * .72, 560), b = carousel.nameBox || { x: 12, y: 70, w: w0, h: w0 * .1407 };
    Object.assign(logo.style, { left: b.x + "px", top: b.y + "px", width: b.w + "px", height: b.h + "px" });
  };
  carousel.onName = fit; fit();
  window.__introDone = true;
  setTimeout(() => carousel.kick && carousel.kick(), reduced ? 0 : 400);
}

/* ---------- Home field: a tufted rug of colour blocks and fuzzy sewn-on dots, pushed by the pointer ---------- */
{
  const cv = $("#dots"), ctx = cv.getContext("2d");
  const PUSH = 120;
  // colours sampled from Maddie's own work: poster yellow/red/water blue, sketch-paper cream, ink black, vase brown
  const C = { yel: "#ece23a", pink: "#e3262a", mint: "#13a3cc", sky: "#13a3cc", khaki: "#ece0c6", aub: "#1c1814", red: "#c8231f", slate: "#4a2a20" };
  // the rug: blocks (fractions of the screen), each with its own dot size and colour rows
  const RUG = [
    { x: 0, y: 0, w: 1, h: .085, bg: "khaki", s: 11, rows: ["sky"] },
    { x: 0, y: .085, w: .62, h: .215, bg: "khaki", s: 22, rows: ["sky", "mint"] },
    { x: .62, y: .085, w: .38, h: .215, bg: "aub", s: 30, rows: ["yel"] },
    { x: 0, y: .3, w: .7, h: .34, bg: "aub", s: 32, rows: ["yel", "pink", "pink"] },
    { x: .7, y: .3, w: .3, h: .34, bg: "khaki", s: 30, rows: ["pink"] },
    { x: 0, y: .64, w: .46, h: .36, bg: "red", s: 24, rows: ["mint", "yel"] },
    { x: .46, y: .64, w: .54, h: .36, bg: "slate", s: 24, rows: ["mint", "pink", "mint", "yel"] }
  ];
  // real dots cut from the rug photo: [colour, b(ig)/s(mall), x, y, size] in img/rug-dots.webp
  const CUTS = [["mint","s",0,0,80],["mint","s",80,0,80],["mint","s",160,0,80],["mint","s",240,0,80],["mint","s",320,0,80],["mint","s",400,0,80],["mint","s",480,0,80],["mint","s",560,0,80],["mint","s",640,0,80],["mint","s",720,0,80],["mint","s",800,0,80],["mint","s",880,0,80],["mint","s",960,0,80],["mint","s",1040,0,80],["mint","s",1120,0,80],["mint","s",1200,0,80],["mint","b",1280,0,128],["mint","b",1408,0,128],["mint","b",0,128,128],["mint","b",128,128,128],["mint","b",256,128,128],["mint","b",384,128,128],["mint","b",512,128,128],["mint","b",640,128,128],["mint","b",768,128,128],["mint","b",896,128,128],["mint","b",1024,128,128],["mint","b",1152,128,128],["mint","b",1280,128,128],["mint","b",1408,128,128],["mint","b",0,256,128],["mint","b",128,256,128],["pink","s",256,256,80],["pink","s",336,256,80],["pink","s",416,256,80],["pink","s",496,256,80],["pink","s",576,256,80],["pink","s",656,256,80],["pink","s",736,256,80],["pink","s",816,256,80],["pink","s",896,256,80],["pink","s",976,256,80],["pink","s",1056,256,80],["pink","s",1136,256,80],["pink","s",1216,256,80],["pink","s",1296,256,80],["pink","s",1376,256,80],["pink","s",1456,256,80],["pink","b",0,384,128],["pink","b",128,384,128],["pink","b",256,384,128],["pink","b",384,384,128],["pink","b",512,384,128],["pink","b",640,384,128],["pink","b",768,384,128],["pink","b",896,384,128],["pink","b",1024,384,128],["pink","b",1152,384,128],["pink","b",1280,384,128],["pink","b",1408,384,128],["pink","b",0,512,128],["pink","b",128,512,128],["pink","b",256,512,128],["pink","b",384,512,128],["yel","b",512,512,128],["yel","b",640,512,128],["yel","b",768,512,128],["yel","b",896,512,128],["yel","b",1024,512,128],["yel","b",1152,512,128],["yel","b",1280,512,128],["yel","b",1408,512,128],["yel","b",0,640,128],["yel","b",128,640,128],["yel","b",256,640,128],["yel","b",384,640,128],["yel","b",512,640,128],["yel","b",640,640,128],["yel","b",768,640,128],["yel","b",896,640,128]];
  const atlas = new Image(); let atlasOK = false;
  atlas.onload = () => { atlasOK = true; awake = true; }; atlas.src = "img/rug-dots.webp";
  const cutsFor = (col, big) => { const c = col === "sky" ? "mint" : col; const l = CUTS.filter(q => q[0] === c && q[1] === (big ? "b" : "s")); return l.length ? l : CUTS.filter(q => q[0] === c); };
  let W = 0, H = 0, dpr = 1, dots = [], rug = null, mx = -9999, my = -9999, vx = 0, vy = 0, lastMove = 0, awake = true;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (c, k) => `rgb(${c.map(v => Math.max(0, Math.min(255, v + k)) | 0).join(",")})`;
  // velvet pile: speckle noise plus horizontal grain, clipped to whatever path is current
  // velvet grain, made once: light and dark specks plus horizontal pile lines in a tile that repeats
  const GRAIN = (() => {
    const N = 256, c = document.createElement("canvas"); c.width = c.height = N;
    const g = c.getContext("2d"), im = g.createImageData(N, N), v = new Float32Array(N * N);
    for (let i = 0; i < v.length; i++) v[i] = (Math.random() + Math.random() + Math.random() - 1.5) * 1.6;
    for (let k = 0; k < N * 3; k++) { const y = Math.random() * N | 0, x = Math.random() * N | 0, L = 20 + Math.random() * 140 | 0, a = (Math.random() - .5) * 1.4;
      for (let i = 0; i < L; i++) v[y * N + (x + i) % N] += a; }
    for (let i = 0; i < v.length; i++) { const t = v[i], o = i * 4, c = t > 0 ? 255 : 0; im.data[o] = im.data[o + 1] = im.data[o + 2] = c; im.data[o + 3] = Math.min(255, Math.abs(t) * 34); }
    g.putImageData(im, 0, 0); return c;
  })();
  function pile(g, x, y, w, h, base, amt) {
    g.save(); g.globalAlpha = Math.min(1, amt / 22); g.fillStyle = g.createPattern(GRAIN, "repeat");
    g.translate(x, y); g.fillRect(0, 0, w, h); g.restore();
  }
  // one fuzzy dot: wobbly edge, fibres sticking out, velvet sheen
  const sprites = {};
  function sprite(col, r) {
    const key = col + r, list = sprites[key] || (sprites[key] = []);
    if (list.length >= 5) return list[Math.floor(rnd() * 5)];
    const pad = Math.ceil(r * .2), S = (r + pad) * 2, cnv = document.createElement("canvas");
    cnv.width = cnv.height = Math.ceil(S * dpr); const g = cnv.getContext("2d"); g.scale(dpr, dpr);
    const cx = S / 2, c = rgb(C[col]);
    g.beginPath(); for (let a = 0; a <= 6.3; a += .25) { const rr = r * (.93 + rnd() * .09); g.lineTo(cx + Math.cos(a) * rr, cx + Math.sin(a) * rr); } g.closePath();
    g.save(); g.clip(); g.fillStyle = C[col]; g.fillRect(0, 0, S, S); pile(g, 0, 0, S, S, C[col], 34); pile(g, 0, 0, S, S, C[col], 20);
    const sh = g.createRadialGradient(cx - r * .35, cx - r * .35, 1, cx, cx, r * 1.1);
    sh.addColorStop(0, "rgba(255,255,255,.22)"); sh.addColorStop(.6, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(0,0,0,.25)");
    g.fillStyle = sh; g.fillRect(0, 0, S, S); g.restore();
    for (let i = 0; i < r * 14; i++) {                      // short soft fibres around the rim
      const a = rnd() * 6.283, r0 = r * (.86 + rnd() * .1), r1 = r * (.98 + rnd() * .09), b = a + (rnd() - .5) * .5;
      g.strokeStyle = mix(c, (rnd() - .6) * 40); g.globalAlpha = .3 + rnd() * .25; g.lineWidth = .5 + rnd() * .4;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cx + Math.sin(a) * r0); g.lineTo(cx + Math.cos(b) * r1, cx + Math.sin(b) * r1); g.stroke();
    }
    g.globalAlpha = 1;
    const out = { c: cnv, S }; list.push(out); return out;
  }
  function layout() {
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    seed = 11; dots = []; for (const k in sprites) delete sprites[k];
    const k = W < 810 ? .72 : Math.max(.85, Math.min(1.25, W / 1280));
    const nb = carousel.nameBox;
    // paint the rug backing once
    rug = document.createElement("canvas"); rug.width = cv.width; rug.height = cv.height;
    const g = rug.getContext("2d"); g.scale(dpr, dpr);
    g.fillStyle = C.aub; g.fillRect(0, 0, W, H);
    // stretch the khaki block so the whole name sits on it
    const blocks = RUG.map(b => ({ ...b }));
    // the top strip only peeks out one thin row below the header
    const hh = ($("header") || {}).offsetHeight || 30, top = Math.min(.12, (hh + 12) / H);
    blocks[0].h = top; blocks[1].y = blocks[2].y = top; blocks[1].h = blocks[2].h = .3 - top;
    if (nb) {
      const right = Math.min(.92, Math.max(.62, (nb.x + nb.w + 26) / W)), low = Math.min(.5, Math.max(.3, (nb.y + nb.h + 20) / H));
      blocks[1].w = right; blocks[1].h = low - blocks[1].y;
      blocks[2].x = right; blocks[2].w = 1 - right; blocks[2].h = low - blocks[2].y;
      blocks[3].y = blocks[4].y = low; blocks[3].h = blocks[4].h = .64 - low;
    }
    for (const b of blocks) {
      const x = Math.round(b.x * W), y = Math.round(b.y * H), w = Math.round((b.x + b.w) * W) - x, h = Math.round((b.y + b.h) * H) - y; // shared edges, no hairline gaps
      g.fillStyle = C[b.bg]; g.fillRect(x, y, w, h); pile(g, x, y, w, h, C[b.bg], 18);
      // a soft fuzzy seam where blocks meet
      g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x, y, w, 1.2); g.fillRect(x, y, 1.2, h);
      const s = b.s * k, rr = s * .43, cols = Math.max(1, Math.floor((w - s * .3) / s)), rows = Math.max(1, Math.floor((h - s * .3) / s));
      const ox = x + (w - cols * s) / 2 + s / 2, oy = y + (h - rows * s) / 2 + s / 2;
      for (let j = 0; j < rows; j++) {
        // like the rug's lower half, small-dot blocks change colour row by row; big-dot blocks in bands of three
        const col = b.rows[Math.floor(j / (b.s < 26 ? 1 : 3)) % b.rows.length];
        for (let i = 0; i < cols; i++) {
          const hx = ox + i * s + (rnd() - .5) * s * .12, hy = oy + j * s + (rnd() - .5) * s * .12; // a little off-grid, like hand tufting
          if (nb && hx + rr > nb.x - 12 && hx - rr < nb.x + nb.w + 12 && hy + rr > nb.y - 10 && hy - rr < nb.y + nb.h + 10) continue; // keep the name clear
          const cl = cutsFor(col, b.s >= 26), cut = cl[Math.floor(rnd() * cl.length)];
          dots.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, sp: sprite(col, rr), cut, sz: rr * 2 * 1.35 * (.9 + rnd() * .22), rot: (rnd() - .5) * .9, fl: rnd() < .5 ? -1 : 1 });
        }
      }
    }
    awake = true;
  }
  // rug bands on the other pages: a strip of blocks with the real velvet dots, drawn once
  const BANDS = [
    [{ w: .42, bg: "aub", rows: ["yel"] }, { w: .22, bg: "red", rows: ["mint"] }, { w: .36, bg: "slate", rows: ["pink"] }],
    [{ w: .3, bg: "red", rows: ["yel"] }, { w: .45, bg: "aub", rows: ["yel"] }, { w: .25, bg: "slate", rows: ["mint"] }],
    [{ w: .55, bg: "slate", rows: ["mint"] }, { w: .45, bg: "aub", rows: ["pink"] }],
    [{ w: .35, bg: "red", rows: ["yel"] }, { w: .4, bg: "slate", rows: ["pink"] }, { w: .25, bg: "khaki", rows: ["mint"] }]
  ];
  function drawBand(c) {
    const bw = c.clientWidth, bh = c.clientHeight; if (!bw || !bh) return;
    const key = bw + "x" + bh + (atlasOK ? "a" : ""); if (c.dataset.k === key) return; c.dataset.k = key;
    const pr = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(bw * pr); c.height = Math.round(bh * pr);
    const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.scale(pr, pr); seed = 23 + (+c.dataset.v || 0) * 7;
    const s = bw < 810 ? 22 : 28, rr = s * .43; let x0 = 0;
    for (const b of BANDS[(+c.dataset.v || 0) % BANDS.length]) {
      const x = Math.round(x0 * bw), w = Math.round((x0 + b.w) * bw) - x; x0 += b.w;
      g.fillStyle = C[b.bg]; g.fillRect(x, 0, w, bh); pile(g, x, 0, w, bh, C[b.bg], 18);
      g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x, 0, 1.2, bh);
      const cols = Math.max(1, Math.floor((w - s * .3) / s)), rows = Math.max(1, Math.floor((bh - s * .3) / s));
      const ox = x + (w - cols * s) / 2 + s / 2, oy = (bh - rows * s) / 2 + s / 2;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const col = b.rows[j % b.rows.length], hx = ox + i * s + (rnd() - .5) * s * .12, hy = oy + j * s + (rnd() - .5) * s * .12;
        const sz = rr * 2 * 1.35 * (.9 + rnd() * .22), rot = (rnd() - .5) * .9, fl = rnd() < .5 ? -1 : 1;
        if (atlasOK) { const cl = cutsFor(col, true), q = cl[Math.floor(rnd() * cl.length)];
          g.save(); g.translate(hx, hy); g.rotate(rot); g.scale(fl, 1); g.drawImage(atlas, q[2], q[3], q[4], q[4], -sz / 2, -sz / 2, sz, sz); g.restore(); }
        else { const sp = sprite(col, rr); g.drawImage(sp.c, hx - sp.S / 2, hy - sp.S / 2, sp.S, sp.S); }
      }
    }
  }
  window.drawBands = () => document.querySelectorAll("canvas.band").forEach(drawBand);
  atlas.addEventListener("load", () => drawBands());
  addEventListener("hashchange", () => requestAnimationFrame(() => requestAnimationFrame(drawBands)));
  new ResizeObserver(() => drawBands()).observe(document.body);
  let lq = 0; const queueLayout = () => { if (!lq) lq = requestAnimationFrame(() => { lq = 0; layout(); }); };
  const prevName = carousel.onName; carousel.onName = () => { prevName && prevName(); queueLayout(); };
  new ResizeObserver(queueLayout).observe(cv); layout();
  carousel.wakeDots = () => { awake = true; };
  addEventListener("pointermove", e => {
    if (!carousel.active) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
    if (mx > -9000) { const dt = Math.max(8, now - lastMove) / 1000; vx = (x - mx) / dt; vy = (y - my) / dt; }
    mx = x; my = y; lastMove = now; awake = true;
  });
  const away = () => { mx = my = -9999; vx = vy = 0; };
  document.addEventListener("pointerleave", away); addEventListener("blur", away);
  addEventListener("pointerup", e => { if (e.pointerType !== "mouse") away(); });
  let last = performance.now();
  function step(now) {
    requestAnimationFrame(step);
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    if (!carousel.active || !awake) return;
    if (now - lastMove > 120) { vx *= .8; vy *= .8; }
    let moving = false;
    ctx.imageSmoothingQuality = "high"; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(rug, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const d of dots) {
      let ax = -38 * (d.x - d.hx) - 7.4 * d.vx, ay = -38 * (d.y - d.hy) - 7.4 * d.vy; // spring home + damping
      if (!reduced) {
        const dx = d.x - mx, dy = d.y - my, dist = Math.hypot(dx, dy);
        if (dist < PUSH && dist > .01) {
          const f = (1 - dist / PUSH) ** 2;
          ax += dx / dist * f * 9000 + vx * f * 9; ay += dy / dist * f * 9000 + vy * f * 9;
        }
      }
      d.vx += ax * dt; d.vy += ay * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (Math.abs(d.x - d.hx) + Math.abs(d.y - d.hy) > .15 || Math.abs(d.vx) + Math.abs(d.vy) > 1) moving = true;
      else { d.x = d.hx; d.y = d.hy; d.vx = d.vy = 0; }
      if (atlasOK) {
        const q = d.cut, h = d.sz / 2;
        ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot); ctx.scale(d.fl, 1);
        ctx.drawImage(atlas, q[2], q[3], q[4], q[4], -h, -h, d.sz, d.sz); ctx.restore();
      } else ctx.drawImage(d.sp.c, d.x - d.sp.S / 2, d.y - d.sp.S / 2, d.sp.S, d.sp.S);
    }
    if (!moving && now - lastMove > 300) awake = false;
  }
  requestAnimationFrame(step);
}

/* ---------- Cursor: a dot that cycles your colours, and a View pill over work ---------- */
if (matchMedia("(pointer: fine)").matches && !reduced) {
  document.documentElement.classList.add("cc");
  const cur = $("#cur"), cols = ["#f20000", "#f6cf1f", "#1336c2"];
  let ci = 0, x = -50, y = -50;
  const state = el => {
    const big = (el && el.closest(".card, .next a, .row")) || (carousel.active && carousel.hot);
    cur.classList.toggle("big", !!big);
    cur.classList.toggle("link", !big && !!(el && el.closest("a, button")));
  };
  addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; cur.style.transform = `translate(${x}px,${y}px)`; state(e.target); });
  addEventListener("hashchange", () => cur.classList.remove("big", "link"));
  document.addEventListener("pointerleave", () => cur.style.transform = "translate(-50px,-50px)");
}

/* ---------- Footer: the big email does a little colour wave on hover ---------- */
{
  const m = $("#bigmail"), cols = ["#f20000", "#f6cf1f", "#1336c2"];
  m.innerHTML = [...m.textContent].map((ch, i) => `<span style="--i:${i};--c:${cols[i % 3]}">${esc(ch)}</span>`).join("");
  m.setAttribute("aria-label", "maddiestein222@gmail.com");
  m.addEventListener("mouseenter", () => { if (reduced || m.classList.contains("wave")) return; m.classList.add("wave"); setTimeout(() => m.classList.remove("wave"), 700 + m.children.length * 24); });
}

renderPills(); renderGrid(); setView(view); route();
}

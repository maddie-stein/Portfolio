// ============================================================
// This file fills each page with your projects from data.js.
// You normally never need to edit this file.
// ============================================================

// Adds the top bar to every page, so you only write it once.
function topbar(current) {
  const link = (href, name) =>
    `<a href="${href}" class="${current === name ? "current" : ""}">${name}</a>`;
  document.body.insertAdjacentHTML("afterbegin", `
    <header class="topbar">
      <a href="index.html"><b>Madeline Stein</b> <span class="muted role">Visual and Technology Designer</span></a>
      <span class="status"><span class="dot"></span>Open for commissions, spring 2027</span>
      <nav>${link("index.html", "Work")}${link("work.html", "Index")}${link("about.html", "About")}</nav>
    </header>`);
}

// Turns 1 into "01", 2 into "02", etc.
const pad = n => String(n).padStart(2, "0");

// HOME: the sideways strip of covers
function buildHome() {
  const strip = document.querySelector(".strip");
  strip.innerHTML = PROJECTS.map((p, i) => `
    <a class="card" href="project.html?p=${p.slug}">
      <img src="${p.images[0].src}" alt="${p.title}" loading="lazy">
      <div class="label"><span>${p.title}</span><span class="num">${pad(i + 1)}</span></div>
    </a>`).join("");

  // Mouse wheel scrolls sideways
  strip.addEventListener("wheel", e => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { strip.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });

  // Click-and-drag to scroll (a short click still opens the project)
  let down = false, startX = 0, startScroll = 0, moved = false;
  strip.addEventListener("pointerdown", e => { down = true; moved = false; startX = e.clientX; startScroll = strip.scrollLeft; });
  window.addEventListener("pointermove", e => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) { moved = true; strip.classList.add("dragging"); }
    strip.scrollLeft = startScroll - dx;
  });
  window.addEventListener("pointerup", () => { down = false; strip.classList.remove("dragging"); });
  strip.addEventListener("click", e => { if (moved) e.preventDefault(); }, true);
}

// INDEX: grid of every project
function buildIndex() {
  document.querySelector(".grid").innerHTML = PROJECTS.map(p => `
    <a href="project.html?p=${p.slug}">
      <img src="${p.images[0].src}" alt="${p.title}" loading="lazy">
      <div class="label"><span>${p.title}</span><span class="muted">${p.category}, ${p.year}</span></div>
    </a>`).join("");
  document.querySelector(".count").textContent = PROJECTS.length + " projects";
}

// PROJECT: one project, picked from the ?p= part of the web address
function buildProject() {
  const slug = new URLSearchParams(location.search).get("p");
  const i = Math.max(0, PROJECTS.findIndex(p => p.slug === slug));
  const p = PROJECTS[i];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  document.title = p.title + " — Madeline Stein";
  document.querySelector(".project").innerHTML = `
    <aside>
      <h1>${p.title}</h1>
      <p>${p.summary}</p>
      <div class="facts">
        <div><span class="muted">Category</span><span>${p.category}</span></div>
        <div><span class="muted">Year</span><span>${p.year}</span></div>
        <div><span class="muted">Frames</span><span>${p.images.length}</span></div>
      </div>
      <div class="next">
        <a href="project.html?p=${next.slug}">Next: ${next.title} →</a>
        <a href="work.html" class="muted">All projects</a>
      </div>
    </aside>
    <div class="gallery">
      ${p.images.map(img => `
        <figure><img src="${img.src}" alt="${img.caption}" loading="lazy"><figcaption>${img.caption}</figcaption></figure>`).join("")}
    </div>`;
}

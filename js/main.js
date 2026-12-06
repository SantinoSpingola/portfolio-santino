/* ============================================================
   CONFIGURATION — editar para actualizar el portfolio
   ============================================================ */

// Cambiar done:false → true para marcar cursos completados
const CERTS = [
  { name:"Claude 101",                          done:true, date:"ABR 2026" },
  { name:"Claude Code 101",                     done:true, date:"ABR 2026" },
  { name:"Claude Code in Action",               done:true, date:"MAY 2026" },
  { name:"AI Fluency: Framework & Foundations", done:true, date:"2026"     },
  { name:"Introduction to Claude Cowork",       done:true, date:"ABR 2026" },
];

// URLs de verificacion (mismo orden que CERTS). Dejar "#" si no disponible aun.
const CERT_URLS = [
  "https://verify.skilljar.com/c/mpu7g2csoxjy",  // Claude 101
  "https://verify.skilljar.com/c/um68gpivm9hh",  // Claude Code 101
  "https://verify.skilljar.com/c/docsi9w2chup",  // Claude Code in Action
  "https://verify.skilljar.com/c/ntbmgn8eb48h",  // AI Fluency: Framework & Foundations
  "https://verify.skilljar.com/c/f462y5dwjyb4",  // Introduction to Claude Cowork
];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ============================================================
   INTRO — el logo sube y la lista gira a su lugar
   ============================================================ */
const splash = document.getElementById("splash");
const startIntro = () => document.body.classList.remove("intro");

if (document.documentElement.classList.contains("splash-on") && splash) {
  // El logo entra, se sostiene y sale; la cortina sube y recién ahí gira la lista
  let leaving = false;
  const leave = () => {
    if (leaving) return;
    leaving = true;
    splash.classList.add("is-out");
    setTimeout(startIntro, 700);
    setTimeout(() => {
      document.documentElement.classList.remove("splash-on");
      splash.remove();
    }, 1500);
  };
  const timer = setTimeout(leave, 2300);
  // Click o tecla: se saltea
  const skip = () => { clearTimeout(timer); leave(); };
  splash.addEventListener("click", skip);
  window.addEventListener("keydown", skip, { once:true });
} else {
  setTimeout(startIntro, 150);
}

/* ============================================================
   CERTIFICACIONES
   ============================================================ */
(function buildCerts() {
  const list = document.getElementById("cert-list");
  if (!list) return;
  CERTS.forEach((c, i) => {
    const li  = document.createElement("li");
    const url = CERT_URLS[i] || "#";
    const label = `${c.name} <span class="date">${c.done ? c.date || "2026" : "en curso"}</span>`;
    li.innerHTML = c.done && url !== "#"
      ? `<a class="u" href="${url}" target="_blank" rel="noopener">${label}</a>`
      : label;
    list.appendChild(li);
  });
})();

/* ============================================================
   MODOS DE COLOR — ultra · night · light
   ============================================================ */
const THEME_COLORS = { ultra:"#4801FF", night:"#000000", light:"#F2F2F2" };
const modeBtns = document.querySelectorAll(".mode");

function setMode(mode) {
  const root = document.documentElement;
  if (mode === "ultra") delete root.dataset.mode; else root.dataset.mode = mode;
  modeBtns.forEach(b => {
    const on = b.dataset.mode === mode;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-pressed", String(on));
  });
  document.getElementById("theme-color").setAttribute("content", THEME_COLORS[mode]);
  try { localStorage.setItem("color-mode", mode); } catch (e) {}
}
setMode(document.documentElement.dataset.mode || "ultra");
modeBtns.forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));

/* ============================================================
   PERSPECTIVA — el punto de fuga sigue al centro de la pantalla,
   así cada título se deforma distinto según dónde esté
   ============================================================ */
const stage = document.getElementById("work");
let ticking = false;
function updatePerspective() {
  const y = window.scrollY + window.innerHeight * .5 - stage.offsetTop;
  stage.style.setProperty("--po-y", `${Math.round(y)}px`);
  ticking = false;
}
window.addEventListener("scroll", () => {
  if (!ticking) { ticking = true; requestAnimationFrame(updatePerspective); }
}, { passive:true });
window.addEventListener("resize", updatePerspective);
updatePerspective();

/* ============================================================
   HOVER — marca la lista para que el título activo quede en contorno
   ============================================================ */
const projects = document.getElementById("projects");
projects.querySelectorAll(".project").forEach(li => {
  li.addEventListener("mouseenter", () => projects.classList.add("is-hovering"));
  li.addEventListener("mouseleave", () => projects.classList.remove("is-hovering"));
});

/* ============================================================
   PANEL — sobre mí y casos, con deep link por hash
   ============================================================ */
const panel    = document.getElementById("panel");
const sheets   = [...panel.querySelectorAll(".sheet")];
const navLinks = panel.querySelectorAll(".panel-nav a");
let lastTrigger = null;

// "#contacto" vive dentro de "sobre mí": se abre la hoja y se scrollea al bloque
function resolve(hash) {
  const id = (hash || "").replace(/^#/, "");
  if (!id) return null;
  const target = document.getElementById(id);
  const sheet  = target && target.closest(".sheet");
  return sheet ? { sheet, target } : null;
}

function openPanel(hash, { push = true } = {}) {
  const found = resolve(hash);
  if (!found) return;
  sheets.forEach(s => s.classList.toggle("is-active", s === found.sheet));
  panel.setAttribute("aria-label", found.sheet.dataset.title || "Detalle");
  navLinks.forEach(a => a.setAttribute("aria-current", String(a.getAttribute("href") === `#${found.target.id}`)));
  document.body.classList.add("panel-open");

  if (found.target !== found.sheet) {
    requestAnimationFrame(() => {
      const top = found.target.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
      panel.scrollTo({ top: top - 140, behavior: reduceMotion ? "auto" : "smooth" });
    });
  } else {
    panel.scrollTop = 0;
  }
  if (push && location.hash !== hash) history.pushState(null, "", hash);
  document.getElementById("panel-close").focus({ preventScroll:true });
}

function closePanel({ push = true } = {}) {
  if (!document.body.classList.contains("panel-open")) return;
  document.body.classList.remove("panel-open");
  projects.querySelectorAll(".is-selected").forEach(li => li.classList.remove("is-selected"));
  if (push && location.hash) history.pushState(null, "", location.pathname + location.search);
  if (lastTrigger) { lastTrigger.focus({ preventScroll:true }); lastTrigger = null; }
}

// Cualquier link interno que apunte a una hoja abre el panel.
// Desde la lista grande, el título gira de frente antes de abrir.
document.addEventListener("click", e => {
  // Con el giro 3D el click suele caer en el <li> y no en el link: toda la fila cuenta
  const row = e.target.closest(".project");
  const a = row ? row.querySelector("a") : e.target.closest('a[href^="#"]');
  if (!a || !resolve(a.getAttribute("href"))) return;
  e.preventDefault();
  if (!document.body.classList.contains("panel-open")) lastTrigger = a;

  const li = a.closest(".project");
  if (li) {
    li.classList.add("is-selected");
    setTimeout(() => openPanel(a.getAttribute("href")), reduceMotion ? 0 : 450);
  } else {
    openPanel(a.getAttribute("href"));
  }
});

panel.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", e => {
  e.preventDefault();
  closePanel();
}));

document.getElementById("logo").addEventListener("click", e => {
  e.preventDefault();
  window.scrollTo({ top:0, behavior: reduceMotion ? "auto" : "smooth" });
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closePanel();
});

window.addEventListener("popstate", () => {
  if (resolve(location.hash)) openPanel(location.hash, { push:false });
  else closePanel({ push:false });
});

// Deep link: se abre después del load para que el salto nativo al ancla no mueva el panel
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (resolve(location.hash)) {
  openPanel(location.hash, { push:false });
  window.addEventListener("load", () => setTimeout(() => {
    window.scrollTo(0, 0);
    openPanel(location.hash, { push:false });
  }, 0));
}

/* ============================================================
   3D — la lista sigue al mouse y se inclina con la velocidad del scroll
   ============================================================ */
const finePointer = window.matchMedia("(pointer: fine)").matches;

if (!reduceMotion) {
  const target = { rx:0, ry:0, skew:0 };
  const cur    = { rx:0, ry:0, skew:0 };
  let lastY = window.scrollY;

  if (finePointer) {
    window.addEventListener("pointermove", e => {
      const x = e.clientX / window.innerWidth  - .5;
      const y = e.clientY / window.innerHeight - .5;
      target.ry = x * 10;      // grados
      target.rx = -y * 6;
    }, { passive:true });
    document.addEventListener("pointerleave", () => { target.rx = 0; target.ry = 0; });
  }

  (function loop() {
    const dy = window.scrollY - lastY;
    lastY = window.scrollY;
    target.skew = Math.max(-8, Math.min(8, dy * .35));
    cur.rx   += (target.rx   - cur.rx)   * .06;
    cur.ry   += (target.ry   - cur.ry)   * .06;
    cur.skew += (target.skew - cur.skew) * .12;
    if (!document.body.classList.contains("panel-open")) {
      projects.style.transform =
        `rotateX(${cur.rx.toFixed(2)}deg) rotateY(${cur.ry.toFixed(2)}deg) skewY(${(cur.skew * .3).toFixed(2)}deg)`;
    }
    requestAnimationFrame(loop);
  })();
}

/* ============================================================
   PREVIEW — tarjeta que sigue al cursor y cuenta qué hay en cada sección
   ============================================================ */
if (finePointer) {
  const card = document.createElement("div");
  card.className = "peek";
  card.setAttribute("aria-hidden", "true");
  card.innerHTML = `<span class="peek-num"></span><p class="peek-desc"></p><span class="peek-cta">Abrir →</span>`;
  document.body.appendChild(card);
  const pos = { x:0, y:0, tx:0, ty:0 };

  projects.querySelectorAll(".project").forEach(li => {
    const a = li.querySelector("a");
    li.addEventListener("mouseenter", () => {
      card.querySelector(".peek-num").textContent  = a.dataset.info || "";
      card.querySelector(".peek-desc").textContent = a.dataset.desc || "";
      card.classList.add("is-on");
    });
    li.addEventListener("mouseleave", () => card.classList.remove("is-on"));
  });
  window.addEventListener("pointermove", e => { pos.tx = e.clientX; pos.ty = e.clientY; }, { passive:true });
  (function follow() {
    const vx = pos.tx - pos.x;
    pos.x += vx * .18; pos.y += (pos.ty - pos.y) * .18;
    const rot = Math.max(-12, Math.min(12, vx * .15));
    card.style.transform = `translate3d(${pos.x + 24}px, ${pos.y + 24}px, 0) rotate(${rot.toFixed(2)}deg)`;
    requestAnimationFrame(follow);
  })();
}

/* ============================================================
   TILT — tarjetas y capturas giran en 3D bajo el cursor
   ============================================================ */
if (finePointer && !reduceMotion) {
  document.querySelectorAll(".tilt, .shots figure").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - .5;
      const y = (e.clientY - r.top)  / r.height - .5;
      el.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${((x + .5) * 100).toFixed(0)}%`);
      el.style.setProperty("--gy", `${((y + .5) * 100).toFixed(0)}%`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
  });
}

/* ============================================================
   CASOS — anterior / siguiente, con flechas del teclado
   ============================================================ */
const caseOrder = [...document.querySelectorAll("#proyectos .index a")]
  .map(a => a.getAttribute("href"))
  .filter((h, i, arr) => arr.indexOf(h) === i && document.querySelector(h));

const caseTitle = h => {
  const s = document.querySelector(h);
  return (s && s.dataset.title) || h.slice(1);
};

caseOrder.forEach((h, i) => {
  const sheet = document.querySelector(h);
  const prev  = caseOrder[(i - 1 + caseOrder.length) % caseOrder.length];
  const next  = caseOrder[(i + 1) % caseOrder.length];
  const nav = document.createElement("nav");
  nav.className = "case-nav";
  nav.setAttribute("aria-label", "Otros proyectos");
  nav.innerHTML =
    `<a href="${prev}" class="case-prev"><span>← Anterior</span><strong>${caseTitle(prev)}</strong></a>` +
    `<a href="#proyectos" class="case-all"><span>${String(i + 1).padStart(2, "0")} / ${caseOrder.length}</span><strong>Todos los proyectos</strong></a>` +
    `<a href="${next}" class="case-next"><span>Siguiente →</span><strong>${caseTitle(next)}</strong></a>`;
  sheet.appendChild(nav);
});

document.addEventListener("keydown", e => {
  if (!document.body.classList.contains("panel-open")) return;
  if (e.target.closest("input, textarea, select")) return;
  const active = panel.querySelector(".sheet.is-active");
  const i = active ? caseOrder.indexOf(`#${active.id}`) : -1;
  if (i < 0) return;
  if (e.key === "ArrowRight") openPanel(caseOrder[(i + 1) % caseOrder.length]);
  if (e.key === "ArrowLeft")  openPanel(caseOrder[(i - 1 + caseOrder.length) % caseOrder.length]);
});

/* ============================================================
   PROGRESO — barra de lectura dentro del panel
   ============================================================ */
const progress = document.createElement("span");
progress.className = "panel-progress";
progress.setAttribute("aria-hidden", "true");
panel.querySelector(".panel-top").appendChild(progress);
panel.addEventListener("scroll", () => {
  const max = panel.scrollHeight - panel.clientHeight;
  progress.style.transform = `scaleX(${max > 0 ? panel.scrollTop / max : 0})`;
}, { passive:true });

/* ============================================================
   AJUSTE — ninguna palabra se corta: la lista toma el tamaño que
   permite a la palabra más larga entrar entera, y cada título de
   caso se achica solo si una palabra no entra en su columna
   ============================================================ */
function fitList() {
  const links = [...projects.querySelectorAll("a")];
  const probe = 100;
  projects.style.setProperty("--list-size", `${probe}px`);
  const widest = Math.max(...links.map(a => a.offsetWidth));
  // Girada ocupa menos ancho: se aprovecha ese margen sin que se salga de la pantalla
  const room   = projects.clientWidth * (window.innerWidth < 768 ? 1.25 : 1);
  const max    = window.innerWidth * (window.innerWidth < 768 ? .13 : .096);
  const size   = Math.min(max, probe * room / widest);
  projects.style.setProperty("--list-size", `${size.toFixed(1)}px`);
}

function fitTitle(el) {
  el.style.fontSize = "";
  const w = el.clientWidth;
  if (w && el.scrollWidth > w) {
    const fs = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize = `${Math.floor(fs * w / el.scrollWidth * .98)}px`;
  }
}
const fitActiveTitle = () => {
  const t = panel.querySelector(".sheet.is-active .case-title");
  if (t) fitTitle(t);
};

// Se reajusta al abrir cada hoja, al cambiar el tamaño y cuando carga la tipografía
new MutationObserver(fitActiveTitle).observe(panel, { subtree:true, attributes:true, attributeFilter:["class"] });
let fitTimer;
window.addEventListener("resize", () => {
  clearTimeout(fitTimer);
  fitTimer = setTimeout(() => { fitList(); fitActiveTitle(); }, 120);
});
fitList();
fitActiveTitle();
if (document.fonts) document.fonts.ready.then(() => { fitList(); fitActiveTitle(); });

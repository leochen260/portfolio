// =============== FOND VIVANT : constellation de particules ===============
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");
const mouse = { x: -9999, y: -9999 };
let particles = [];
let W, H, DPR;

const COLORS = ["124,92,255", "0,212,255", "255,79,163"];

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const count = Math.floor((W * H) / 20000);
  particles = Array.from({ length: Math.min(count, 90) }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    r: Math.random() * 1.8 + 0.6,
    c: COLORS[Math.floor(Math.random() * COLORS.length)],
    phase: Math.random() * Math.PI * 2,
  }));
}

function draw(t) {
  ctx.clearRect(0, 0, W, H);
  const LINK = 130;

  for (const p of particles) {
    // répulsion douce de la souris
    const dx = p.x - mouse.x, dy = p.y - mouse.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < 160 * 160) {
      const f = (1 - Math.sqrt(d2) / 160) * 0.6;
      p.vx += (dx / Math.sqrt(d2 || 1)) * f * 0.12;
      p.vy += (dy / Math.sqrt(d2 || 1)) * f * 0.12;
    }
    p.vx *= 0.985; p.vy *= 0.985;
    p.vx += (Math.random() - 0.5) * 0.02;
    p.vy += (Math.random() - 0.5) * 0.02;
    p.x += p.vx; p.y += p.vy;

    if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
    if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;

    const twinkle = 0.4 + Math.sin(t * 0.002 + p.phase) * 0.25;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.c},${twinkle})`;
    ctx.shadowBlur = 6;
    ctx.shadowColor = `rgba(${p.c},0.8)`;
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  // liens entre particules proches
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i], b = particles[j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const d = Math.hypot(dx, dy);
      if (d < LINK) {
        ctx.strokeStyle = `rgba(${a.c},${(1 - d / LINK) * 0.12})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    // liens vers la souris
    const p = particles[i];
    const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
    if (md < 200) {
      ctx.strokeStyle = `rgba(0,212,255,${(1 - md / 200) * 0.25})`;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
    }
  }
  if (!reduceMotion) requestAnimationFrame(draw);
}

resize();
window.addEventListener("resize", resize);
requestAnimationFrame(draw);

// =============== Halo qui suit le curseur ===============
const glow = document.querySelector(".cursor-glow");
let gx = 0, gy = 0, tx = 0, ty = 0;
window.addEventListener("pointermove", (e) => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  tx = e.clientX; ty = e.clientY;
});
window.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
(function follow() {
  gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
  glow.style.transform = `translate(${gx - 240}px, ${gy - 240}px)`;
  requestAnimationFrame(follow);
})();

// =============== Effet machine à écrire ===============
const typed = document.querySelector(".typed");
const words = JSON.parse(typed.dataset.words);
let wi = 0, ci = 0, deleting = false;
function type() {
  const word = words[wi];
  typed.textContent = word.slice(0, ci);
  if (!deleting && ci < word.length) ci++;
  else if (deleting && ci > 0) ci--;
  else if (!deleting) { deleting = true; return setTimeout(type, 1600); }
  else { deleting = false; wi = (wi + 1) % words.length; }
  setTimeout(type, deleting ? 45 : 90);
}
type();

// =============== Apparition au scroll + compteurs ===============
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.transitionDelay = `${siblings.indexOf(el) * 90}ms`;
    el.classList.add("visible");
    const counter = el.querySelector("[data-count]");
    if (counter) countUp(counter);
    io.unobserve(el);
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

function countUp(el) {
  const target = +el.dataset.count;
  const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
  const start = performance.now();
  const dur = 1400;
  (function step(now) {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = pre + Math.round(target * (1 - Math.pow(1 - p, 3))) + suf;
    if (p < 1) requestAnimationFrame(step);
  })(start);
}

// =============== Cartes 3D (tilt) ===============
if (window.matchMedia("(hover: hover)").matches && !reduceMotion) {
  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transition = "transform 0.1s";
      card.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transition = "transform 0.5s ease";
      card.style.transform = "";
    });
  });

  // Boutons magnétiques
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });
}

// =============== Navigation ===============
const nav = document.querySelector(".nav");
const menu = document.querySelector(".nav nav");
const burger = document.querySelector(".burger");
burger.addEventListener("click", () => {
  burger.classList.toggle("open");
  menu.classList.toggle("open");
});
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
  burger.classList.remove("open");
  menu.classList.remove("open");
}));
window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 40));

// lien actif selon la section visible
const links = [...menu.querySelectorAll('a[href^="#"]')];
const sectionObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${e.target.id}`));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("section[id]").forEach((s) => sectionObs.observe(s));

document.getElementById("year").textContent = new Date().getFullYear();

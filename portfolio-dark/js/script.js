/* =========================================================
   Portfolio Davin Abdiansyah — Vanilla JavaScript
   ========================================================= */
(function () {
  "use strict";

  /* ---------- PENGATURAN (boleh diubah) ---------- */
  const TYPING_TEXTS = [
    "Information Systems Student",
    "Web Development Learner",
    "UI/UX Design Enthusiast"
  ];
  const LOADING_TIME = 2000; // milidetik

  const root = document.documentElement;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const hasObserver = "IntersectionObserver" in window;

  /* ---------- 1. Preferensi animasi ---------- */
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let saved = null;
  try { saved = localStorage.getItem("motion"); } catch (e) { /* penyimpanan diblokir */ }
  let motion = saved ? saved === "on" : !reduceQuery.matches;
  root.classList.toggle("motion-off", !motion);

  /* ---------- 2. Loading screen ---------- */
  const loader = $("#loader");

  function startPage() {
    loader.classList.add("done");
    root.classList.add("ready");
    if (motion) buildHero();
    typeLoop();
  }

  function runLoader() {
    if (!motion) return startPage();

    const swarm = $("#swarm");
    const colors = ["var(--sage)", "var(--blue)", "var(--purple)", "var(--muted)"];
    for (let i = 0; i < 18; i++) {
      const cursor = document.createElement("i");
      cursor.style.setProperty("--a", i * 20 + "deg");
      cursor.style.setProperty("--r", 55 + (i % 4) * 16 + "px");
      cursor.style.setProperty("--t", 1.8 + (i % 3) * 0.4 + "s");
      cursor.style.setProperty("--c", colors[i % colors.length]);
      cursor.style.setProperty("--d", -i * 0.07 + "s");
      swarm.appendChild(cursor);
    }

    const begin = performance.now();
    (function tick(now) {
      const progress = Math.min(1, Math.max(0, (now - begin) / LOADING_TIME));
      $("#loaderFill").style.transform = "scaleX(" + progress + ")";
      $("#loaderNum").textContent = Math.round(progress * 100) + "%";
      if (progress < 1) requestAnimationFrame(tick);
      else startPage();
    })(begin);
  }

  /* ---------- 3. Animasi menyusun layout di Hero ---------- */
  function buildHero() {
    $$(".hero .build").forEach((element, index) => {
      const delay = index * 0.16 + "s";
      element.style.setProperty("--delay", delay);

      const frame = document.createElement("span");
      frame.className = "frame";
      frame.setAttribute("aria-hidden", "true");
      const size = Math.round(element.offsetWidth) + " × " + Math.round(element.offsetHeight);
      frame.innerHTML = "<b>" + element.dataset.label + " · " + size + "</b><i></i>";
      element.appendChild(frame);
      frame.addEventListener("animationend", (e) => { if (e.target === frame) frame.remove(); });
    });
  }

  /* ---------- 4. Typing animation ---------- */
  function typeLoop() {
    const target = $("#typing");
    let word = 0;
    let length = TYPING_TEXTS[0].length;
    let deleting = true;
    let timer;

    if (motion) { length = 0; deleting = false; target.textContent = ""; }

    function step() {
      if (!motion) { target.textContent = TYPING_TEXTS[0]; timer = setTimeout(step, 600); return; }
      const text = TYPING_TEXTS[word];
      length += deleting ? -1 : 1;
      target.textContent = text.slice(0, Math.max(0, length));

      let wait = deleting ? 35 : 75;
      if (!deleting && length >= text.length) { deleting = true; wait = 2200; }
      else if (deleting && length <= 0) { deleting = false; word = (word + 1) % TYPING_TEXTS.length; wait = 350; }
      timer = setTimeout(step, wait);
    }
    clearTimeout(timer);
    timer = setTimeout(step, motion ? 900 : 600);
  }

  /* ---------- 5. Partikel (canvas) ---------- */
  const canvas = $("#particles");
  const ctx = canvas.getContext && canvas.getContext("2d");
  const mouse = { x: 0, y: 0 };
  let particles = [];
  let frameId = null;

  function resizeCanvas() {
    if (!ctx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.min(70, Math.round(w / 18));
    particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -0.06 - Math.random() * 0.2,
      size: 0.6 + Math.random() * 1.5,
      depth: 6 + Math.random() * 24,
      cross: i % 9 === 0
    }));
  }

  function drawParticles() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(146,153,145,.55)";
    ctx.strokeStyle = "rgba(100,119,138,.75)";

    particles.forEach((p) => {
      p.x = (p.x + p.vx + w) % w;
      p.y = (p.y + p.vy + h) % h;
      const x = p.x + mouse.x * p.depth;
      const y = p.y + mouse.y * p.depth;
      ctx.beginPath();
      if (p.cross) {
        ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y);
        ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4);
        ctx.stroke();
      } else {
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    frameId = requestAnimationFrame(drawParticles);
  }

  function updateParticles() {
    if (!ctx) return;
    cancelAnimationFrame(frameId);
    if (motion && !document.hidden) frameId = requestAnimationFrame(drawParticles);
  }

  resizeCanvas();
  updateParticles();
  let lastWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    // Abaikan perubahan tinggi akibat address bar di smartphone
    if (window.innerWidth !== lastWidth) { lastWidth = window.innerWidth; resizeCanvas(); }
    onScroll();
  });
  document.addEventListener("visibilitychange", updateParticles);

  /* ---------- 6. Parallax mouse ---------- */
  const layers = $$("[data-depth]");
  let parallaxQueued = false;

  if (window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (e) => {
      if (!motion) return;
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
      if (parallaxQueued) return;
      parallaxQueued = true;
      requestAnimationFrame(() => {
        layers.forEach((layer) => {
          const depth = Number(layer.dataset.depth);
          // properti "translate" tidak bentrok dengan animasi "transform"
          const base = layer.classList.contains("watermark") ? "-50%" : "0px";
          const baseY = layer.classList.contains("watermark") && window.innerWidth > 900 ? "-50%" : "0px";
          layer.style.translate =
            "calc(" + base + " + " + mouse.x * depth + "px) calc(" + baseY + " + " + mouse.y * depth + "px)";
        });
        parallaxQueued = false;
      });
    }, { passive: true });
  }

  // Sorot cahaya pada card
  $$(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - box.left + "px");
      card.style.setProperty("--my", e.clientY - box.top + "px");
    });
  });

  /* ---------- 7. Navbar, hamburger, scroll ---------- */
  const header = $("#header");
  const hamburger = $("#hamburger");
  const navMenu = $("#navMenu");
  const navLinks = $$(".nav-link");
  const sections = $$("main section[id]");
  const timeline = $("#timeline");

  function setMenu(open) {
    navMenu.classList.toggle("open", open);
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
    hamburger.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  }
  hamburger.addEventListener("click", () => setMenu(!navMenu.classList.contains("open")));
  navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => { if (!header.contains(e.target)) setMenu(false); });

  function onScroll() {
    const y = window.scrollY;
    const view = window.innerHeight;
    const max = root.scrollHeight - view;

    header.classList.toggle("scrolled", y > 20);
    $("#scrollProgress").style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    $("#toTop").classList.toggle("show", y > view * 0.7);

    let current = sections[0].id;
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= view * 0.4) current = s.id; });
    if (y >= max - 4) current = sections[sections.length - 1].id;
    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === "#" + current;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });

    // Garis timeline mengikuti scroll
    const box = timeline.getBoundingClientRect();
    const filled = motion ? Math.min(1, Math.max(0, (view * 0.7 - box.top) / box.height)) : 1;
    $("#timelineFill").style.transform = "scaleY(" + filled + ")";
    $$(".timeline-item").forEach((item) => {
      item.classList.toggle("lit", item.offsetTop + 40 <= filled * box.height);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- 8. Skill: progress bar dari data-level ---------- */
  $$(".skill-card").forEach((card) => {
    const level = Math.min(100, Math.max(0, Number(card.dataset.level) || 0));
    const label = level < 45 ? "Tahap belajar" : level < 75 ? "Dasar" : "Cukup mahir";
    const name = card.querySelector("h3").textContent;
    card.insertAdjacentHTML("beforeend",
      '<div class="progress-info"><span>' + label + "</span><span>" + level + "%</span></div>" +
      '<div class="progress" role="progressbar" aria-label="' + name + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + level + '">' +
      '<div class="progress-bar"></div></div>');
  });

  /* ---------- 9. Scroll reveal bertahap ---------- */
  function show(element) {
    element.classList.add("visible");
    const bar = element.querySelector(".progress-bar");
    if (bar) bar.style.transform = "scaleX(" + element.querySelector(".progress").getAttribute("aria-valuenow") / 100 + ")";
    // Hapus jeda stagger setelah muncul agar hover tetap responsif
    setTimeout(() => element.classList.add("settled"), 1400);
  }

  const revealItems = $$(".reveal, .split");
  if (hasObserver) {
    const observer = new IntersectionObserver((entries) => {
      let order = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.style.setProperty("--i", order++);
        show(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach(show);
  }

  /* ---------- 10. Popup project ---------- */
  const modal = $("#projectModal");

  $$(".view-project").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".project-card");
      const link = card.dataset.link;
      if (link) { window.open(link, "_blank", "noopener"); return; }

      const image = card.querySelector("img");
      $("#modalImage").src = image.src;
      $("#modalImage").alt = image.alt;
      $("#modalTag").textContent = card.querySelector(".tag").textContent;
      $("#modalTitle").textContent = card.querySelector("h3").textContent;
      $("#modalDetail").textContent = card.dataset.detail;
      if (modal.showModal) modal.showModal();
      else modal.setAttribute("open", "");
    });
  });

  function closeModal() {
    if (modal.close) modal.close();
    else modal.removeAttribute("open");
  }
  $("#modalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  /* ---------- 11. Tombol jeda / aktifkan animasi ---------- */
  const toggle = $("#motionToggle");

  function applyMotion() {
    root.classList.toggle("motion-off", !motion);
    toggle.textContent = motion ? "Jeda animasi" : "Aktifkan animasi";
    if (!motion) {
      $$(".frame").forEach((f) => f.remove());
      layers.forEach((layer) => { layer.style.translate = ""; });
    }
    updateParticles();
    onScroll();
  }
  toggle.addEventListener("click", () => {
    motion = !motion;
    try { localStorage.setItem("motion", motion ? "on" : "off"); } catch (e) { /* abaikan */ }
    applyMotion();
  });

  applyMotion();
  runLoader();
})();

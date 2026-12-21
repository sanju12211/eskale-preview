/* esKale — EFFET HIVER (fêtes de fin d'année) : de vrais flocons, lents et
   chaleureux, sur toutes les pages du site. Pleine intensité sur le premier
   écran, puis une neige plus légère et continue pendant la lecture. Sur la
   page d'accueil, aucun flocon pendant la visite de la maison (#track) : la
   neige reprend après la visite.

   POUR LE RETIRER EN JANVIER (deux endroits, rien d'autre à toucher) :
     1. film/tools/build_pages.py : WINTER = False, puis régénérer les pages
        (les 69 pages perdent le script et le mot de saison du pied de page) ;
     2. site/index.html : supprimer les trois lignes repérées « EFFET HIVER »
        (<p class="season">, <p class="season-foot">, <script src="js/winter.js">). */
(() => {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const c = document.createElement("canvas");
  c.id = "winter";
  c.setAttribute("aria-hidden", "true");
  Object.assign(c.style, { position: "fixed", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "60" });
  document.body.appendChild(c);
  const ctx = c.getContext("2d");

  const mobile = matchMedia("(max-width: 820px)").matches;
  const N = mobile ? 42 : 88;   // few enough to stay elegant, never a gadget
  let W = 0, H = 0, DPR = 1, flakes = [], sprites = null, alpha = 1, running = true;
  let mx = 0, smx = 0; // pointer → gentle wind

  // ── sprites: six-branched crystals drawn once, then stamped ──
  function crystal(size, detail, warm) {
    const s = document.createElement("canvas");
    s.width = s.height = Math.ceil(size * 1.7);
    const g = s.getContext("2d");
    g.translate(s.width / 2, s.height / 2);
    g.strokeStyle = warm ? "rgba(255, 244, 228, .96)" : "rgba(255, 250, 242, .96)";
    g.lineCap = "round";
    g.shadowColor = "rgba(255, 230, 190, .9)";
    g.shadowBlur = size * 0.16;
    const r = size / 2;
    for (let k = 0; k < 6; k++) {
      g.save();
      g.rotate((k * Math.PI) / 3);
      g.lineWidth = Math.max(1, size * 0.065);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.stroke();
      if (detail) {
        g.lineWidth = Math.max(0.8, size * 0.045);
        for (const f of [0.42, 0.68]) {
          g.beginPath();
          g.moveTo(0, -r * f); g.lineTo(-r * 0.24, -r * (f + 0.18));
          g.moveTo(0, -r * f); g.lineTo(r * 0.24, -r * (f + 0.18));
          g.stroke();
        }
        g.beginPath(); g.arc(0, -r * 0.2, size * 0.035, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    }
    return s;
  }
  function bokeh(size) {
    const s = document.createElement("canvas");
    s.width = s.height = size * 2;
    const g = s.getContext("2d");
    const grd = g.createRadialGradient(size, size, 0, size, size, size);
    grd.addColorStop(0, "rgba(255, 246, 232, .85)");
    grd.addColorStop(0.5, "rgba(255, 240, 220, .35)");
    grd.addColorStop(1, "rgba(255, 240, 220, 0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, size * 2, size * 2);
    return s;
  }
  function makeSprites() {
    sprites = {
      far: [bokeh(5), bokeh(7), bokeh(9)],
      mid: [crystal(13, false, true), crystal(16, true, false), crystal(19, true, true)],
      near: [crystal(24, true, false), crystal(29, true, true), crystal(34, true, false)],
    };
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  function spawn(f, top) {
    const z = Math.random();                       // depth 0 (far) → 1 (near)
    const layer = z < 0.45 ? "far" : z < 0.8 ? "mid" : "near";
    const set = sprites[layer];
    f.z = z; f.layer = layer;
    f.sp = set[Math.floor(Math.random() * set.length)];
    f.x = rnd(-40, W + 40);
    f.y = top ? rnd(-120, -20) : rnd(-20, H);
    f.vy = (14 + z * z * 62) * (mobile ? 0.85 : 1);  // px/s: far drifts, near falls
    f.sway = rnd(0, Math.PI * 2); f.swayF = rnd(0.25, 0.6); f.swayA = 10 + z * 22;
    f.rot = rnd(0, Math.PI * 2); f.vr = rnd(-0.5, 0.5) * (layer === "near" ? 1 : 0.4);
    f.a = layer === "far" ? rnd(0.22, 0.45) : layer === "mid" ? rnd(0.5, 0.8) : rnd(0.65, 0.9);
    f.scale = rnd(0.8, 1.15);
    return f;
  }

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    c.width = Math.round(W * DPR); c.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!sprites) makeSprites();
    if (!flakes.length) flakes = Array.from({ length: N }, () => spawn({}, false));
    measure();
  }

  // ── intensity along the page ──
  // first screen: 1 · while reading: FLOOR (lighter, continuous) · homepage
  // film (#track, the house tour): 0, then FLOOR again after the tour.
  const FLOOR = 0.55;
  const track = document.getElementById("track");
  let trackEnd = 0;
  function measure() { if (track) trackEnd = track.offsetTop + track.offsetHeight; }
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  function updateAlpha() {
    const y = scrollY, h = H || innerHeight;
    const first = 1 - clamp01((y - h * 0.3) / (h * 0.55));          // 1 on the first screen, 0 once it has left
    if (!track) { alpha = FLOOR + (1 - FLOOR) * first; return; }
    const after = clamp01((y - (trackEnd - h * 0.25)) / (h * 0.6)); // 0 during the tour, 1 after it
    alpha = Math.max(first, after * FLOOR);
  }

  let last = performance.now();
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000) || 0.016;
    last = now;
    updateAlpha();
    ctx.clearRect(0, 0, W, H);
    if (alpha <= 0.001) { requestAnimationFrame(frame); return; }
    const t = now / 1000;
    const wind = Math.sin(t * 0.11) * 9 + Math.sin(t * 0.37) * 4;
    smx += (mx - smx) * 0.03;
    for (const f of flakes) {
      f.y += f.vy * dt;
      f.sway += f.swayF * dt;
      f.x += (Math.sin(f.sway) * f.swayA * 0.3 + wind * (0.35 + f.z) + smx * 26 * f.z) * dt;
      f.rot += f.vr * dt;
      if (f.y > H + 40 || f.x < -80 || f.x > W + 80) spawn(f, true);
      const s = f.sp, w = s.width * f.scale, h = s.height * f.scale;
      ctx.globalAlpha = f.a * alpha;
      if (f.layer === "near") {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.drawImage(s, -w / 2, -h / 2, w, h); ctx.restore();
      } else {
        ctx.drawImage(s, f.x - w / 2, f.y - h / 2, w, h);
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  addEventListener("resize", resize);
  addEventListener("load", measure);
  addEventListener("pointermove", (e) => { mx = (e.clientX / innerWidth - 0.5) * 2; }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) { last = performance.now(); requestAnimationFrame(frame); }
  });
  resize();
  requestAnimationFrame(frame);
})();

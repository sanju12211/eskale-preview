/* esKale — hero "Du trait à la cuisine" : the client's own kitchen shown
   three ways on the very first screen. A gold scan line sweeps once on
   arrival: esquisse (gold line drawing over the dimmed photo) → maquette 3D
   (white clay model) → réalisation (the real photo). The whole stack lives in
   a 3D perspective scene that tilts with the pointer; the copy floats at
   different depths. The three pills let the visitor replay any state. */
(() => {
  "use strict";
  const hero = document.getElementById("hero");
  if (!hero) return;
  const world = hero.querySelector(".h-world");
  const imgs = [...hero.querySelectorAll(".h-layer img")];
  const pills = [...hero.querySelectorAll(".h-pills [data-state]")];
  const depth = [...hero.querySelectorAll("[data-depth]")];
  const B = 14;                       // width of the clay band, in % of the width
  const st = { xc: -B, xl: 0, txc: 100, txl: 100 };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  // main.js waits for this before hiding the loader, so the first frame is complete
  window.heroReady = Promise.all(imgs.map((i) => (i.complete && i.naturalWidth ? true : new Promise((r) => { i.onload = i.onerror = r; }))));

  const setVars = () => {
    hero.style.setProperty("--xc", st.xc.toFixed(2) + "%");
    hero.style.setProperty("--xl", st.xl.toFixed(2) + "%");
  };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  let sweep = null;
  function play() {
    if (reduced) { st.xc = st.txc = 100; st.xl = st.txl = 100; setVars(); return; }
    st.xc = -B; st.xl = 0; setVars();
    sweep = { t0: performance.now(), d: 2800 };
  }
  function setState(name) {
    sweep = null;
    if (name === "esquisse") { st.txc = 0; st.txl = 0; }
    else if (name === "volume") { st.txc = 0; st.txl = 100; }
    else { st.txc = 100; st.txl = 100; }
  }
  function markPill() {
    const cur = st.xl <= 1 ? "esquisse" : st.xc >= 99 ? "reel" : "volume";
    pills.forEach((b) => b.classList.toggle("on", b.dataset.state === cur));
  }
  pills.forEach((b) => b.addEventListener("click", () => setState(b.dataset.state)));
  const replay = hero.querySelector(".h-pills .replay");
  if (replay) replay.addEventListener("click", play);

  // pointer parallax (desktop) / slow idle drift (touch)
  let tx = 0, ty = 0, px = 0, py = 0;
  if (fine) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; });
  }

  function frame(now) {
    if (sweep) {
      const k = Math.min(1, (now - sweep.t0) / sweep.d);
      const e = ease(k);
      st.xc = -B + e * (100 + B);
      st.xl = Math.min(100, st.xc + B);
      if (k >= 1) { sweep = null; st.txc = 100; st.txl = 100; }
    } else {
      st.xc += (st.txc - st.xc) * 0.07;
      st.xl += (st.txl - st.xl) * 0.07;
      if (Math.abs(st.txc - st.xc) < 0.05) st.xc = st.txc;
      if (Math.abs(st.txl - st.xl) < 0.05) st.xl = st.txl;
    }
    setVars();
    markPill();

    if (!fine && !reduced) { const t = now / 1000; tx = Math.sin(t * 0.33) * 0.16; ty = Math.cos(t * 0.26) * 0.1; }
    px += (tx - px) * 0.06;
    py += (ty - py) * 0.06;
    if (!reduced) {
      world.style.transform = `rotateX(${(-py * 3).toFixed(3)}deg) rotateY(${(px * 3.6).toFixed(3)}deg) translate3d(${(-px * 20).toFixed(1)}px, ${(-py * 14).toFixed(1)}px, 0) scale(1.07)`;
      for (const el of depth) { const d = +el.dataset.depth; el.style.transform = `translate3d(${(px * d).toFixed(1)}px, ${(py * d * 0.8).toFixed(1)}px, 0)`; }
    }
    hero.style.setProperty("--mx", (50 + px * 90).toFixed(1) + "%");
    hero.style.setProperty("--my", (50 + py * 90).toFixed(1) + "%");
    hero.style.setProperty("--sy", Math.min(scrollY, innerHeight * 1.2).toFixed(0));
    requestAnimationFrame(frame);
  }

  window.heroReady.then(() => {
    hero.classList.add("ready");
    setTimeout(play, 420);
    requestAnimationFrame(frame);
  });
})();

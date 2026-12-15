/* esKale — shared behaviour: mobile menu, reveals, project filters,
   gallery lightbox, contact form (mailto until a form backend exists). */
(() => {
  // mobile menu
  const burger = document.querySelector(".burger");
  if (burger) {
    burger.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll("#mnav a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-open")));
    addEventListener("keydown", (e) => e.key === "Escape" && document.body.classList.remove("menu-open"));
  }

  // reveal on scroll (IntersectionObserver + scroll fallback for instant jumps)
  const reveal = document.querySelectorAll("[data-reveal]");
  if (reveal.length) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.12 });
    reveal.forEach((el) => io.observe(el));
    const now = () => document.querySelectorAll("[data-reveal]:not(.in)").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.94 && r.bottom > 0) el.classList.add("in");
    });
    addEventListener("scroll", now, { passive: true });
    now();
  }

  // réalisations filter
  const filters = document.querySelector(".filters");
  if (filters) {
    const cards = [...document.querySelectorAll(".cards .card[data-cats]")];
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      filters.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      const f = b.dataset.filter;
      cards.forEach((c) => c.classList.toggle("hide", f !== "all" && !c.dataset.cats.split(" ").includes(f)));
      cards.filter((c) => !c.classList.contains("hide")).forEach((c) => c.classList.add("in"));
    });
  }

  // lightbox for every .gallery
  const lb = document.getElementById("lightbox");
  if (lb) {
    const img = lb.querySelector("img"), cap = lb.querySelector(".cap");
    let group = [], idx = 0;
    const show = (i) => {
      idx = (i + group.length) % group.length;
      const a = group[idx];
      img.src = a.getAttribute("href");
      img.alt = a.dataset.caption || "";
      cap.textContent = a.dataset.caption || "";
    };
    document.querySelectorAll(".gallery").forEach((g) => {
      const links = [...g.querySelectorAll("a")];
      links.forEach((a, i) => a.addEventListener("click", (e) => {
        e.preventDefault();
        group = links;
        show(i);
        lb.hidden = false;
        document.body.style.overflow = "hidden";
      }));
    });
    const close = () => { lb.hidden = true; document.body.style.overflow = ""; img.removeAttribute("src"); };
    lb.querySelector(".x").addEventListener("click", close);
    lb.querySelector(".prev").addEventListener("click", () => show(idx - 1));
    lb.querySelector(".next").addEventListener("click", () => show(idx + 1));
    lb.addEventListener("click", (e) => e.target === lb && close());
    addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  // contact form: opens the visitor's mail app with everything filled in.
  // When the site goes live, point this at a real form backend instead.
  const form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const v = (n) => (form.elements[n]?.value || "").trim();
      const subject = `Demande de projet – ${v("demande")}`;
      const body = [
        `Nom : ${v("prenom")} ${v("nom")}`,
        `Email : ${v("email")}`,
        `Téléphone : ${v("telephone") || "—"}`,
        `Ville : ${v("ville") || "—"}`,
        `Demande : ${v("demande")}`,
        "",
        v("message"),
      ].join("\n");
      location.href = `mailto:contact@eskale-design.fr?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      form.querySelector(".ok").style.display = "block";
    });
  }
})();

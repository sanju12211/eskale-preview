/* esKale — shared behaviour for every page: the Menu, reveal-on-scroll,
   réalisations filter, gallery lightbox and the rendez-vous / contact form. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // pages in realisations/ and blog/ sit one level down: read the prefix off the logo link
  // on index.html the logo points to "#top", so fall back to this script's own src (js/site.js or ../js/site.js)
  const logo = $("#brandnav .logo");
  const ROOT = (() => {
    const h = logo ? (logo.getAttribute("href") || "") : "";
    if (/index\.html/.test(h)) return h.replace(/index\.html.*$/, "");
    const s = (document.currentScript && document.currentScript.getAttribute("src")) || "";
    return s.replace(/js\/site\.js.*$/, "");
  })();
  const PAGE = document.body.dataset.page || (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "");

  /* ── Menu: three little lines + "Menu", opens the animated full-screen menu ── */
  const LINKS = [
    ["index.html", "Accueil", "media/agence.webp", "Faites escale chez esKale", "index"],
    ["agence.html", "L'agence", "media/a/karine_emerine.webp", "Karine, Emerine, Cédric et Bruno", "agence"],
    ["showroom.html", "Showroom", "media/showroom.webp", "4 allée de la Verte Vallée, Caen", "showroom"],
    ["cuisines.html", "Cuisines", "media/univers-cuisines.webp", "Cuisines sur mesure", "cuisines"],
    ["ameublement.html", "Ameublement", "media/univers-ameublement.webp", "Ameublement sur mesure", "ameublement"],
    ["decoration.html", "Décoration", "media/univers-decoration.webp", "Décoration d'intérieur", "decoration"],
    ["boutique.html", "Boutique", "media/univers-boutique.webp", "Ferm Living, Ronda Design, Vetsak…", "boutique"],
    ["realisations.html", "Réalisations", "media/real-honfleur.webp", "44 projets en Normandie", "realisations"],
    ["blog.html", "Blog", "media/b/actualitePicture_809775.webp", "Nouveautés et coulisses", "blog"],
    ["contact.html", "Contact", "media/a/showroom-corner.webp", "Prendre rendez-vous", "contact"],
  ];
  const btn = $(".menu-btn");
  if (btn) {
    const mm = document.createElement("nav");
    mm.id = "megamenu";
    mm.setAttribute("aria-label", "Menu principal");
    mm.setAttribute("aria-hidden", "true");
    mm.innerHTML = `<div class="mm-bg"></div>
<div class="mm-inner">
  <div class="mm-links">${LINKS.map(([h, l, , , k], i) => `<a href="${ROOT}${h}"${k === PAGE ? ' class="on"' : ""} style="--i:${i}" data-i="${i}"><small>${String(i + 1).padStart(2, "0")}</small><span>${l}</span></a>`).join("")}</div>
  <div class="mm-side">
    <div class="mm-pic"><img alt=""><img alt=""><p class="cap"></p></div>
    <div class="mm-info">
      <div><h4>Showroom</h4>4 allée de la Verte Vallée<br>14000 Caen<br>Lun. 14h – 18h · Mar. – sam. 10h – 18h</div>
      <div><h4>Contact</h4><a href="tel:+33231340880">02 31 34 08 80</a><br><a href="mailto:contact@eskale-design.fr">contact@eskale-design.fr</a><br>
        <span class="mm-social"><a href="https://www.instagram.com/eskaledesign/" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/eskaledesign/" target="_blank" rel="noopener">Facebook</a><a href="https://www.pinterest.fr/bosquetkarine/" target="_blank" rel="noopener">Pinterest</a></span></div>
      <a class="btn btn-gold mm-cta" href="${ROOT}contact.html#rdv">Prendre rendez-vous</a>
    </div>
  </div>
</div>`;
    document.body.appendChild(mm);

    const pics = $$(".mm-pic img", mm), cap = $(".mm-pic .cap", mm);
    let cur = 0, shown = -1;
    const showPic = (i) => {
      if (i === shown) return;
      shown = i;
      cur ^= 1;
      const img = pics[cur];
      const reveal = () => pics.forEach((p, j) => p.classList.toggle("show", j === cur));
      img.onload = reveal;
      img.src = ROOT + LINKS[i][2];
      if (img.complete && img.naturalWidth) reveal();
      cap.textContent = LINKS[i][3];
    };
    const links = $$(".mm-links a", mm);
    links.forEach((a) => {
      a.addEventListener("pointerenter", () => showPic(+a.dataset.i));
      a.addEventListener("focus", () => showPic(+a.dataset.i));
    });

    const txt = $(".txt", btn);
    const behind = () => [...document.body.children].filter((el) => !["brandnav", "megamenu", "loader", "winter"].includes(el.id));
    let lastFocus = null;
    const isOpen = () => document.body.classList.contains("menu-open");
    const open = () => {
      lastFocus = document.activeElement;
      document.body.classList.add("menu-open");
      btn.setAttribute("aria-expanded", "true");
      mm.setAttribute("aria-hidden", "false");
      if (txt) txt.textContent = "Fermer";
      behind().forEach((el) => { el.inert = true; });   // the page under the menu leaves the tab order
      showPic(Math.max(0, LINKS.findIndex(([, , , , k]) => k === PAGE)));
      setTimeout(() => links[0].focus({ preventScroll: true }), 400);
    };
    const close = () => {
      if (!isOpen()) return;
      document.body.classList.remove("menu-open");
      btn.setAttribute("aria-expanded", "false");
      mm.setAttribute("aria-hidden", "true");
      if (txt) txt.textContent = "Menu";
      behind().forEach((el) => { el.inert = false; });
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    btn.addEventListener("click", () => (isOpen() ? close() : open()));
    links.forEach((a) => a.addEventListener("click", close));
    addEventListener("keydown", (e) => {
      if (!isOpen()) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const f = [btn, ...$$("a, button", mm)], first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ── reveal on scroll (IntersectionObserver + scroll fallback for instant jumps) ── */
  const reveal = $$("[data-reveal]");
  if (reveal.length) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.12 });
    reveal.forEach((el) => io.observe(el));
    const now = () => $$("[data-reveal]:not(.in)").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.94 && r.bottom > 0) el.classList.add("in");
    });
    addEventListener("scroll", now, { passive: true });
    now();
  }

  /* ── réalisations filter ── */
  const filters = $(".filters");
  if (filters) {
    const cards = $$(".cards .card[data-cats]");
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("button", filters).forEach((x) => x.classList.toggle("on", x === b));
      const f = b.dataset.filter;
      cards.forEach((c) => c.classList.toggle("hide", f !== "all" && !c.dataset.cats.split(" ").includes(f)));
      cards.filter((c) => !c.classList.contains("hide")).forEach((c) => c.classList.add("in"));
    });
  }

  /* ── lightbox for every .gallery ── */
  const lb = $("#lightbox");
  if (lb) {
    const img = $("img", lb), cap = $(".cap", lb);
    let group = [], idx = 0;
    const show = (i) => {
      idx = (i + group.length) % group.length;
      const a = group[idx];
      img.src = a.getAttribute("href");
      img.alt = a.dataset.caption || "";
      cap.textContent = a.dataset.caption || "";
    };
    $$(".gallery").forEach((g) => {
      const links = $$("a", g);
      links.forEach((a, i) => a.addEventListener("click", (e) => {
        e.preventDefault();
        group = links;
        show(i);
        lb.hidden = false;
        document.body.style.overflow = "hidden";
      }));
    });
    const close = () => { lb.hidden = true; document.body.style.overflow = ""; img.removeAttribute("src"); };
    $(".x", lb).addEventListener("click", close);
    $(".prev", lb).addEventListener("click", () => show(idx - 1));
    $(".next", lb).addEventListener("click", () => show(idx + 1));
    lb.addEventListener("click", (e) => e.target === lb && close());
    addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  /* ── rendez-vous / contact form (contact.html) ───────────────────────────
     Three light steps, live summary, French validation, time slots that follow
     the showroom's opening hours. Sending: data-endpoint on the <form> (a form
     backend URL) — empty = demo mode: the confirmation screen plays without
     sending anything. */
  const form = $("#rdv-form");
  if (form) {
    const steps = $$("fieldset.step", form);
    const dots = $$(".rdv-steps li", form);
    const modes = $$(".rdv-modes .mode", form);
    const recap = $("#rdv-recap");
    const msg = form.elements.message;
    const dateIn = form.elements.date;
    const slots = $("#slots", form);
    const sendBtn = $(".send", form);
    const fr = { weekday: "long", day: "numeric", month: "long" };
    let step = 1, mode = "rdv";
    const DAY = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

    const pad = (n) => String(n).padStart(2, "0");
    const today = new Date();
    const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const maxDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 90);
    const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    if (dateIn) { dateIn.min = iso(tomorrow); dateIn.max = iso(maxDay); }

    const val = (n) => { const el = form.elements[n]; if (!el) return ""; if (el instanceof RadioNodeList) return el.value; return (el.value || "").trim(); };
    const parseDate = (s) => { const [y, m, d] = (s || "").split("-").map(Number); return y ? new Date(y, m - 1, d) : null; };
    const fmtDate = (s) => { const d = parseDate(s); return d ? d.toLocaleDateString("fr-FR", fr) : ""; };

    // time slots follow the opening hours: Monday 14h–18h, Tuesday–Saturday 10h–18h, closed Sunday
    const hoursFor = (d) => (d.getDay() === 0 ? [] : d.getDay() === 1 ? ["14:00", "15:00", "16:00", "17:00"] : ["10:00", "11:00", "14:00", "15:00", "16:00", "17:00"]);
    const renderSlots = () => {
      if (!slots) return;
      const d = parseDate(dateIn.value);
      const keep = val("heure");
      slots.innerHTML = "";
      if (!d) { slots.innerHTML = '<p class="hint">Choisissez d’abord une date.</p>'; return; }
      const hs = hoursFor(d);
      if (!hs.length) { slots.innerHTML = '<p class="hint bad">Le showroom est fermé le dimanche — choisissez un autre jour.</p>'; return; }
      slots.innerHTML = [["", "Pas de préférence"], ...hs.map((h) => [h, h.replace(":", "h")])].map(([v, l]) =>
        `<label class="chip"><input type="radio" name="heure" value="${v}"${v === keep || (!keep && v === "") ? " checked" : ""}><span>${l}</span></label>`).join("");
      slots.insertAdjacentHTML("beforeend", `<p class="hint">${DAY[d.getDay()][0].toUpperCase() + DAY[d.getDay()].slice(1)} : ouvert ${d.getDay() === 1 ? "14h – 18h" : "10h – 18h"}.</p>`);
    };
    if (dateIn) dateIn.addEventListener("change", () => { renderSlots(); updateRecap(); });

    const setErr = (el, text) => {
      const box = el.closest(".fl, .tiles, .chips, .when, .check") || el.parentElement;
      box.classList.toggle("bad", !!text);
      let e = box.querySelector(".err");
      if (!e && text) { e = document.createElement("p"); e.className = "err"; box.appendChild(e); }
      if (e) { e.textContent = text || ""; if (!text) e.remove(); }
    };
    const validate = (n) => {
      const fs = steps[n - 1];
      let ok = true, firstBad = null;
      const flag = (el, text) => { setErr(el, text); if (text && ok) { ok = false; firstBad = el; } else if (text) ok = false; };
      if (n === 1) flag(form.elements.projet[0], val("projet") ? "" : "Choisissez le type de projet.");
      if (n === 2) {
        const d = parseDate(dateIn.value);
        flag(dateIn, !dateIn.value ? "Indiquez une date souhaitée." : d.getDay() === 0 ? "Le showroom est fermé le dimanche." : dateIn.value < dateIn.min ? "Choisissez une date à partir de demain." : "");
      }
      if (n === 3) {
        for (const el of $$("input, textarea", fs)) {
          if (el.type === "hidden" || el.classList.contains("hp") || el.type === "checkbox") continue;
          const need = el.required || (el === msg && mode === "question");
          let text = "";
          if (need && !el.value.trim()) text = "Ce champ est nécessaire.";
          else if (el.type === "email" && el.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value)) text = "Vérifiez l’adresse e-mail.";
          else if (el.type === "tel" && el.value && el.value.replace(/\D/g, "").length < 9) text = "Vérifiez le numéro de téléphone.";
          flag(el, text);
        }
        const rg = form.elements.rgpd;
        flag(rg, rg.checked ? "" : "Merci d’accepter le traitement de votre demande.");
      }
      if (firstBad) (firstBad.closest(".fl, .tiles, .chips, .when, .check") || firstBad).scrollIntoView({ behavior: "smooth", block: "center" });
      return ok;
    };
    const visibleSteps = () => (mode === "rdv" ? [1, 2, 3] : [1, 3]);
    const go = (n) => {
      step = n;
      steps.forEach((fs) => fs.classList.toggle("on", +fs.dataset.step === n));
      const vis = visibleSteps(), pos = vis.indexOf(n);
      dots.forEach((li, i) => { const k = vis.indexOf(i + 1); li.classList.toggle("on", i + 1 === n); li.classList.toggle("done", k > -1 && k < pos); });
      const top = form.getBoundingClientRect().top + scrollY - 110;
      if (Math.abs(scrollY - top) > 60) scrollTo({ top, behavior: "smooth" });
      setTimeout(() => { const f = $("input:not([type=radio]):not([type=checkbox]):not(.hp), textarea, .tile input", steps[n - 1]); if (f && n !== 1) f.focus({ preventScroll: true }); }, 450);
    };
    $$(".next", form).forEach((b) => b.addEventListener("click", () => {
      if (!validate(step)) return;
      const vis = visibleSteps();
      go(vis[Math.min(vis.length - 1, vis.indexOf(step) + 1)]);
    }));
    $$(".prev", form).forEach((b) => b.addEventListener("click", () => { const vis = visibleSteps(); go(vis[Math.max(0, vis.indexOf(step) - 1)]); }));

    const setMode = (m) => {
      mode = m;
      form.dataset.mode = m;
      modes.forEach((b) => { b.classList.toggle("on", b.dataset.mode === m); b.setAttribute("aria-selected", b.dataset.mode === m ? "true" : "false"); });
      if (msg) { msg.required = m === "question"; const lab = msg.closest(".fl").querySelector("label"); if (lab) lab.textContent = m === "question" ? "Votre question" : "Quelques mots sur votre projet (facultatif)"; }
      if (sendBtn) sendBtn.querySelector(".t").textContent = m === "question" ? "Envoyer ma question" : "Confirmer ma demande";
      dots.forEach((li, i) => { li.hidden = m === "question" && i === 1; });   // no "rendez-vous" step for a question
      if (!visibleSteps().includes(step)) go(1);
      updateRecap();
    };
    modes.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));

    // live summary in the side card
    const updateRecap = () => {
      if (!recap) return;
      const rows = [];
      const projet = val("projet"), av = val("avancement"), lieu = val("lieu"), d = dateIn && dateIn.value, h = val("heure");
      rows.push(["Demande", mode === "rdv" ? "Rendez-vous" : "Question"]);
      if (projet) rows.push(["Projet", projet]);
      if (av) rows.push(["Avancement", av]);
      if (mode === "rdv") {
        rows.push(["Lieu", lieu || "Au showroom"]);
        if (d && parseDate(d).getDay() !== 0) rows.push(["Date", fmtDate(d) + (h ? " · " + h.replace(":", "h") : "")]);
      }
      const nom = [val("prenom"), val("nom")].filter(Boolean).join(" ");
      if (nom) rows.push(["Nom", nom]);
      if (val("ville")) rows.push(["Ville", val("ville")]);
      recap.innerHTML = rows.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join("");
      recap.classList.toggle("filled", rows.length > 1);
    };
    form.addEventListener("input", updateRecap);
    form.addEventListener("change", updateRecap);

    // tiles / chips: clear the error as soon as something is picked
    form.addEventListener("change", (e) => { const t = e.target; if (t.type === "radio" || t.type === "checkbox") setErr(t, ""); });
    $$("input, textarea", form).forEach((el) => el.addEventListener("input", () => setErr(el, "")));

    const ics = (d, hhmm, lieu) => {
      const [y, m, da] = d.split("-").map(Number), [hh, mi] = hhmm.split(":").map(Number);
      const s = `${y}${pad(m)}${pad(da)}T${pad(hh)}${pad(mi)}00`, e = `${y}${pad(m)}${pad(da)}T${pad(hh + 1)}${pad(mi)}00`;
      const where = lieu === "Au showroom" ? "esKale Design Intérieur, 4 allée de la Verte Vallée, 14000 Caen" : lieu;
      return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//esKale Design Interieur//Rendez-vous//FR", "BEGIN:VEVENT",
        `UID:${Date.now()}@eskale-design.fr`, `DTSTAMP:${s}`, `DTSTART;TZID=Europe/Paris:${s}`, `DTEND;TZID=Europe/Paris:${e}`,
        "SUMMARY:Rendez-vous esKale Design Intérieur", `LOCATION:${where}`,
        "DESCRIPTION:Sous réserve de confirmation par esKale — 02 31 34 08 80", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form.elements.site && form.elements.site.value) return;   // honeypot: a bot filled the hidden field
      if (!validate(1) || (mode === "rdv" && !validate(2)) || !validate(3)) return;
      sendBtn.disabled = true;
      sendBtn.classList.add("busy");
      const endpoint = (form.dataset.endpoint || "").trim();
      let ok = true;
      try {
        if (endpoint) {
          const fd = new FormData(form);
          fd.append("mode", mode);
          const res = await fetch(endpoint, { method: "POST", body: new URLSearchParams(fd), headers: { Accept: "application/json" } });   // urlencoded: lu tel quel par /api/rdv.js, PHP ($_POST), Formspree, Web3Forms…
          ok = res.ok;
        } else {
          await new Promise((r) => setTimeout(r, 900));   // demo: nothing is sent yet
        }
      } catch (err) { ok = false; }
      sendBtn.disabled = false;
      sendBtn.classList.remove("busy");
      if (!ok) {
        setErr(sendBtn, "L’envoi n’a pas abouti. Appelez-nous au 02 31 34 08 80 ou écrivez à contact@eskale-design.fr.");
        return;
      }
      const done = $(".rdv-done", form);
      const prenom = val("prenom"), d = dateIn && dateIn.value, h = val("heure"), lieu = val("lieu") || "Au showroom";
      const when = mode === "rdv" && d ? ` ${lieu === "Au showroom" ? "au showroom" : lieu === "Chez moi" ? "chez vous" : "par téléphone"}, le <b>${fmtDate(d)}${h ? " à " + h.replace(":", "h") : ""}</b>,` : "";
      $(".rdv-done h2", form).innerHTML = `Merci ${prenom},<br>c’est <em>noté.</em>`;
      $(".rdv-done .msg", form).innerHTML = mode === "rdv"
        ? `Votre demande de rendez-vous${when} est bien reçue. Karine ou Emerine vous rappelle sous 24 h ouvrées pour la confirmer.`
        : "Votre question est bien reçue. Nous vous répondons sous 24 h ouvrées.";
      const cal = $(".rdv-done .ics", form);
      if (cal) {
        if (mode === "rdv" && d && h) {
          cal.hidden = false;
          cal.href = URL.createObjectURL(new Blob([ics(d, h, lieu)], { type: "text/calendar;charset=utf-8" }));
          cal.download = "rendez-vous-eskale.ics";
        } else cal.hidden = true;
      }
      form.classList.add("sent");
      done.hidden = false;
      done.scrollIntoView({ behavior: "smooth", block: "center" });
      done.focus({ preventScroll: true });
    });

    // a #question anchor opens the question mode; #rdv (default) the appointment
    setMode(location.hash === "#question" ? "question" : "rdv");
    renderSlots();
    updateRecap();
    go(1);
  }
})();

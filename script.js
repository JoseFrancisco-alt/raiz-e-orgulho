/* =========================================================
   CONTATO — link do WhatsApp da bio do Instagram
   ========================================================= */
const WHATSAPP_LINK = "https://wa.me/message/KADCB7JG6JAIP1";

const $ = (s, el = document) => el.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

document.querySelectorAll(".js-wa").forEach((a) => { a.href = WHATSAPP_LINK; a.target = "_blank"; a.rel = "noopener"; });

/* raios do sol (desenhados uma vez) */
{
  const g = document.querySelector(".sun2 .rays, .sun .rays");
  let d = "";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, a1 = a - .07, a2 = a + .07;
    const p = (r, t) => `${(300 + Math.cos(t) * r).toFixed(1)},${(300 + Math.sin(t) * r).toFixed(1)}`;
    d += `<path d="M${p(165, a1)} L${p(i % 2 ? 250 : 290, a)} L${p(165, a2)}Z"/>`;
  }
  g.innerHTML = d;
}

/* scroll suave no computador */
if (window.Lenis && fine && !reduce) {
  const lenis = new Lenis({ duration: 1.15 });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    const t = document.querySelector(a.getAttribute("href"));
    if (!t) return;
    e.preventDefault(); lenis.scrollTo(t, { offset: -70 });
  });
}

/* nav e menu do celular, botão flutuante */
{
  const nav = $("#nav"), burger = $("#burger"), links = $("#links"), fl = $(".wa-float");
  const sync = () => { nav.classList.toggle("solid", scrollY > 40); fl.classList.toggle("show", scrollY > innerHeight * .8); };
  addEventListener("scroll", sync, { passive: true }); sync();
  burger.addEventListener("click", () => { const o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
  links.addEventListener("click", (e) => { if (e.target.tagName === "A") { links.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });
}

/* entrada dos blocos */
{
  const els = document.querySelectorAll(".sec-head > *, .card, .g, .mf, .pills, .manifesto .kicker, .esp-text > *, .esp-photo, .vs-text > *, .vs-map");
  els.forEach((el) => el.classList.add("rv"));
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((el) => io.observe(el));
}

/* cor por seção: laranja, marrom e creme sobem como cortina */
{
  const COLORS = { sun: "#c94a1a", earth: "#2a140b", cream: "#f6e8d3" };
  const base = $("#bgBase"), wipe = $("#bgWipe");
  let current = "sun", prevY = scrollY, down = true, timer = null;
  addEventListener("scroll", () => { if (scrollY !== prevY) down = scrollY > prevY; prevY = scrollY; }, { passive: true });
  const set = (t) => {
    if (!COLORS[t] || t === current) return;
    current = t;
    document.body.dataset.theme = t;
    clearTimeout(timer);
    wipe.className = "bg-wipe" + (down ? "" : " from-top");
    wipe.style.background = COLORS[t];
    void wipe.offsetWidth;
    wipe.classList.add("go");
    timer = setTimeout(() => { base.style.background = COLORS[t]; wipe.className = "bg-wipe"; }, reduce ? 0 : 860);
  };
  document.body.dataset.theme = "sun";
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) set(en.target.dataset.theme); }), { rootMargin: "-50% 0px -50% 0px" });
  document.querySelectorAll("[data-theme]").forEach((el) => io.observe(el));
}

/* topo: fotos espalhadas entram uma a uma e andam em velocidades diferentes ao rolar */
{
  const figs = [...document.querySelectorAll(".hp")];
  figs.forEach((f, i) => setTimeout(() => f.classList.add("in"), 250 + i * 110));
  if (!reduce) {
    const move = () => figs.forEach((f) => { f.style.translate = `0 ${(scrollY * +f.dataset.depth).toFixed(1)}px`; });
    addEventListener("scroll", () => requestAnimationFrame(move), { passive: true });
  }
}

/* foto que cresce: começa pequena no meio e abre até ocupar a tela */
{
  const sec = $("#grow"), card = $("#growCard"), img = card.querySelector("img"), title = sec.querySelector(".grow-title");
  const frame = () => {
    const r = sec.getBoundingClientRect(), span = r.height - innerHeight;
    const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
    const e = 1 - Math.pow(1 - p, 3);
    const mobile = innerWidth < 700;
    const sx = (mobile ? 22 : 36) * (1 - e), sy = (mobile ? 24 : 30) * (1 - e);
    card.style.clipPath = `inset(${sy}% ${sx}% ${sy}% ${sx}% round ${28 - e * 8}px)`;
    img.style.transform = `scale(${1.25 - e * .25})`;
    title.style.opacity = Math.max(0, 1 - e * 1.6);
    title.style.transform = `translateY(${-e * 60}px)`;
  };
  if (reduce) { card.style.clipPath = "none"; }
  else { addEventListener("scroll", () => requestAnimationFrame(frame), { passive: true }); addEventListener("resize", frame); frame(); }
}

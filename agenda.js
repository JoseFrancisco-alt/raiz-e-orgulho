/* =========================================================
   AGENDAMENTO (exemplo) — edite os serviços e horários aqui
   ========================================================= */
const WHATSAPP = "5582996051802"; // telefone do Google Maps: a mensagem já abre escrita
const SERVICOS = [
  { id: "afro",   nome: "Corte afro",       min: 60, foto: "img/raiz-13.jpg" },
  { id: "cachos", nome: "Cachos",           min: 60, foto: "img/raiz-29.jpg" },
  { id: "desenho",nome: "Corte + desenho",  min: 75, foto: "img/raiz-43.jpg" },
  { id: "cor",    nome: "Cor",              min: 150, foto: "img/raiz-16.jpg" },
  { id: "barba",  nome: "Corte & barba",    min: 60, foto: "img/raiz-08.jpg" },
  { id: "tranca", nome: "Trança",           min: 180, foto: "img/raiz-07.jpg" },
];
const ABRE = 8.5, FECHA = 19;   // 8h30 às 19h (exemplo)
const FECHADO = [0];            // domingo fechado (exemplo)
const DIAS = 14;                // quantos dias mostrar

const $ = (s) => document.querySelector(s);
const state = { svc: null, day: null, time: null };
const fmtDur = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}` : `${m} min`);
const fmtHora = (h) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;
const semana = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/* 1. serviços */
$("#svcList").innerHTML = SERVICOS.map((s) => `
  <label class="svc-item">
    <input type="radio" name="svc" value="${s.id}">
    <span class="svc-ph"><img src="${s.foto}" alt="" loading="lazy"></span>
    <span class="svc-txt"><b>${s.nome}</b><small>~ ${fmtDur(s.min)} · valor sob consulta</small></span>
  </label>`).join("");

/* 2. dias */
const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
const dias = [...Array(DIAS)].map((_, i) => { const d = new Date(hoje); d.setDate(d.getDate() + i); return d; });
$("#dayList").innerHTML = dias.map((d, i) => {
  const off = FECHADO.includes(d.getDay());
  return `<label class="day${off ? " off" : ""}">
    <input type="radio" name="day" value="${i}" ${off ? "disabled" : ""}>
    <span><small>${i === 0 ? "hoje" : i === 1 ? "amanhã" : semana[d.getDay()]}</small><b>${d.getDate()}</b><small>${meses[d.getMonth()]}</small></span>
  </label>`;
}).join("");

/* 3. horários: alguns aparecem ocupados (fixos por dia, só pra demonstrar) */
function ocupado(dayIdx, h) { return ((dayIdx * 7 + h * 13) % 5) === 0; }
function renderSlots() {
  const list = $("#slotList"), hint = $("#slotHint");
  if (state.day === null) { list.innerHTML = ""; hint.hidden = false; return; }
  hint.hidden = true;
  const dur = state.svc ? state.svc.min / 60 : 1;
  const agora = new Date(), isHoje = state.day === 0;
  const slots = [];
  for (let h = ABRE; h + dur <= FECHA; h += 0.5) {
    const passou = isHoje && (h <= agora.getHours() + agora.getMinutes() / 60 + 0.5);
    slots.push({ h, off: passou || ocupado(state.day, h) });
  }
  list.innerHTML = slots.length ? slots.map((s) => `
    <label class="slot${s.off ? " off" : ""}"><input type="radio" name="time" value="${s.h}" ${s.off ? "disabled" : ""}${state.time === s.h ? " checked" : ""}><span>${fmtHora(s.h)}</span></label>`).join("")
    : `<p class="hint">Sem horários nesse dia. Tenta outro.</p>`;
  if (state.time !== null && !slots.some((s) => s.h === state.time && !s.off)) state.time = null;
}

/* resumo */
function update() {
  const d = state.day !== null ? dias[state.day] : null;
  $("#sumSvc").textContent = state.svc ? state.svc.nome : "—";
  $("#sumDay").textContent = d ? `${semana[d.getDay()]}, ${d.getDate()} de ${meses[d.getMonth()]}` : "—";
  $("#sumTime").textContent = state.time !== null ? fmtHora(state.time) : "—";
  $("#sumDur").textContent = state.svc ? `~ ${fmtDur(state.svc.min)}` : "—";
  const falta = [!state.svc && "serviço", state.day === null && "dia", state.time === null && "horário",
    !$("#fName").value.trim() && "nome", $("#fPhone").value.replace(/\D/g, "").length < 10 && "WhatsApp"].filter(Boolean);
  $("#agSend").disabled = falta.length > 0;
  $("#sumNote").textContent = falta.length ? `Falta: ${falta.join(", ")}.` : "Tudo certo! É só confirmar.";
}

document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.name === "svc") { state.svc = SERVICOS.find((s) => s.id === t.value); renderSlots(); }
  if (t.name === "day") { state.day = +t.value; state.time = null; renderSlots(); }
  if (t.name === "time") state.time = +t.value;
  update();
});
["#fName", "#fPhone"].forEach((s) => $(s).addEventListener("input", update));
$("#fPhone").addEventListener("input", (e) => {
  const n = e.target.value.replace(/\D/g, "").slice(0, 11);
  e.target.value = n.length > 6 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}` : n.length > 2 ? `(${n.slice(0, 2)}) ${n.slice(2)}` : n;
});

/* confirmar: monta a mensagem e abre o WhatsApp */
$("#agForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if ($("#agSend").disabled) return;
  const d = dias[state.day];
  const obs = $("#fNote").value.trim();
  const msg = [
    "Oi, Raiz & Orgulho! Quero agendar um horário:",
    `• Serviço: ${state.svc.nome}`,
    `• Dia: ${semana[d.getDay()]}, ${d.getDate()}/${String(d.getMonth() + 1).padStart(2, "0")}`,
    `• Horário: ${fmtHora(state.time)}`,
    `• Nome: ${$("#fName").value.trim()}`,
    `• WhatsApp: ${$("#fPhone").value.trim()}`,
    obs && `• Obs.: ${obs}`,
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  $("#agForm").hidden = true;
  $(".ag-head").hidden = true;
  $("#agDone").hidden = false;
  scrollTo({ top: 0, behavior: "smooth" });
});

renderSlots(); update();

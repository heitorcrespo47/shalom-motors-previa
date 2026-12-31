/* Arranque: moto parada sobre o mapa. Segurar o botão acelera a corrente, abre as letras do nome e sobe até 32 km/h */
const palco = $("#palco-moto"), ficha = $("#palco-ficha"), nomao = $("#nomao"), vel = $("#vel b"), gasBtn = $("#gas-btn");
const corDe = {}; let atual = null, puxa = false;
const piso = montaPiso($("#piso"));
piso.cada = dt => {
  piso.v += ((puxa ? 1 : 0) - piso.v) * (1 - Math.exp(-dt / (puxa ? 620 : 380)));
  if (piso.v < .002) piso.v = 0;
  nomao.style.setProperty("--w", (100 + piso.v * 50).toFixed(1)); vel.textContent = Math.round(piso.v * 32.4 > 32 ? 32 : piso.v * 32.4);
  palco.style.setProperty("--v", piso.v.toFixed(3)); gasBtn.style.setProperty("--v", piso.v.toFixed(3));
};
const acelera = s => { puxa = s; $("#arr-gas").classList.toggle("ligado", s); };
gasBtn.addEventListener("pointerdown", e => { if (e.button) return; gasBtn.setPointerCapture(e.pointerId); acelera(true); });
["pointerup", "pointercancel", "lostpointercapture", "blur"].forEach(t => gasBtn.addEventListener(t, () => acelera(false)));
gasBtn.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); acelera(true); } });
gasBtn.addEventListener("keyup", () => acelera(false)); gasBtn.addEventListener("contextmenu", e => e.preventDefault());
if (calma.matches) $("#arr-gas").hidden = true;

const ajusta = () => atual && ajustaNome(nomao, modelo(atual).nome, innerWidth < 821 ? 210 : Math.min(innerHeight * .46, 400));
function ficha_(m) {
  const c = corDe[m.id] || 0;
  ficha.innerHTML = `<h2>${m.nome}</h2><p>${m.potencia} W${m.autonomia ? ` · ${kmTxt(m)}` : ""}</p>${bolinhas(m, c)}
  <p class="preco"><strong>${brl(m.preco)}</strong> no Pix</p><div class="acoes"><button class="btn btn-claro" data-comprar="${m.id}" data-cor="${c}">Comprar</button><a class="link" href="produto.html?m=${m.id}">Ver ficha</a></div>`;
}
function mostra(id, anima = true) {
  const m = modelo(id); if (atual === id) return;
  const velha = palco.lastElementChild; atual = id;
  palco.insertAdjacentHTML("beforeend", moto(m, corDe[id] || 0, 'fetchpriority="high"'));
  const nova = palco.lastElementChild;
  $$(".moto", palco).filter(e => e !== nova && e !== velha).forEach(e => e.remove());
  if (anima && !calma.matches && nova.animate) {
    const o = { duration: 900, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" };
    nova.animate([{ transform: "translateX(-60%)", opacity: 0 }, { opacity: 1, offset: .35 }, { transform: "none", opacity: 1 }], o);
    if (velha) velha.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(50%)", opacity: 0 }], { ...o, duration: 380, easing: "cubic-bezier(.5,0,.75,0)" }).finished.then(() => velha.remove(), () => {});
    piso.v = Math.max(piso.v, .8);
  } else velha?.remove();
  ajusta(); ficha_(m); $("#arr-gas").style.visibility = m.tipo === "Patinete" ? "hidden" : "";
  $$("#fila button").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === id));
}
$("#fila").innerHTML = MODELOS.map(m => `<button data-id="${m.id}" aria-pressed="false">${m.nome}</button>`).join("");
$("#fila").onclick = e => { const b = e.target.closest("button"); if (b) mostra(b.dataset.id); };
mostra("x13"); document.fonts?.load("800 100px Anybody").then(ajusta); let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { ajusta(); if (tela.dataset.ok) mapaTela(); if (vm.dataset.ok) visitaMapa(); }, 150); });

/* troca de cor, no arranque e nas tiras */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-corde]"); if (!b) return;
  const m = modelo(b.dataset.corde), i = +b.dataset.i, noPalco = !!b.closest(".arranque"), area = noPalco ? palco : b.closest(".tira");
  const img = $(".moto:last-child img", area) || $(".moto img", area); img.src = foto(m.cores[i].img); img.alt = `${m.nome} ${m.cores[i].nome.toLowerCase()}`;
  $$("button", b.parentElement).forEach(x => x.setAttribute("aria-pressed", x === b));
  if (noPalco) { corDe[m.id] = i; $("[data-comprar]", ficha).dataset.cor = i; } else $("[data-comprar]", area).dataset.cor = i;
});

/* Tiras: as sete lado a lado; a escolhida abre */
$("#tiras").innerHTML = MODELOS.map((m, i) => `<li class="tira${i ? "" : " aberta"}">${moto(m, 0, 'loading="lazy"')}
  <div class="tira-txt"><h3><a href="produto.html?m=${m.id}">${m.nome}</a></h3><p class="tira-frase">${m.frase}</p>
  <div class="tira-pe"><p class="preco"><strong>${brl(m.preco)}</strong> <span>no Pix</span></p><button class="btn btn-claro" data-comprar="${m.id}" aria-label="Comprar ${m.nome}">Comprar</button></div>${bolinhas(m)}</div></li>`).join("");
const abre = e => { const t = e.target.closest(".tira"); if (t && !t.classList.contains("aberta")) { $$(".tira").forEach(x => x.classList.toggle("aberta", x === t)); } };
["pointerover", "focusin"].forEach(t => $("#tiras").addEventListener(t, abre));

/* os mapas só são desenhados quando a pessoa chega perto */
const perto = (el, f) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { el.dataset.ok = 1; f(); o.disconnect(); } }, { rootMargin: "700px" }).observe(el);
perto(tela, mapaTela);
new IntersectionObserver(([e], o) => { if (e.isIntersecting && !espalhou) { if (!vista.L) mapaTela(); espalhou = true; corre(true); o.disconnect(); } }, { threshold: .25 }).observe(tela);

/* mapa de perto, em volta da loja */
const vm = $("#visita-mapa");
function visitaMapa() {
  const k = vm, L = k.clientWidth, A = k.clientHeight, d = Math.min(2, devicePixelRatio || 1); k.width = L * d; k.height = A * d;
  const c = k.getContext("2d"); c.scale(d, d); const x = L * (L > 820 ? .5 : .82), y = A * (L > 820 ? .42 : .12), e = .62;
  malha(c, L, A, x, y, e, "#8ea5ff", [.3, .45, .6, .4], [5, 9, 13, 9]);
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.fillStyle = "#ff5a2b"; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill();
}
perto(vm, visitaMapa);

/* economia */
const calc = () => {
  const km = +$("#km").value, g = +$("#gas").value, l = +$("#kml").value;
  const gas = km * 30 / l * g, luz = km * 30 * .03 * .95, dias = Math.max(1, Math.floor(50 / km));
  $("#o-km").value = `${km} km`; $("#o-gas").value = brl(g, 2); $("#o-kml").value = `${l} km/l`;
  $("#ano").textContent = brl(Math.round((gas - luz) * 12)); $("#v-gas").textContent = brl(gas); $("#v-luz").textContent = brl(luz);
  $("#b-luz").style.setProperty("--p", luz / gas);
  $("#recarga").textContent = dias === 1 ? "Com 50 km de autonomia, é uma recarga por dia." : `Com 50 km de autonomia, dá para carregar a cada ${dias} dias.`;
  $$(".economia input").forEach(i => i.style.setProperty("--v", (i.value - i.min) / (i.max - i.min)));
};
$$(".economia input").forEach(i => i.oninput = calc); calc();

/* vídeo só toca quando aparece */
const v = $(".showroom video"), pb = $("#pausa"); let quer = !calma.matches;
const rot = () => pb.textContent = quer ? "Pausar vídeo" : "Tocar vídeo"; rot();
new IntersectionObserver(([e]) => e.isIntersecting && quer ? v.play().catch(() => {}) : v.pause(), { threshold: .3 }).observe(v);
pb.onclick = () => { quer = !quer; quer ? v.play() : v.pause(); rot(); };

/* test ride */
$("#mapa").href = LOJA.mapa;
$("#ride-modelo").innerHTML = MODELOS.map(m => `<option>${m.nome}</option>`).join("");
const fr = $("#ride"), hoje = new Date(); fr.dia.min = new Date(hoje - hoje.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
fr.onsubmit = e => {
  e.preventDefault(); const er = $(".erro", fr), d = fr.dia.value && new Date(fr.dia.value + "T12:00");
  const msg = !fr.nome.value.trim() ? "Escreva seu nome." : !d ? "Escolha um dia." : fr.dia.value < fr.dia.min ? "Escolha uma data a partir de hoje." : d.getDay() === 0 ? "A loja fecha aos domingos. Escolha outro dia." : "";
  er.textContent = msg; er.hidden = !msg; if (msg) { (!fr.nome.value.trim() ? fr.nome : fr.dia).focus(); return; }
  window.open(zap(`Olá! Sou ${fr.nome.value.trim()} e quero fazer um test ride da ${fr.modelo.value} no dia ${d.toLocaleDateString("pt-BR")}.`), "_blank", "noopener");
};

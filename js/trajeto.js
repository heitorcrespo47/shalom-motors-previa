/* Mapa de autonomia: a pessoa escolhe de onde sai e para onde vai, o caminho é calculado pelas ruas
   e a carga vai e volta por ele até acabar. Tudo roda no navegador: nenhum endereço sai daqui. */

/* ---------- busca de endereços ---------- */
const ABREV = { r: "rua", av: "avenida", pc: "praca", pca: "praca", dr: "doutor", dra: "doutora", prof: "professor", profa: "professora", cel: "coronel", mal: "marechal", gen: "general", sta: "santa", sto: "santo", jd: "jardim", res: "residencial", cond: "condominio", vl: "vila", pq: "parque", rod: "rodovia",
  um: "1", primeiro: "1", dois: "2", tres: "3", seis: "6", sete: "7", nove: "9", dez: "10", doze: "12", treze: "13", quinze: "15" };
const TIPOS = new Set(["rua", "avenida", "praca", "estrada", "rodovia", "travessa", "alameda", "via"]), LIGA = new Set(["de", "da", "do", "das", "dos", "e"]);
const palavras = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[ºª°]/g, "").split(/[^a-z0-9]+/).filter(Boolean).map(p => ABREV[p] || p).filter(p => !LIGA.has(p));
const LOJA_PONTO = { nome: "Shalom Motors", tipo: "loja", x: 0, y: 0 };
const INDICE = [LOJA_PONTO, ...SUGERIDOS.map(([nome, x, y]) => ({ nome, tipo: "lugar", x, y })), ...LUGARES.filter(l => !SUGERIDOS.some(s => s[0] === l[0])).map(([nome, x, y, b]) => ({ nome, tipo: b ? "bairro" : "lugar", x, y })), ...VIAS.map((nome, via) => ({ nome, tipo: "rua", via })).filter(v => v.nome !== "Rua Porangaba 768")];
INDICE.forEach(i => { i.p = palavras(i.nome); i.t = i.p.join(" "); });
const quase = (a, b) => { /* no máximo uma letra trocada, sobrando ou faltando */
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
};
function filtra(texto, soRua) {
  const q = palavras(texto); if (!q.length || (soRua && q.every(p => TIPOS.has(p)))) return [];
  const junto = q.join(" "), casa = f => INDICE.filter(i => (!soRua || i.via != null) && q.every(p => i.p.some(w => f(w, p))));
  let r = casa((w, p) => w.startsWith(p)); if (!r.length) r = casa((w, p) => w.startsWith(p) || (p.length > 4 && quase(w, p)));
  const nota = i => i.t === junto ? 0 : i.t.startsWith(junto) ? 1 : i.p.filter(p => !TIPOS.has(p)).join(" ").startsWith(junto) ? 2 : 3;
  return r.map(i => [nota(i), i]).sort((a, b) => a[0] - b[0] || a[1].t.length - b[1].t.length).map(a => a[1]);
}
function busca(texto) {
  const t = texto.trim().replace(/[\s,\-/]+(araçatuba|aracatuba)?[\s,\-/]+sp\.?$/i, "").replace(/\s*[,-]\s*(araçatuba|aracatuba)$/i, "");
  const m = t.match(/^(.*?[^\d\s,].*?)(\s*,\s*|\s+)(?:n[º°o.]*\s*)?(\d{1,5})(?:\s*[-,].*)?$/i), inteiro = filtra(t);
  const comNumero = m ? filtra(m[1], true).map(i => ({ ...i, numero: +m[3], nome: `${i.nome}, ${+m[3]}` })) : [];
  return (m && m[2].includes(",") ? [...comNumero, ...inteiro] : [...inteiro, ...comNumero]).slice(0, 6);
}

/* ---------- ruas como rede ---------- */
const NOS = new Map(), LIGACOES = [], VALE = i => RUAS[i][0] < 3 && RUAS[i][1] >= 0;
const noDe = (x, y) => { const k = x + "," + y; let n = NOS.get(k); if (n == null) { n = LIGACOES.length; NOS.set(k, n); LIGACOES.push([]); } return n; };
const PONTAS = RUAS.map((r, i) => { if (!VALE(i)) return null; const a = noDe(r[4], r[5]), b = noDe(r[r.length - 2], r[r.length - 1]); LIGACOES[a].push([b, r[3], i]); LIGACOES[b].push([a, r[3], i]); return [a, b]; });
const geo = i => { const r = RUAS[i], p = [], ac = [0]; for (let k = 4; k < r.length; k += 2) { p.push([r[k], r[k + 1]]); const n = p.length; if (n > 1) ac.push(ac[n - 2] + Math.hypot(p[n - 1][0] - p[n - 2][0], p[n - 1][1] - p[n - 2][1])); } return { p, ac, tot: ac[ac.length - 1] || 1 }; };
/* ponto mais próximo sobre uma rua (ou só sobre a rua pedida) */
function encosta(x, y, via) {
  let m = { d: Infinity };
  RUAS.forEach((r, i) => {
    if (!PONTAS[i] || (via != null && VIA_DE[i] !== via)) return; let ac = 0;
    for (let k = 4; k + 3 < r.length; k += 2) {
      const dx = r[k + 2] - r[k], dy = r[k + 3] - r[k + 1], c = Math.hypot(dx, dy), t = c ? Math.max(0, Math.min(1, ((x - r[k]) * dx + (y - r[k + 1]) * dy) / (c * c))) : 0;
      const X = r[k] + dx * t, Y = r[k + 1] + dy * t, d = Math.hypot(X - x, Y - y); if (d < m.d) m = { d, i, x: X, y: Y, ac: ac + c * t }; ac += c;
    }
  });
  m.f = Math.min(1, m.ac / geo(m.i).tot); return m;
}
/* número da casa: só onde a numeração da rua é conhecida; nas outras, o meio da rua */
function localiza(i) {
  if (i.via == null) return { ...encosta(i.x, i.y), nome: i.nome };
  const n = NUMEROS[i.via]; let aviso = "";
  if (i.numero != null && n) { const t = n[4] * i.numero + n[5], x = n[0] + n[2] * t, y = n[1] + n[3] * t, p = encosta(x, y, i.via); if (p.d < 160) return { ...p, nome: i.nome }; aviso = "Esse número não apareceu no mapa. Usei o ponto mais próximo da rua."; return { ...p, nome: i.nome, aviso }; }
  if (i.numero != null) aviso = "O mapa não tem a numeração dessa rua. Usei o meio dela.";
  let sx = 0, sy = 0, q = 0; RUAS.forEach((r, k) => { if (VIA_DE[k] === i.via) { const l = r[3] || 1; sx += (r[4] + r[r.length - 2]) / 2 * l; sy += (r[5] + r[r.length - 1]) / 2 * l; q += l; } });
  return { ...encosta(sx / q, sy / q, i.via), nome: i.nome, aviso };
}
function pedaco(i, f0, f1) { /* trecho da rua entre duas frações, no sentido pedido */
  const { p, ac, tot } = geo(i), em = f => { const d = f * tot; let k = 1; while (k < p.length - 1 && ac[k] < d) k++; const t = (d - ac[k - 1]) / (ac[k] - ac[k - 1] || 1); return [p[k - 1][0] + (p[k][0] - p[k - 1][0]) * t, p[k - 1][1] + (p[k][1] - p[k - 1][1]) * t]; };
  const a = Math.min(f0, f1), b = Math.max(f0, f1), r = [em(a), ...p.filter((_, k) => ac[k] > a * tot && ac[k] < b * tot), em(b)]; return f0 > f1 ? r.reverse() : r;
}
function caminho(A, B) {
  const ca = RUAS[A.i][3], cb = RUAS[B.i][3], [a0, a1] = PONTAS[A.i], [b0, b1] = PONTAS[B.i], D = new Float64Array(LIGACOES.length).fill(Infinity), de = [], pilha = [];
  const poe = (d, n) => { let k = pilha.push([d, n]) - 1; while (k) { const o = (k - 1) >> 1; if (pilha[o][0] <= pilha[k][0]) break; [pilha[o], pilha[k]] = [pilha[k], pilha[o]]; k = o; } };
  const tira = () => { const t = pilha[0], u = pilha.pop(); if (pilha.length) { pilha[0] = u; for (let k = 0; ;) { let m = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < pilha.length && pilha[c][0] < pilha[m][0]) m = c; if (m === k) break; [pilha[m], pilha[k]] = [pilha[k], pilha[m]]; k = m; } } return t; };
  D[a0] = A.f * ca; poe(D[a0], a0); if ((1 - A.f) * ca < D[a1]) { D[a1] = (1 - A.f) * ca; poe(D[a1], a1); }
  while (pilha.length) { const [d, n] = tira(); if (d > D[n]) continue; for (const [v, l, i] of LIGACOES[n]) if (d + l < D[v]) { D[v] = d + l; de[v] = [n, i]; poe(d + l, v); } }
  const f0 = D[b0] + B.f * cb, f1 = D[b1] + (1 - B.f) * cb, direto = A.i === B.i ? Math.abs(A.f - B.f) * ca : Infinity;
  if (direto <= Math.min(f0, f1)) return { m: direto, p: pedaco(A.i, A.f, B.f) };
  let n = f0 <= f1 ? b0 : b1; const partes = [pedaco(B.i, n === b0 ? 0 : 1, B.f)];
  while (de[n]) { const [u, i] = de[n]; partes.push(PONTAS[i][0] === u ? pedaco(i, 0, 1) : pedaco(i, 1, 0)); n = u; }
  partes.push(pedaco(A.i, A.f, n === a0 && !(a0 === a1 && A.f > .5) ? 0 : 1));
  return { m: Math.min(f0, f1), p: partes.reverse().flat() };
}

/* ---------- mapa ---------- */
const tela = $("#mapa-tela"), [mBase, mCor, mRota] = $$("canvas", tela), form = $("#trajeto"), selMoto = $("#mapa-modelo");
const pontos = { de: localiza(LOJA_PONTO), ate: localiza(INDICE[2]) }; let via = caminho(pontos.de, pontos.ate), alvo = "ate", vista = {}, espalhou = false, anim = 0;
selMoto.innerHTML = MODELOS.filter(m => m.autonomia).map(m => `<option value="${m.id}">${m.nome}, ${m.autonomia} km por carga</option>`).join("");
const ATALHOS = INDICE.slice(0, SUGERIDOS.length + 1);
$("#destinos").innerHTML = ATALHOS.map((s, i) => `<button type="button" data-s="${i}">${s.nome}</button>`).join("");
$("#pinos").innerHTML = ATALHOS.map((s, i) => `<span class="pino" data-s="${i}"><b>${s.nome}</b></span>`).join("") + `<span class="pino de"><b></b></span><span class="pino ate"><b></b></span>`;

function enquadra() { /* vista padrão da cidade; se o trajeto não couber ou ficar miúdo, a câmera vai até ele */
  const L = tela.clientWidth, A = tela.clientHeight, d = Math.min(2, devicePixelRatio || 1), largo = L > 820;
  const e = largo ? Math.min(A / 5300, L / 9200) : Math.min(A / 5300, L / 5300);
  let v = { L, A, d, e, x: largo ? L * .67 : L * .44, y: A * .5 + 1330 * e };
  const xs = via.p.map(p => p[0]), ys = via.p.map(p => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const esq = largo ? $(".mapa-txt").getBoundingClientRect().right - tela.getBoundingClientRect().left + 60 : 34, dir = L - (largo ? 90 : 34), cima = largo ? 80 : 44, baixo = A - (largo ? 80 : 34);
  const cabe = v.x + x0 * e >= esq && v.x + x1 * e <= dir && v.y + y0 * e >= cima && v.y + y1 * e <= A - 32, tam = Math.max(x1 - x0, y1 - y0) * e;
  if (!cabe || tam < (largo ? 170 : 130)) {
    const n = Math.min((dir - esq) / Math.max(60, x1 - x0), (baixo - cima) / Math.max(60, y1 - y0), largo ? .5 : .26) * (largo ? .86 : .92);
    v = { L, A, d, e: n, x: (esq + dir) / 2 - (x0 + x1) / 2 * n, y: (cima + baixo) / 2 - (y0 + y1) / 2 * n };
  }
  v.g = Math.max(.8, Math.min(2, Math.sqrt(v.e / e))); vista = v;
}
function mapaTela() {
  enquadra(); const { L, A, d, e, x, y, g } = vista;
  [mBase, mCor, mRota].forEach(c => { c.width = L * d; c.height = A * d; });
  const c = mBase.getContext("2d"); c.scale(d, d); malha(c, L, A, x, y, e, "#5a6cc4", [.32, .5, .75, .45], [.7 * g, g, 1.6 * g, 1.1 * g]);
  poePinos(); if (espalhou) corre(false);
}
function poePinos() {
  const { L, A, e, x, y } = vista, em = p => [x + p.x * e, y + p.y * e], poe = (el, [a, b]) => { el.style.transform = `translate(${a}px,${b}px)`; return el; };
  const de = em(pontos.de), ate = em(pontos.ate), borda = L > 820 ? $(".mapa-txt").getBoundingClientRect().right - tela.getBoundingClientRect().left : 0;
  $$(".pino[data-s]").forEach(el => { const s = ATALHOS[el.dataset.s], p = em(s); poe(el, p).hidden = [de, ate].some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 16) || (borda && p[0] < borda + 14); el.classList.toggle("esq", p[0] > L - 210); });
  [["de", de, ate], ["ate", ate, de]].forEach(([k, p, o]) => {
    const el = poe($(`.pino.${k}`), p), b = $("b", el); b.textContent = pontos[k].nome; const w = b.offsetWidth + 22;
    let esq = p[0] <= o[0]; if (esq && p[0] - w < borda + 6) esq = false; if (!esq && p[0] + w > L - 6) esq = p[0] - w > borda;
    el.classList.toggle("esq", esq); el.dataset.lado = esq ? "e" : "d";
    /* sem espaço do lado de fora: a etiqueta sobe ou desce para não cobrir o trajeto */
    const solto = p[0] + w > L - 6 && !esq, contra = esq ? o[0] < p[0] : o[0] > p[0], baixo = p[1] > A - 48 ? false : p[1] > o[1] || p[1] < 46;
    b.style.translate = solto || contra ? `${solto ? L - 6 - p[0] - w : 0}px ${baixo ? 30 : -30}px` : "";
  });
}
function corre(anima) { /* a corrente sai da loja e acende as ruas */
  cancelAnimationFrame(anim); const c = mCor.getContext("2d"), { d, x, y, e, g } = vista, ALC = 9000, topo = faixas.length * FAIXA; let feito = 0, ini;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, vista.L, vista.A); c.lineCap = "round";
  const ate = r => { const k1 = Math.min(faixas.length, r / FAIXA | 0); if (k1 <= feito) return; for (let n = 0; n < 2; n++) { c.beginPath(); c.strokeStyle = "#5f7dff"; c.globalAlpha = n ? 1 : .8; c.lineWidth = (n ? 1.7 : .9) * g; for (let k = feito; k < k1; k++) (faixas[k] || []).forEach(s => (s[0] > 0) == n && dentro(s, x, y, e, vista.L, vista.A) && traca(c, s, x, y, e)); c.stroke(); } feito = k1; c.globalAlpha = 1; };
  if (!anima || calma.matches) { ate(topo); viaja(); return; }
  const q = t => { ini ??= t; const p = Math.min(1, (t - ini) / 2200); ate(ALC * p * p); if (p < 1) anim = requestAnimationFrame(q); else { ate(topo); viaja(); } }; anim = requestAnimationFrame(q);
}

/* ---------- vai e volta ---------- */
const barra = $("#carga-barra"), etapa = $("#carga-txt"); let visivel = false, passo = null;
const conta = () => { const km = Math.max(.05, via.m / 1000), a = modelo(selMoto.value).autonomia; return { km, a, n: Math.floor(a / (2 * km)) }; };
const suave = p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
function viaja() {
  cancelAnimationFrame(anim); const c = mRota.getContext("2d"), { d, x, y, e, L, A } = vista, pts = via.p.map(p => [x + p[0] * e, y + p[1] * e]), ac = [0];
  for (let i = 1; i < pts.length; i++) ac.push(ac[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = ac[ac.length - 1] || 1, { km, a, n } = conta(), TRECHO = Math.max(900, Math.min(2300, 700 + tot * 2.6)), PARA = 240, CICLO = TRECHO + PARA, pernas = Math.max(1, n * 2), RABO = Math.min(tot * .5, 150);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), cx = Math.min(...xs) - 24, cy = Math.min(...ys) - 24, cw = Math.max(...xs) - cx + 24, ch = Math.max(...ys) - cy + 24;
  const em = s => { s = Math.max(0, Math.min(tot, s)); let l = 1, h = ac.length - 1; while (l < h) { const m = (l + h) >> 1; ac[m] < s ? l = m + 1 : h = m; } const t = (s - ac[l - 1]) / (ac[l] - ac[l - 1] || 1); return [pts[l - 1][0] + (pts[l][0] - pts[l - 1][0]) * t, pts[l - 1][1] + (pts[l][1] - pts[l - 1][1]) * t]; };
  const linha = (s0, s1) => { c.beginPath(); c.moveTo(...em(s0)); const [p, q] = s0 < s1 ? [s0, s1] : [s1, s0], meio = pts.filter((_, i) => ac[i] > p && ac[i] < q); (s0 < s1 ? meio : meio.reverse()).forEach(m => c.lineTo(...m)); c.lineTo(...em(s1)); };
  const trilho = (f, forte) => { linha(0, tot * f); c.globalAlpha = 1; c.strokeStyle = "#080b1d"; c.lineWidth = 9; c.stroke(); c.strokeStyle = forte ? "#ff5a2b" : "#a8432e"; c.lineWidth = 4.5; c.stroke(); };
  const mostra = (usado, txt) => { barra.style.transform = `scaleX(${Math.max(0, 1 - usado / a)})`; if (etapa.textContent !== txt) etapa.textContent = txt; };
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, L, A); c.lineCap = c.lineJoin = "round";
  if (calma.matches) { passo = null; trilho(1, true); mostra(n * 2 * km, `${n * 2} trechos com uma carga`); return; }
  let relogio = 0, antes = 0;
  const meu = passo = t => {
    if (meu !== passo) return; if (!visivel) { antes = 0; return; } relogio += antes ? Math.min(120, t - antes) : 0; antes = t;
    c.clearRect(cx, cy, cw, ch); let r = relogio;
    if (r < 900) { trilho(1 - (1 - r / 900) ** 4, true); mostra(0, "Carga completa"); }
    else {
      r -= 900; const volta = pernas * CICLO, recarga = 1500; r %= volta + recarga; trilho(1, false);
      if (r < volta) {
        const k = r / CICLO | 0, p = suave(Math.min(1, (r - k * CICLO) / TRECHO)), ida = k % 2 === 0, s = tot * (ida ? p : 1 - p), rabo = RABO * Math.sin(Math.PI * p) + 1, F = 14;
        for (let i = 0; i < F; i++) { const f0 = rabo * (1 - i / F), f1 = rabo * (1 - (i + 1.3) / F), w = ida ? -1 : 1; linha(s + w * f0, s + w * Math.max(0, f1)); c.globalAlpha = (i + 1) / F; c.strokeStyle = i > 9 ? "#ffb199" : "#ff5a2b"; c.lineWidth = 4.5 + 3 * i / F; c.stroke(); }
        const q = em(s); c.globalAlpha = 1; c.beginPath(); c.arc(...q, 9, 0, 7); c.fillStyle = "#ff5a2b"; c.fill(); c.beginPath(); c.arc(...q, 4.5, 0, 7); c.fillStyle = "#fff"; c.fill();
        mostra((k + p) * km, n ? `${ida ? "Ida" : "Volta"} ${(k >> 1) + 1} de ${n}` : "Só a ida");
      } else { const p = (r - volta) / recarga; mostra(pernas * km * (1 - suave(p)), "Recarregando"); }
    }
    anim = requestAnimationFrame(passo);
  };
  if (visivel) anim = requestAnimationFrame(passo); else passo(0);
}
new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v === visivel) return; visivel = v; if (v && passo && espalhou) { cancelAnimationFrame(anim); anim = requestAnimationFrame(passo); } }).observe(tela);

/* ---------- formulário ---------- */
function escreve() {
  const { km, n } = conta(); $("#vezes").textContent = n;
  $("#vezes-txt").textContent = `${n === 1 ? "ida e volta" : n ? "idas e voltas" : "ida e volta completa"} com uma carga. São ${km < 1 ? `${Math.round(km * 100) * 10} metros` : `${km.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`} em cada trecho.`;
  $("#sug-titulo").textContent = alvo === "de" ? "Sugestões de partida" : "Sugestões de destino";
  $$("#destinos button").forEach(b => b.setAttribute("aria-pressed", ATALHOS[b.dataset.s].nome === pontos[alvo].nome));
  const outro = pontos[alvo === "de" ? "ate" : "de"].nome; $$("#destinos button").forEach(b => b.hidden = ATALHOS[b.dataset.s].nome === outro);
  $$(".campo", form).forEach(c => c.classList.toggle("alvo", c.dataset.k === alvo));
}
function recado(k, txt, erro) { const r = $(`#aviso-${k}`); r.textContent = txt || ""; r.hidden = !txt; r.classList.toggle("ruim", !!erro); campos[k].setAttribute("aria-invalid", !!erro); }
function refaz() {
  via = caminho(pontos.de, pontos.ate); ["de", "ate"].forEach(k => { campos[k].value = pontos[k].nome; recado(k, pontos[k].aviso); }); escreve();
  if (!tela.clientWidth) return; const v = { ...vista }; espalhou = true; mapaTela();
  if (v.e && v.L === vista.L && (v.e !== vista.e || v.x !== vista.x) && !calma.matches) { /* a câmera desliza da vista antiga para a nova */
    const s = v.e / vista.e, o = { duration: 750, easing: "cubic-bezier(.16,1,.3,1)" }, de = { transform: `translate(${v.x - s * vista.x}px,${v.y - s * vista.y}px) scale(${s})` };
    [mBase, mCor, mRota].forEach(c => c.animate([de, { transform: "none" }], o)); $("#pinos").animate([{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1 }], o);
  }
}
function escolhe(k, item) {
  const outro = k === "de" ? "ate" : "de"; if (item.nome === pontos[k].nome) { campos[k].value = item.nome; recado(k, pontos[k].aviso); return true; }
  if (item.nome === pontos[outro].nome) { [pontos.de, pontos.ate] = [pontos.ate, pontos.de]; refaz(); return true; }
  const p = localiza(item); if (Math.hypot(p.x - pontos[outro].x, p.y - pontos[outro].y) < 40) { recado(k, "Partida e destino ficaram no mesmo lugar. Escolha outro endereço.", true); return false; }
  pontos[k] = p; refaz(); return true;
}
const campos = { de: $("#campo-de"), ate: $("#campo-ate") };
Object.entries(campos).forEach(([k, inp]) => {
  const lista = $(`#lista-${k}`); let itens = [], ativo = -1, mexeu = false;
  const fecha = () => { lista.hidden = true; ativo = -1; inp.setAttribute("aria-expanded", false); inp.removeAttribute("aria-activedescendant"); };
  const marca = n => { ativo = n; [...lista.children].forEach((l, i) => l.setAttribute("aria-selected", i === n)); n < 0 ? inp.removeAttribute("aria-activedescendant") : inp.setAttribute("aria-activedescendant", `${lista.id}-${n}`); };
  const pega = i => { mexeu = false; fecha(); escolhe(k, i); };
  const confirma = () => { if (!mexeu) return; if (!inp.value.trim()) { mexeu = false; inp.value = pontos[k].nome; recado(k, pontos[k].aviso); fecha(); return; } const i = itens[Math.max(0, ativo)]; if (i) pega(i); else { fecha(); recado(k, "Não achei esse endereço em Araçatuba. Tente só o nome da rua ou do bairro.", true); } };
  inp.value = pontos[k].nome;
  inp.addEventListener("focus", () => { alvo = k; escreve(); inp.select(); });
  inp.addEventListener("input", () => {
    mexeu = true; recado(k); itens = inp.value.trim().length > 1 ? busca(inp.value) : [];
    lista.replaceChildren(...itens.map((i, n) => { const l = document.createElement("li"), t = document.createElement("span"), s = document.createElement("small"); l.id = `${lista.id}-${n}`; l.role = "option"; t.textContent = i.nome; s.textContent = i.tipo; l.append(t, s); l.onpointerdown = e => { e.preventDefault(); }; l.onclick = () => { pega(i); inp.blur(); }; return l; }));
    lista.hidden = !itens.length; inp.setAttribute("aria-expanded", !!itens.length); marca(itens.length ? 0 : -1);
  });
  inp.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (lista.hidden) return; e.preventDefault(); marca((ativo + (e.key === "ArrowDown" ? 1 : -1) + itens.length) % itens.length); }
    else if (e.key === "Enter") { e.preventDefault(); confirma(); }
    else if (e.key === "Escape") { mexeu = false; fecha(); inp.value = pontos[k].nome; recado(k, pontos[k].aviso); }
  });
  inp.addEventListener("blur", () => { confirma(); fecha(); });
});
form.addEventListener("submit", e => e.preventDefault());
$("#inverte").onclick = () => { [pontos.de, pontos.ate] = [pontos.ate, pontos.de]; refaz(); };
$("#destinos").onclick = e => { const b = e.target.closest("button"); if (b) escolhe(alvo, ATALHOS[b.dataset.s]); };
$("#pinos").onclick = e => { const p = e.target.closest("[data-s]"); if (p) escolhe(alvo, ATALHOS[p.dataset.s]); };
selMoto.onchange = () => { escreve(); if (espalhou) viaja(); };
escreve();

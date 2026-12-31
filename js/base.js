/* Cabeçalho, rodapé e sacola: iguais em todas as páginas */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const brl = (v, c = 0) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: c, maximumFractionDigits: c });
const modelo = id => MODELOS.find(m => m.id === id);
const noCartao = p => p * LOJA.acrescimoCartao;
const parcela = p => noCartao(p) / LOJA.parcelas;
const foto = img => `assets/motos/${img}.webp`;
const zap = t => `https://wa.me/${LOJA.zap}?text=${encodeURIComponent(t)}`;
const kmTxt = m => m.autonomiaTxt || (m.autonomia ? `até ${m.autonomia} km` : null);
const IC = {
  sacola: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>', menu: '<path d="M4 8h16M4 16h16"/>',
  seta: '<path d="M5 12h14m-6-6 6 6-6 6"/>', mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
  ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  zap: '<path d="M4 20l1.3-4A8 8 0 1 1 8.300 18.900L4 20Z"/><path d="M9 9c0 3.500 2.500 6 6 6l.800-1.600-2-1-.900.800a5 5 0 0 1-2.100-2.100l.800-.900-1-2L9 9Z"/>',
  escudo: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
  chave: '<path d="M14.500 6.500a4 4 0 0 0-5 5L4 17l3 3 5.500-5.500a4 4 0 0 0 5-5L15 12l-3-3 2.500-2.500Z"/>',
  caminhao: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7.500" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>',
  cartao: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>',
  pix: '<path d="M12 3.500 20.500 12 12 20.500 3.500 12 12 3.500Z"/><path d="m8 12 4-4 4 4-4 4-4-4Z"/>',
  banco: '<path d="M4 10 12 5l8 5H4ZM6 10v7m4-7v7m4-7v7m4-7v7M4 19h16"/>',
  loja: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6H3Z"/><path d="M10 20v-5h4v5"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* sacola (com reserva em memória se o navegador bloquear o armazenamento) */
let memoria = [];
const Sacola = {
  ler() { try { return JSON.parse(localStorage.getItem("shalom-sacola")) || []; } catch { return memoria; } },
  gravar(v) { memoria = v; try { localStorage.setItem("shalom-sacola", JSON.stringify(v)); } catch {} pintaSacola(); document.dispatchEvent(new Event("sacola")); },
  itens() { return this.ler().map(i => ({ ...i, m: modelo(i.id) })).filter(i => i.m && i.m.cores[i.cor]); },
  por(id, cor = 0, q = 1) { const v = this.ler(), k = v.find(i => i.id === id && i.cor === cor); k ? k.q = Math.min(9, k.q + q) : v.push({ id, cor, q }); this.gravar(v); abreSacola(); },
  qtd(id, cor, q) { this.gravar(this.ler().map(i => i.id === id && i.cor === cor ? { ...i, q } : i).filter(i => i.q > 0)); },
  limpar() { this.gravar([]); },
  total() { return this.itens().reduce((s, i) => s + i.m.preco * i.q, 0); },
  conta() { return this.itens().reduce((s, i) => s + i.q, 0); }
};
const linhaItem = i => `<li class="item"><img src="${foto(i.m.cores[i.cor].img)}" alt="" width="84" height="84">
  <div><strong>${i.m.nome}</strong><span>${i.m.cores[i.cor].nome}</span>
  <div class="qtd"><button data-q="${i.q - 1}" data-id="${i.id}" data-cor="${i.cor}" aria-label="${i.q === 1 ? "Remover" : "Diminuir"} ${i.m.nome}">${ic("menos")}</button><b>${i.q}</b><button data-q="${Math.min(9, i.q + 1)}" data-id="${i.id}" data-cor="${i.cor}" aria-label="Aumentar ${i.m.nome}">${ic("mais")}</button></div></div>
  <span class="item-preco">${brl(i.m.preco * i.q)}</span></li>`;

const pag = document.body.dataset.pagina;
document.body.insertAdjacentHTML("afterbegin", `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo"><div class="miolo topo-in">
  <a class="marca" href="index.html" aria-label="Shalom Motors, início"><img src="assets/logo-shalom-escuro.webp" alt="Shalom Motors" width="718" height="476"></a>
  <nav id="nav" aria-label="Principal"><a href="loja.html"${pag === "loja" ? ' aria-current="page"' : ""}>Loja</a><a href="index.html#autonomia">Autonomia</a><a href="index.html#economia">Economia</a><a href="index.html#showroom">Showroom</a><a href="index.html#duvidas">Dúvidas</a><a href="index.html#visita">Test ride</a></nav>
  <div class="topo-acoes"><a class="topo-zap" href="${zap("Olá! Vim pelo site da Shalom Motors.")}" target="_blank" rel="noopener">${ic("zap")}<span>${LOJA.fone}</span></a>
  <button class="btn-sacola" id="abre-sacola" aria-haspopup="dialog">${ic("sacola")}<span class="so-leitor">Abrir sacola</span><b id="conta">0</b></button>
  <button class="btn-menu" id="menu" aria-expanded="false" aria-controls="nav">${ic("menu")}<span class="so-leitor">Menu</span></button></div>
</div></header>`);
document.body.insertAdjacentHTML("beforeend", `<footer class="rodape"><div class="miolo rodape-in">
  <img src="assets/logo-shalom-escuro.webp" alt="Shalom Motors" width="718" height="476" loading="lazy">
  <div><h2>Visite</h2><p>${LOJA.endereco}<br>${LOJA.cidade}</p><p>Seg. a sex., 9h às 18h<br>Sábado, 9h às 13h</p></div>
  <div><h2>Fale</h2><p><a href="${zap("Olá! Vim pelo site da Shalom Motors.")}" target="_blank" rel="noopener">WhatsApp ${LOJA.fone}</a><br><a href="${LOJA.insta}" target="_blank" rel="noopener">@shalom_motorss</a></p></div>
  <div><h2>Compre</h2><p>${MODELOS.slice(0, 5).map(m => `<a href="produto.html?m=${m.id}">${m.nome}</a>`).join("<br>")}</p></div>
  <p class="aviso">Site de demonstração. Os preços são exemplos e nenhum pagamento é cobrado.</p></div></footer>
<dialog class="gaveta" id="sacola" aria-labelledby="sacola-t"><div class="gaveta-topo"><h2 id="sacola-t">Sua sacola</h2><button class="btn-x" data-fecha aria-label="Fechar sacola">${ic("x")}</button></div><div id="sacola-corpo"></div></dialog>`);

const gaveta = $("#sacola");
function abreSacola() { pintaSacola(); if (!gaveta.open) gaveta.showModal(); }
function pintaSacola() {
  const it = Sacola.itens(), n = Sacola.conta(), c = $("#conta"); c.textContent = n; c.hidden = !n;
  $("#sacola-corpo").innerHTML = it.length ? `<ul class="itens">${it.map(linhaItem).join("")}</ul><div class="gaveta-pe"><div class="soma"><span>Total no Pix</span><strong>${brl(Sacola.total())}</strong></div><p>ou ${LOJA.parcelas}x de ${brl(parcela(Sacola.total()), 2)} no cartão</p><a class="btn" href="checkout.html">Fechar pedido</a><button class="btn-txt" data-fecha>Continuar comprando</button></div>`
    : `<div class="vazio"><p>Ainda não tem nenhuma moto aqui.</p><a class="btn" href="loja.html">Ver modelos</a></div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-q]"); if (b) { const { id, cor, q } = b.dataset; Sacola.qtd(id, +cor, +q); return; }
  if (e.target.closest("[data-fecha]") || e.target === gaveta) gaveta.close();
  const p = e.target.closest("[data-comprar]"); if (p) Sacola.por(p.dataset.comprar, +(p.dataset.cor || 0));
});
$("#abre-sacola").onclick = abreSacola;
$("#menu").onclick = e => { const a = document.body.classList.toggle("menu-aberto"); e.currentTarget.setAttribute("aria-expanded", a); };
$("#nav").onclick = () => { document.body.classList.remove("menu-aberto"); $("#menu").setAttribute("aria-expanded", false); };
pintaSacola();

/* moto em pé no piso, com sombra; usada em todas as páginas */
const moto = (m, cor = 0, extra = "") => `<span class="moto" style="--giro:${m.lado * 7}deg"><img src="${foto(m.cores[cor].img)}" alt="${m.nome} ${m.cores[cor].nome.toLowerCase()}" ${extra}></span>`;
const bolinhas = (m, atual = 0) => m.cores.length < 2 ? "" : `<div class="cores" role="group" aria-label="Cor da ${m.nome}">${m.cores.map((c, i) => `<button style="--c:${c.hex}" data-corde="${m.id}" data-i="${i}" aria-pressed="${i === atual}" aria-label="${c.nome}" title="${c.nome}"></button>`).join("")}</div>`;

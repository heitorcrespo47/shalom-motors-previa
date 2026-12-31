const raiz = $("#conteudo"); let pg = "pix", entrega = "casa", nParc = 21, fim = false;
const campo = (n, r, a = "", c = "") => `<label class="${c}">${r}<input name="${n}" ${a} aria-describedby="e-${n}"><span class="erro" id="e-${n}"></span></label>`;
const opcao = (g, v, i, t, d, on) => `<label class="opcao"><input type="radio" name="${g}" value="${v}" ${on ? "checked" : ""}>${ic(i)}<span><b>${t}</b>${d}</span></label>`;
function monta() {
  if (!Sacola.conta()) { raiz.innerHTML = `<div class="vazio grande"><h1>Sua sacola está vazia.</h1><p>Escolha uma moto e volte aqui para fechar o pedido.</p><a class="btn" href="loja.html">Ver modelos</a></div>`; return; }
  raiz.innerHTML = `<h1>Fechar pedido</h1><div class="caixa"><form id="pedido" novalidate>
  <fieldset><legend>Seus dados</legend><div class="campos">${campo("nome", "Nome completo", 'autocomplete="name"', "toda")}${campo("fone", "WhatsApp", 'inputmode="tel" autocomplete="tel" placeholder="(18) 90000-0000"')}${campo("email", "E-mail", 'type="email" autocomplete="email"')}</div></fieldset>
  <fieldset><legend>Como quer receber</legend><div class="opcoes">${opcao("entrega", "casa", "caminhao", "Entrega em casa", "Grátis em Araçatuba e região", true)}${opcao("entrega", "loja", "loja", "Retirar na loja", LOJA.endereco)}</div>
    <div class="campos" id="end">${campo("cep", "CEP", 'inputmode="numeric" maxlength="9" autocomplete="postal-code"')}${campo("cidade", "Cidade", 'autocomplete="address-level2"')}${campo("rua", "Rua e número", 'autocomplete="street-address"', "toda")}</div></fieldset>
  <fieldset><legend>Pagamento</legend><div class="opcoes tres">${opcao("pg", "pix", "pix", "Pix", "Preço à vista", true)}${opcao("pg", "cartao", "cartao", "Cartão", `Até ${LOJA.parcelas}x`)}${opcao("pg", "fin", "banco", "Financiamento", "Análise com a loja")}</div><div id="pg-det" class="pg-det"></div></fieldset>
  <button class="btn btn-final">Confirmar pedido de demonstração</button></form><aside class="resumo cartao" id="resumo" aria-label="Resumo do pedido"></aside></div>`;
  detalhe(); resumo();
  const f = $("#pedido");
  f.cep.oninput = e => { const d = e.target.value.replace(/\D/g, "").slice(0, 8); e.target.value = d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d; resumo(); };
  f.fone.oninput = e => { const d = e.target.value.replace(/\D/g, "").slice(0, 11); e.target.value = d.length > 7 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d; };
  f.onchange = e => { if (e.target.name === "entrega") { entrega = e.target.value; $("#end").hidden = entrega === "loja"; } if (e.target.name === "pg") { pg = e.target.value; detalhe(); } if (e.target.name === "parc") nParc = +e.target.value; resumo(); };
  f.addEventListener("input", e => { const er = $("#e-" + e.target.name); if (er) { er.textContent = ""; e.target.removeAttribute("aria-invalid"); } });
  f.onsubmit = e => { e.preventDefault(); envia(f); };
}
function detalhe() {
  const t = Sacola.total();
  $("#pg-det").innerHTML = pg === "pix" ? "<p>O QR Code aparece na próxima tela. O pedido é liberado assim que o Pix cai.</p>"
    : pg === "cartao" ? `<label>Parcelas<select name="parc" id="parc">${[1, 3, 6, 10, 12, 18, 21].map(n => { const v = n === 1 ? t : t * (1 + (LOJA.acrescimoCartao - 1) * n / LOJA.parcelas); return `<option value="${n}" ${n === nParc ? "selected" : ""}>${n}x de ${brl(v / n, 2)}</option>`; }).join("")}</select></label><p>Na versão final, os dados do cartão entram aqui, no ambiente seguro da operadora. Esta demonstração não pede o número.</p>`
    : "<p>A loja recebe o pedido e chama você no WhatsApp para fazer a análise de crédito.</p>";
}
const frete = () => { if (entrega === "loja") return "Retirada"; const d = ($("#pedido")?.cep.value || "").replace(/\D/g, ""); return d.length < 8 ? "Informe o CEP" : d.startsWith("16") ? "Grátis" : "A combinar"; };
const totalPg = () => { const t = Sacola.total(), n = +($("#parc")?.value || 1); return pg === "cartao" && n > 1 ? t * (1 + (LOJA.acrescimoCartao - 1) * n / LOJA.parcelas) : t; };
function resumo() { const r = $("#resumo"); if (!r) return; r.innerHTML = `<h2>Seu pedido</h2><ul class="itens">${Sacola.itens().map(linhaItem).join("")}</ul><dl><div><dt>Entrega</dt><dd>${frete()}</dd></div><div class="tot"><dt>Total</dt><dd>${brl(totalPg(), pg === "cartao" ? 2 : 0)}</dd></div></dl><small>Preços de exemplo. Nada será cobrado.</small>`; }
function envia(f) {
  const n = s => f[s].value.replace(/\D/g, ""), er = {};
  if (f.nome.value.trim().split(/\s+/).length < 2) er.nome = "Escreva nome e sobrenome.";
  if (n("fone").length < 10) er.fone = "Digite o número com DDD.";
  if (!/^\S+@\S+\.\S+$/.test(f.email.value)) er.email = "Confira o e-mail, exemplo: nome@email.com.";
  if (entrega === "casa") { if (n("cep").length < 8) er.cep = "Digite os 8 números do CEP."; if (!f.cidade.value.trim()) er.cidade = "Escreva a cidade."; if (!/\d/.test(f.rua.value)) er.rua = "Escreva a rua e o número."; }
  $$(".erro", f).forEach(x => x.textContent = ""); $$("[aria-invalid]", f).forEach(x => x.removeAttribute("aria-invalid"));
  const k = Object.keys(er); k.forEach(c => { $("#e-" + c).textContent = er[c]; f[c].setAttribute("aria-invalid", "true"); });
  if (k.length) { f[k[0]].focus(); return; }
  const it = Sacola.itens(), tot = totalPg(), nome = f.nome.value.trim().split(" ")[0].replace(/[<>&]/g, ""), fr = frete();
  const prox = { pix: "Pague o Pix. Na versão final, o QR Code e o código copia e cola aparecem aqui.", cartao: "A operadora aprova o cartão em instantes.", fin: "A loja chama você no WhatsApp para a análise de crédito." }[pg];
  fim = true; Sacola.limpar();
  raiz.innerHTML = `<section class="feito"><div class="feito-txt"><h1 tabindex="-1">Pedido recebido, ${nome}.</h1><p class="intro">Isto é uma demonstração: nada foi cobrado nem enviado para a loja.</p>
  <ol class="passos"><li><b>Pagamento</b>${prox}</li><li><b>Preparação</b>A equipe revisa a moto, carrega a bateria e emite a nota fiscal.</li><li><b>${entrega === "loja" ? "Retirada" : "Entrega"}</b>${entrega === "loja" ? `Você busca em ${LOJA.endereco}.` : fr === "Grátis" ? "A moto chega na sua casa, sem custo." : "O frete é combinado pelo WhatsApp."}</li></ol>
  <a class="btn" href="index.html">Voltar ao início</a></div><div class="feito-moto">${moto(it[0].m, it[0].cor)}<p>${it.map(i => `${i.q}x ${i.m.nome}`).join(", ")}<b>${brl(tot, pg === "cartao" ? 2 : 0)}</b></p></div></section>`;
  scrollTo(0, 0); $("h1", raiz).focus({ preventScroll: true });
}
document.addEventListener("sacola", () => { if (fim) return; if (!Sacola.conta() || !$("#pedido")) monta(); else { detalhe(); resumo(); } });
monta();

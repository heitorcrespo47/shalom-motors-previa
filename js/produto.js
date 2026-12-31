const m = modelo(new URLSearchParams(location.search).get("m")) || MODELOS[0]; let cor = 0;
document.title = `${m.nome} | Shalom Motors`;
const fichaTec = [["Potência", m.potencia + " W"], ["Velocidade máxima", m.tipo === "Patinete" ? null : "até 32 km/h"], ["Autonomia", kmTxt(m)], ["Recarga", m.recarga], ["Bateria", m.bateria], ["Peso suportado", m.carga && `até ${m.carga} kg`], ["Garantia", "1 ano, motor e bateria"]].filter(l => l[1]);
$("#conteudo").innerHTML = `<section class="vitrine"><div class="piso" id="piso" aria-hidden="true"></div><a class="link volta" href="loja.html">Voltar para a loja</a><h1 class="nomao" id="nomao" aria-label="${m.nome}"></h1><div class="vitrine-moto">${moto(m, 0, 'fetchpriority="high"')}</div></section>
<div class="miolo produto">
  <div class="produto-info"><p class="frase">${m.frase}</p><p class="intro">${m.texto}</p>
    <h2>O que vem nela</h2><ul class="extras">${m.extras.map(x => `<li>${ic("ok")}${x}</li>`).join("")}</ul>
    <h2>Ficha técnica</h2><dl class="tec">${fichaTec.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div>
  <aside class="compra cartao" aria-label="Comprar">
    ${m.cores.length > 1 ? `<p class="cor-nome">Cor: <b id="cor-nome">${m.cores[0].nome}</b></p>${bolinhas(m)}` : `<p class="cor-nome">Cor: <b>${m.cores[0].nome}</b></p>`}
    <p class="preco grande"><strong>${brl(m.preco)}</strong> no Pix</p><p class="parc">ou ${LOJA.parcelas}x de ${brl(parcela(m.preco), 2)} no cartão</p>
    <button class="btn" data-comprar="${m.id}">Comprar</button>
    <a class="btn btn-contorno" id="p-zap" target="_blank" rel="noopener">${ic("zap")}Tirar dúvida no WhatsApp</a>
    <form class="cep" id="cep" novalidate><label for="cep-i">Entrega</label><div><input id="cep-i" inputmode="numeric" maxlength="9" placeholder="Seu CEP" autocomplete="postal-code"><button class="btn btn-contorno">Calcular</button></div><p id="cep-r" role="status"></p></form>
    <ul class="selos"><li>${ic("escudo")}1 ano de garantia</li><li>${ic("chave")}Primeira revisão grátis</li><li>${ic("caminhao")}Entrega grátis na região</li></ul>
    <small>Preço de exemplo desta demonstração.</small></aside>
</div>
<section class="outros"><h2 class="miolo">Veja também</h2><ul class="grade">${MODELOS.filter(x => x.id !== m.id).sort((a, b) => (b.tipo === m.tipo) - (a.tipo === m.tipo)).slice(0, 3).map(x => `<li class="prod"><a class="prod-foto" href="produto.html?m=${x.id}" tabindex="-1" aria-hidden="true">${moto(x, 0, 'loading="lazy"')}</a><div class="prod-txt"><h3><a href="produto.html?m=${x.id}">${x.nome}</a></h3><p>${x.frase}</p></div><div class="prod-pe"><p class="preco"><strong>${brl(x.preco)}</strong> no Pix</p></div></li>`).join("")}</ul></section>`;
const linkZap = () => $("#p-zap").href = zap(`Olá! Quero saber mais sobre a ${m.nome} ${m.cores[cor].nome.toLowerCase()}.`); linkZap();
$(".compra").addEventListener("click", e => {
  const b = e.target.closest("[data-corde]"); if (!b) return; cor = +b.dataset.i; const img = $(".vitrine .moto img");
  img.src = foto(m.cores[cor].img); img.alt = `${m.nome} ${m.cores[cor].nome.toLowerCase()}`; $("#cor-nome").textContent = m.cores[cor].nome; $("[data-comprar]", e.currentTarget).dataset.cor = cor;
  $$("button", b.parentElement).forEach(x => x.setAttribute("aria-pressed", x === b)); linkZap();
});
$("#cep-i").oninput = e => { const d = e.target.value.replace(/\D/g, "").slice(0, 8); e.target.value = d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d; };
$("#cep").onsubmit = e => { e.preventDefault(); const d = $("#cep-i").value.replace(/\D/g, ""); $("#cep-r").textContent = d.length < 8 ? "Digite os 8 números do CEP." : d.startsWith("16") ? "Entrega grátis para o seu endereço." : "Fora da região: o frete é combinado pelo WhatsApp."; };

/* a mesma cena da página inicial: corrente nas ruas e nome que abre ao chegar */
const piso = montaPiso($("#piso")), nomao = $("#nomao"), ajusta = () => ajustaNome(nomao, m.nome, innerWidth < 821 ? 170 : 330);
piso.v = 1; piso.cada = dt => { piso.v *= Math.exp(-dt / 700); if (piso.v < .002) piso.v = 0; nomao.style.setProperty("--w", (118 + piso.v * 32).toFixed(1)); };
ajusta(); document.fonts?.load("800 100px Anybody").then(ajusta); addEventListener("resize", ajusta);

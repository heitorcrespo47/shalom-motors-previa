let tipo = new URLSearchParams(location.search).get("tipo") || "Todos";
const tipos = [["Todos", "Todos"], ["Scooter", "Scooters"], ["Bike", "Bikes e motos com pedal"], ["Patinete", "Patinete"]];
$("#tipos").innerHTML = tipos.map(([k, n]) => `<button data-t="${k}">${n}</button>`).join("");
function pinta() {
  const o = $("#ordem").value; let l = MODELOS.filter(m => tipo === "Todos" || m.tipo === tipo);
  if (o === "preco") l.sort((a, b) => a.preco - b.preco); else if (o !== "0") l.sort((a, b) => (b[o] || 0) - (a[o] || 0));
  $$("#tipos button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === tipo));
  $("#grade").innerHTML = l.map(m => `<li class="prod"><a class="prod-foto" href="produto.html?m=${m.id}" tabindex="-1" aria-hidden="true">${moto(m)}</a>
    <div class="prod-txt"><h2><a href="produto.html?m=${m.id}">${m.nome}</a></h2>${bolinhas(m)}<p>${m.potencia} W${m.autonomia ? `, ${kmTxt(m)}` : ""}</p></div>
    <div class="prod-pe"><p class="preco"><strong>${brl(m.preco)}</strong> no Pix<br><small>ou ${LOJA.parcelas}x de ${brl(parcela(m.preco), 2)}</small></p><button class="btn" data-comprar="${m.id}" aria-label="Comprar ${m.nome}">Comprar</button></div></li>`).join("");
}
$("#tipos").onclick = e => { const b = e.target.closest("button"); if (b) { tipo = b.dataset.t; pinta(); } };
$("#ordem").onchange = pinta; pinta();
$("#grade").addEventListener("click", e => {
  const b = e.target.closest("[data-corde]"); if (!b) return; const li = b.closest(".prod"), m = modelo(b.dataset.corde), i = +b.dataset.i;
  $(".moto img", li).src = foto(m.cores[i].img); $("[data-comprar]", li).dataset.cor = i; $$("button", b.parentElement).forEach(x => x.setAttribute("aria-pressed", x === b));
});
const nd = '<span class="nd">consulte</span>';
const ls = [["Preço no Pix", m => brl(m.preco)], ["Potência", m => m.potencia + " W"], ["Autonomia", m => kmTxt(m) || nd], ["Recarga", m => m.recarga || nd], ["Peso suportado", m => m.carga ? m.carga + " kg" : nd]];
$("#tabela").innerHTML = `<thead><tr><td></td>${MODELOS.map(m => `<th scope="col"><img src="${foto(m.cores[0].img)}" alt="" loading="lazy" width="80" height="80"><a href="produto.html?m=${m.id}">${m.nome}</a></th>`).join("")}</tr></thead><tbody>${ls.map(([n, f]) => `<tr><th scope="row">${n}</th>${MODELOS.map(m => `<td>${f(m)}</td>`).join("")}</tr>`).join("")}</tbody>`;

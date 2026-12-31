/* Página só com os simuladores. O mapa em si está em js/trajeto.js */
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { if (!vista.L) mapaTela(); if (!espalhou) { espalhou = true; corre(true); } o.disconnect(); } }, { rootMargin: "200px" }).observe(tela);
/* no celular a barra do navegador muda a altura ao rolar: só redesenha se o mapa mudou de tamanho */
let rz; new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { if (vista.L && (tela.clientWidth !== vista.L || tela.clientHeight !== vista.A)) mapaTela(); }, 150); }).observe(tela);
document.fonts?.ready.then(() => { if (vista.L) poePinos(); });

/* economia: mesma conta da página inicial (js/home.js) */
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

/* marca no topo o simulador que está na tela */
const abas = $$(".sim-nav a");
const aba = () => { const y = innerHeight * .5, eco = $("#economia").getBoundingClientRect().top < y; abas.forEach((a, i) => (i === 1) === eco ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); };
addEventListener("scroll", aba, { passive: true }); addEventListener("resize", aba); aba();

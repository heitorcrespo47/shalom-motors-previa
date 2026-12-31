/* Só o que os simuladores usam de js/base.js, sem menu completo, sacola e rodapé */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const brl = (v, c = 0) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: c, maximumFractionDigits: c });
const modelo = id => MODELOS.find(m => m.id === id);

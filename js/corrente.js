/* A malha de ruas de Araçatuba como circuito: a corrente sai da loja e segue pelas ruas de verdade */
const calma = matchMedia("(prefers-reduced-motion: reduce)");
const FAIXA = 100, faixas = [];
RUAS.forEach(r => { if (r[1] < 0 || r[2] < 0) return; const k = Math.min(r[1], r[2]) / FAIXA | 0; (faixas[k] ||= []).push(r); });
function traca(c, r, x, y, e) { c.moveTo(x + r[4] * e, y + r[5] * e); for (let i = 6; i < r.length; i += 2) c.lineTo(x + r[i] * e, y + r[i + 1] * e); }
const dentro = (r, x, y, e, L, A) => { const a = x + r[4] * e, b = y + r[5] * e; return a > -200 && a < L + 200 && b > -200 && b < A + 200; };
function malha(c, L, A, x, y, e, cor, forca = [.34, .6, .85, .5], larg = [1, 1.5, 2.2, 1.6]) {
  c.strokeStyle = cor; c.lineCap = "round"; c.lineJoin = "round";
  forca.forEach((a, k) => { c.beginPath(); c.globalAlpha = a; c.lineWidth = larg[k]; RUAS.forEach(r => r[0] === k && dentro(r, x, y, e, L, A) && traca(c, r, x, y, e)); c.stroke(); }); c.globalAlpha = 1;
}
/* Piso em perspectiva, em WebGL: a placa de vídeo projeta as ruas e corre a luz pela distância até a loja.
   .v vai de 0 (parada) a 1 (32 km/h). Sem WebGL, fica só o azul. */
const VS = `attribute vec4 s;attribute vec3 e;uniform vec2 t;uniform float g,esc,px;varying float d,l;
vec3 pr(vec2 p){float c=cos(g),n=sin(g),w=max(.32,1.-(p.x*n+p.y*c)/1440.);return vec3(t.x*.5+(p.x*c-p.y*n)*esc/w,t.y*.06+t.y*.75/w,w);}
void main(){vec3 a=pr(s.xy),b=pr(s.zw);vec2 u=b.xy-a.xy;float m=max(length(u),.001);vec2 n=vec2(-u.y,u.x)/m*e.x;
vec2 q=a.xy+n*clamp(e.z/a.z,.6,5.)*px;d=e.y;l=e.z;gl_Position=vec4((q/t*2.-1.)*vec2(1.,-1.)*a.z,0.,a.z);}`;
const FS = `precision highp float;varying float d,l;uniform float f;
void main(){float k=mod(f-d,620.),g=(d>=0.&&d<f)?pow(max(0.,1.-k/380.),1.15)*smoothstep(0.,14.,k):0.;g*=1.-smoothstep(900.,2300.,d)*.7;
float o=mix(l>1.3?.5:.36,1.,g);vec3 c=mix(vec3(.66,.74,1.),vec3(1.),g);gl_FragColor=vec4(c*o,o);}`;
function montaPiso(alvo) {
  const est = { v: 0, giro: -.42 }, k = alvo.appendChild(document.createElement("canvas")), gl = k.getContext("webgl", { antialias: true, alpha: true });
  let fase = 1500, antes = 0, visivel = false, rodando = false, pinta = () => {}, mede = () => {};
  if (gl) {
    const p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, c]) => { const h = gl.createShader(t); gl.shaderSource(h, c); gl.compileShader(h); gl.attachShader(p, h); }); gl.linkProgram(p); gl.useProgram(p);
    const v = [];
    for (const r of RUAS) {
      if (Math.hypot(r[4], r[5]) > 2600) continue; let ac = 0; const w = [1.1, 1.7, 2.4, 1.9][r[0]];
      const dist = q => r[1] < 0 || r[2] < 0 ? -1 : r[1] + (r[2] - r[1]) * Math.min(1, q / (r[3] || 1));
      for (let i = 4; i + 3 < r.length; i += 2) {
        const [x, y, X, Y] = r.slice(i, i + 4), d0 = dist(ac); ac += Math.hypot(X - x, Y - y); const d1 = dist(ac);
        const A = [x, y, X, Y], B = [X, Y, x, y], a1 = [...A, 1, d0, w], a2 = [...A, -1, d0, w], b1 = [...B, -1, d1, w], b2 = [...B, 1, d1, w];
        v.push(...a1, ...a2, ...b1, ...b1, ...a2, ...b2);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    [["s", 4, 0], ["e", 3, 16]].forEach(([n, q, o]) => { const l = gl.getAttribLocation(p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, q, gl.FLOAT, false, 28, o); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const u = n => gl.getUniformLocation(p, n), U = { t: u("t"), g: u("g"), esc: u("esc"), px: u("px"), f: u("f") }, total = v.length / 7;
    mede = () => { const d = Math.min(2, devicePixelRatio || 1), L = alvo.clientWidth, A = alvo.clientHeight; k.width = L * d; k.height = A * d; gl.viewport(0, 0, k.width, k.height); gl.uniform2f(U.t, k.width, k.height); gl.uniform1f(U.esc, Math.max(.6, Math.min(.95, L / 1600)) * d); gl.uniform1f(U.px, d); };
    pinta = () => { gl.uniform1f(U.g, est.giro); gl.uniform1f(U.f, fase); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, total); };
  }
  const quadro = t => {
    if (!visivel) { rodando = false; return; } const dt = Math.min(50, t - antes); antes = t;
    fase += dt * (.15 + est.v * 1.2); if (fase > 6e4) fase -= 620 * 90; est.giro += dt * (.00002 + est.v * .0005);
    pinta(); est.cada?.(dt); requestAnimationFrame(quadro);
  };
  mede(); pinta(); new ResizeObserver(() => { mede(); pinta(); }).observe(alvo);
  if (!calma.matches) new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel && !rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); } }).observe(alvo);
  return est;
}
/* Nome gigante: o corpo é calculado para encher a largura quando a letra abre toda (wdth 150) */
function ajustaNome(el, texto, tetoAltura) {
  const estreito = el.clientWidth < 700, linhas = estreito && texto.length > 6 ? texto.replace(/\s(?=\S+(\sW)?$)/, "\n").split("\n") : [texto];
  el.innerHTML = linhas.map(l => `<span>${l}</span>`).join("");
  el.style.fontSize = "100px"; el.style.setProperty("--w", 150);
  const maior = Math.max(...[...el.children].map(s => s.offsetWidth));
  el.style.fontSize = Math.min(tetoAltura / linhas.length / .8, el.clientWidth / maior * 100) + "px"; el.style.setProperty("--w", calma.matches ? 150 : 100);
}

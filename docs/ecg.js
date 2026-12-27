const LATIDO = [[60,0],[70,-10],[82,-14],[94,-8],[102,0],[118,0],[124,10],[134,-78],[144,34],[152,0],[172,0],[184,-14],[200,-20],[216,-12],[226,0],[240,0]];
const CORAZON = "M0 11C-15 0-13-12-6-12C-3-12-1-10 0-7C1-10 3-12 6-12C13-12 15 0 0 11Z";
const GRIETA = "M-14 0H-8L-6-2L-4 0H-3L-1.5 3L1-9L3.5 7.5L5 0H7L9-2L11 0H14";
const CARACTERES = [..."心脈血命医学骨脳肺胎母子生体夜雨光音声歌夢風アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモラリルレロワンあいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもらりるれろわん"];

const ESTRELLAS = [..."✦✧✦✧⋆✩✫✬✭✮✯✶✷✸✹✺⊹"];
const PUNTOS = [..."·•∘○◦°˚"];
const MENTA = "#7DFFA0";
const LIMA = "#BEFF2E";
const FRASES = ["Estudiante de Medicina", "Ginecología · Genética Médica · Traumatología", "Inglés B2 · TOEFL ITP", "Potencial de Aprendizaje y Rendimiento Elevados", "Multi Hobbies"];

const elegir = lista => lista[Math.floor(Math.random() * lista.length)];
const azar = (min, max) => min + Math.random() * (max - min);

function repartir(total) {
  const limas = Math.round(total * .35);
  return Array.from({ length: total }, (_, i) => [i < limas ? LIMA : MENTA, Math.random()])
    .sort((a, b) => a[1] - b[1])
    .map(par => par[0]);
}

function bpmAleatorio() {
  return 60 + Math.floor(Math.random() * 41);
}

function trazo(latidos, y, escala) {
  let d = `M0 ${y}`;
  for (let i = 0; i < latidos; i++) {
    for (const [x, dy] of LATIDO) d += ` L${i * 240 + x} ${+(y + dy * escala).toFixed(1)}`;
  }
  return d;
}

function desfase(bpm, escala) {
  let previo = [0, 0], total = 0, pico = 0;
  for (const punto of LATIDO) {
    total += Math.hypot(punto[0] - previo[0], (punto[1] - previo[1]) * escala);
    if (punto[1] === -78) pico = total;
    previo = punto;
  }
  return +((pico / total - 1.12) * 60 / bpm).toFixed(3);
}

function ecg(bpm, latidos, y, escala) {
  const d = trazo(latidos, y, escala);
  const capa = (largo, grosor, opacidad, color = "url(#trazo)") =>
    `<path class="luz" pathLength="1000" d="${d}" stroke="${color}" stroke-width="${grosor}" stroke-opacity="${opacidad}" stroke-dasharray="0 ${1000 - largo} ${largo} 0"/>`;
  return `<defs>${degradado("trazo", 0, latidos * 240)}</defs>
<style>
.linea,.luz{fill:none;stroke-linejoin:round}
.linea{stroke:url(#trazo);stroke-width:2;stroke-opacity:.2}
.luz{animation:dibujar ${(latidos * 60 / bpm).toFixed(3)}s linear infinite}
@keyframes dibujar{to{stroke-dashoffset:-1000}}
@media (prefers-reduced-motion:reduce){.luz{display:none}.linea{stroke-opacity:1}}
</style>
<path class="linea" d="${d}"/>
${[[620, 2.5, .15], [500, 2.5, .2], [380, 2.5, .3], [260, 3, .45], [140, 3, .8], [30, 9, .22]].map(c => capa(...c)).join("\n")}
${capa(16, 14, .22, "#BEFF2E")}
${capa(12, 4, 1, "#FFF4D1")}
`;
}

function fondo(ancho, alto) {
  const tam = 18, paso = 21;
  const colores = repartir(Math.ceil((ancho - 12) / 25));
  let columnas = "";
  for (let x = 12; x < ancho; x += 25) {
    const n = Math.round(azar(6, 13)), largo = n * paso, t = azar(6, 14);
    const letras = Array.from({ length: n }, () => elegir(CARACTERES)).join("");
    const ys = Array.from({ length: n }, (_, i) => i * paso - largo).join(" ");
    columnas += `<text class="cae" x="${Array(n).fill(x).join(" ")}" y="${ys}" fill="url(#${colores.pop() === LIMA ? "lima" : "menta"})" opacity="${azar(.65, 1).toFixed(2)}" style="animation-duration:${t.toFixed(1)}s;animation-delay:-${azar(0, t).toFixed(1)}s">${letras}</text>\n`;
  }
  return `<defs>
<pattern id="fina" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#7DFFA0" stroke-opacity=".05"/></pattern>
<linearGradient id="menta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E7A4C" stop-opacity="0"/><stop offset=".45" stop-color="#1E7A4C" stop-opacity=".9"/><stop offset=".85" stop-color="#7DFFA0" stop-opacity=".8"/><stop offset=".93" stop-color="#DCFFE6"/></linearGradient>
<linearGradient id="lima" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5C9A12" stop-opacity="0"/><stop offset=".45" stop-color="#5C9A12" stop-opacity=".9"/><stop offset=".85" stop-color="#BEFF2E" stop-opacity=".8"/><stop offset=".93" stop-color="#E9FFB0"/></linearGradient>
</defs>
<style>
.cae{font:${tam}px "Noto Sans JP","Noto Sans CJK JP","Yu Gothic","Hiragino Sans","MS Gothic",sans-serif;text-anchor:middle;animation:caer linear infinite}
@keyframes caer{to{transform:translateY(${alto + 13 * paso + tam}px)}}
@media (prefers-reduced-motion:reduce){.cae{animation:none;transform:translateY(${alto}px)}}
</style>
<rect width="${ancho}" height="${alto}" fill="#0D1117"/>
<rect width="${ancho}" height="${alto}" fill="url(#fina)"/>
${columnas}${estrellas(ancho, alto)}`;
}

function estrellas(ancho, alto) {
  let cielo = "";
  const total = Math.round(ancho * alto / 4200);
  const colores = repartir(total);
  for (let i = 0; i < total; i++) {
    const estrella = Math.random() < .62;
    const tam = estrella ? azar(11, 27) : azar(9, 16);
    const t = azar(1.8, 5);
    cielo += `<text class="brillo" x="${azar(8, ancho - 8).toFixed(0)}" y="${azar(14, alto - 4).toFixed(0)}" font-size="${tam.toFixed(0)}" fill="${colores[i]}" style="animation-duration:${t.toFixed(1)}s;animation-delay:-${azar(0, t).toFixed(1)}s">${elegir(estrella ? ESTRELLAS : PUNTOS)}</text>\n`;
  }
  return `<style>
.brillo{font-family:"Segoe UI Symbol","Noto Sans Symbols 2","Noto Sans Symbols","Apple Symbols","DejaVu Sans",sans-serif;text-anchor:middle;animation:titilar ease-in-out infinite}
@keyframes titilar{0%,100%{opacity:.15}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){.brillo{animation:none;opacity:.5}}
</style>
${cielo}`;
}

function corazon(clase) {
  return `<defs>${degradado("tono", -12, 12)}</defs>
<g class="${clase}"><path d="${CORAZON}" fill="url(#tono)"/><path d="${GRIETA}" fill="none" stroke="#0D1117" stroke-width="2.4" stroke-linejoin="miter"/></g>`;
}

function svg(ancho, alto, contenido, ajuste = "xMidYMid meet") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" preserveAspectRatio="${ajuste}">
${contenido}</svg>
`;
}

function degradado(id, desde, hasta) {
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${desde}" y1="0" x2="${hasta}" y2="0"><stop offset=".1" stop-color="${MENTA}"/><stop offset=".9" stop-color="${LIMA}"/></linearGradient>`;
}

function texto() {
  const letra = 13.2, ancho = 760;
  const pasos = FRASES.map(() => [[0, 0]]);
  const cursor = [];
  let t = 0;
  FRASES.forEach((frase, i) => {
    const n = frase.length, x = (ancho - n * letra) / 2;
    const marcar = c => {
      pasos[i].push([t, c * letra]);
      cursor.push([t, x + c * letra + 2]);
    };
    for (let c = 0; c <= n; c++, t += .055) marcar(c);
    t += 1.9;
    for (let c = n; c >= 0; c--, t += .025) marcar(c);
    t += .3;
  });
  const animar = (atributo, lista) => `<animate attributeName="${atributo}" dur="${t.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${lista.map(p => +(p[0] / t).toFixed(5)).join(";")}" values="${lista.map(p => +p[1].toFixed(1)).join(";")}"/>`;
  const lineas = FRASES.map((frase, i) => {
    const largo = frase.length * letra, x = (ancho - largo) / 2;
    return `<defs>${degradado("g" + i, x, x + largo)}<clipPath id="c${i}"><rect x="${x.toFixed(1)}" width="0" height="50">${animar("width", pasos[i])}</rect></clipPath></defs>
<text x="${x.toFixed(1)}" y="32" textLength="${largo.toFixed(1)}" fill="url(#g${i})" clip-path="url(#c${i})">${frase}</text>`;
  }).join("\n");
  const x = (ancho - FRASES[0].length * letra) / 2;
  return svg(ancho, 50, `<style>
text{font:600 22px "JetBrains Mono",Consolas,Menlo,monospace}
.fijo{display:none}
@media (prefers-reduced-motion:reduce){.movil{display:none}.fijo{display:inline}}
</style>
<g class="movil">${lineas}
<rect y="13" width="2" height="24" fill="${LIMA}">${animar("x", [[0, cursor[0][1]], ...cursor.slice(1)])}</rect></g>
<text class="fijo" x="${x.toFixed(1)}" y="32" fill="url(#g0)">${FRASES[0]}</text>
`);
}

function banner(bpm) {
  return svg(1200, 300, `${fondo(1200, 300)}<defs>
<radialGradient id="velo"><stop offset=".35" stop-color="#0D1117" stop-opacity=".8"/><stop offset="1" stop-color="#0D1117" stop-opacity="0"/></radialGradient>
${degradado("nombre", 163, 1037)}
<filter id="glow" x="-10%" y="-80%" width="120%" height="260%"><feGaussianBlur in="SourceGraphic" stdDeviation="4" result="a"/><feGaussianBlur in="SourceGraphic" stdDeviation="13" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="a"/></feMerge></filter>
<linearGradient id="base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0D1117" stop-opacity="0"/><stop offset=".4" stop-color="#0D1117" stop-opacity=".5"/></linearGradient>
</defs>
<style>
.corazon{animation:latido ${(60 / bpm).toFixed(3)}s ease-out ${desfase(bpm, .6)}s infinite}
@keyframes latido{0%,45%,100%{transform:scale(1)}12%{transform:scale(1.28)}24%{transform:scale(1.05)}32%{transform:scale(1.15)}}
@media (prefers-reduced-motion:reduce){.corazon{animation:none}}
.t{font-family:"JetBrains Mono",Consolas,Menlo,monospace}
</style>
<ellipse cx="600" cy="108" rx="560" ry="130" fill="url(#velo)"/>
<rect y="180" width="1200" height="120" fill="url(#base)"/>
${ecg(bpm, 5, 256, .6)}<text class="t" x="600" y="88" text-anchor="middle" font-size="46" font-weight="700" fill="url(#nombre)" filter="url(#glow)" aria-hidden="true">Neyra Valencia, Víctor Hugo Jesús</text>
<text class="t" x="600" y="88" text-anchor="middle" font-size="46" font-weight="700" fill="#F4FFF5">Neyra Valencia, Víctor Hugo Jesús</text>
<text class="t" x="600" y="126" text-anchor="middle" font-size="20" fill="#FFF4D1">Estudiante de Medicina · Universidad Científica del Sur</text>
<g transform="translate(536 169) scale(1.75)">${corazon("corazon")}</g>
<text class="t" x="574" y="178" font-size="26" font-weight="700" fill="#FFF4D1">${bpm} bpm</text>
`);
}

function pie(bpm) {
  return svg(1200, 120, `${fondo(1200, 120)}<rect width="1200" height="120" fill="#0D1117" fill-opacity=".55"/>
${ecg(bpm, 5, 76, .6)}`);
}

if (typeof module !== "undefined") module.exports = { bpmAleatorio, banner, pie, texto };

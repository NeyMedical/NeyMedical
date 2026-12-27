const LATIDO = [[60,0],[70,-10],[82,-14],[94,-8],[102,0],[118,0],[124,10],[134,-78],[144,34],[152,0],[172,0],[184,-14],[200,-20],[216,-12],[226,0],[240,0]];
const CORAZON = "M0 12.4C-3.4 9.3-13.2 3.7-13.2-4.3C-13.2-8.7-10-11.8-6.4-11.8C-3.6-11.8-1.2-10.2 0-7.5C1.2-10.2 3.6-11.8 6.4-11.8C10-11.8 13.2-8.7 13.2-4.3C13.2 3.7 3.4 9.3 0 12.4Z";
const GRIETA = "M-15 .4H-7.6L-6-2L-4.4 .4H-3.1L-1.8 3L.5-5.8L3 7L4.5 .4H6.2L7.8-2L9.4 .4H15";
const CARACTERES = [..."心脈血命医学骨脳肺胎母子生体夜雨光音声歌夢風アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモラリルレロワンあいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもらりるれろわん"];

const ESTRELLAS = [..."✦✧✦✧⋆✩✫✬✭✮✯✶✷✸✹✺⊹"];
const PUNTOS = [..."·•∘○◦°˚"];
const MENTA = "#98FFB0";
const VELOCIDADES = [46, 64, 84];
const DISTANCIA_CAMBIO = 50;
const LIMA = "#CBFF61";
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
  const [min, max] = Math.random() < .6 ? [60, 120] : [25, 500];
  return min + Math.floor(Math.random() * (max - min + 1));
}

function serieAleatoria(cantidad) {
  const serie = new Set();
  while (serie.size < cantidad) serie.add(bpmAleatorio());
  const normales = [...serie].filter(bpm => bpm >= 60 && bpm <= 120).length / cantidad;
  return normales >= .5 && normales <= .75 ? [...serie] : serieAleatoria(cantidad);
}

function ritmo(serie, latidos) {
  const tramos = serie.map(bpm => ({ bpm, n: serie.length > 1 ? Math.max(1, Math.round(bpm / 6)) : latidos }));
  const rapido = tramos.reduce((a, b) => b.bpm > a.bpm ? b : a);
  const sobra = tramos.reduce((s, t) => s + t.n, 0) % latidos;
  if (sobra) rapido.n += latidos - sobra;
  let inicio = 0, previos = 0;
  for (const t of tramos) {
    Object.assign(t, { inicio, previos });
    inicio += t.n * 60 / t.bpm;
    previos += t.n;
  }
  return { tramos, total: inicio, latidos: previos };
}

function animar(atributo, total, puntos, extra = "") {
  return `<animate attributeName="${atributo}" dur="${total.toFixed(4)}s" repeatCount="indefinite" keyTimes="${puntos.map(p => +(p[0] / total).toFixed(6)).join(";")}" values="${puntos.map(p => p[1]).join(";")}"${extra}/>`;
}

function trazo(latidos, y, escala) {
  let d = `M0 ${y}`;
  for (let i = 0; i < latidos; i++) {
    for (const [x, dy] of LATIDO) d += ` L${i * 240 + x} ${+(y + dy * escala).toFixed(1)}`;
  }
  return d;
}

function fasePico(escala) {
  let previo = [0, 0], total = 0, pico = 0;
  for (const punto of LATIDO) {
    total += Math.hypot(punto[0] - previo[0], (punto[1] - previo[1]) * escala);
    if (punto[1] === -78) pico = total;
    previo = punto;
  }
  return pico / total;
}

function desfase(bpm, escala) {
  return +((fasePico(escala) - 1.12) * 60 / bpm).toFixed(3);
}

function ecg(serie, latidos, y, escala) {
  const r = ritmo(serie, latidos);
  const avance = animar("stroke-dashoffset", r.total, [...r.tramos.map(t => [t.inicio, -t.previos * 1000 / latidos]), [r.total, -r.latidos * 1000 / latidos]]);
  const d = trazo(latidos, y, escala);
  const capa = (largo, grosor, opacidad, color = "url(#trazo)") =>
    `<path class="luz" pathLength="1000" d="${d}" stroke="${color}" stroke-width="${grosor}" stroke-opacity="${opacidad}" stroke-dasharray="0 ${1000 - largo} ${largo} 0">${avance}</path>`;
  return `<defs>${degradado("trazo", 0, latidos * 240)}</defs>
<style>
.linea,.luz{fill:none;stroke-linejoin:round}
.linea{stroke:url(#trazo);stroke-width:2;stroke-opacity:.2}
@media (prefers-reduced-motion:reduce){.luz{display:none}.linea{stroke-opacity:1}}
</style>
<path class="linea" d="${d}"/>
${[[620, 2.5, .15], [500, 2.5, .2], [380, 2.5, .3], [260, 3, .45], [140, 3, .8], [30, 9, .22]].map(c => capa(...c)).join("\n")}
${capa(16, 14, .22, "#CBFF61")}
${capa(12, 4, 1, "#FFF4D1")}
`;
}

const ESTELAS = {
  [MENTA]: ["#2E8258", MENTA, "#E6FFEC"],
  [LIMA]: ["#6EA02D", LIMA, "#F0FFC8"]
};

function estela(color, i, n) {
  const [oscuro, claro, punta] = ESTELAS[color];
  const p = (i + 1) / n;
  if (i === n - 1) return [punta, 1];
  return p < .5 ? [oscuro, p * 1.8] : [mezclar(oscuro, claro, (p - .5) * 2), .88];
}

function mezclar(a, b, p) {
  const canal = (c, i) => parseInt(c.slice(i, i + 2), 16);
  return "#" + [1, 3, 5].map(i => Math.round(canal(a, i) + (canal(b, i) - canal(a, i)) * p).toString(16).padStart(2, "0")).join("");
}

function fluidez(bpm) {
  return Math.min(1.75, Math.max(.75, (bpm / 90) ** .6));
}

function corriente(serie) {
  const r = ritmo(serie, 5);
  const total = serie.length > 1 ? r.total : 60;
  const puntos = [[0, 0]];
  let avance = 0;
  r.tramos.forEach((tramo, i) => {
    const fin = i < r.tramos.length - 1 ? r.tramos[i + 1].inicio : total;
    avance += (fin - tramo.inicio) * fluidez(tramo.bpm);
    puntos.push([fin, avance]);
  });
  const momento = a => {
    const i = Math.max(1, puntos.findIndex(p => p[1] >= a - 1e-9));
    const [t0, a0] = puntos[i - 1], [t1, a1] = puntos[i];
    return (t0 + (a - a0) * (t1 - t0) / (a1 - a0)) / total;
  };
  return { total, avance, puntos, momento };
}

function caida(flujo, velocidad, recorrido) {
  const vueltas = Math.max(1, Math.round(velocidad * flujo.avance / recorrido));
  const fase = Math.random(), giro = a => fase + a / flujo.avance * vueltas;
  const marcas = flujo.puntos.map(([, a]) => [a, giro(a) % 1]);
  marcas[marcas.length - 1][1] = fase;
  for (let k = 1; k <= vueltas; k++) {
    const a = (k - fase) / vueltas * flujo.avance;
    marcas.push([a, 1], [a, 0]);
  }
  marcas.sort((p, q) => p[0] - q[0] || q[1] - p[1]);
  return `<animateTransform attributeName="transform" type="translate" dur="${flujo.total.toFixed(4)}s" repeatCount="indefinite" keyTimes="${marcas.map(m => +flujo.momento(m[0]).toFixed(5)).join(";")}" values="${marcas.map(m => "0 " + (m[1] * recorrido).toFixed(1)).join(";")}"/>`;
}

function cambios(flujo) {
  let css = "";
  VELOCIDADES.forEach((velocidad, c) => {
    const total = Math.max(1, Math.round(velocidad * flujo.avance / DISTANCIA_CAMBIO / 3)) * 3;
    for (let g = 0; g < 3; g++) {
      for (let v = 0; v < 3; v++) {
        const ver = [], ocultar = [];
        (g && v === 2 || !g && !v ? ver : ocultar).push("0%");
        for (let j = 0; j < total; j++) {
          if (!g && !j) continue;
          const lista = j % 3 === v ? ver : (j + 2) % 3 === v ? ocultar : null;
          if (lista) lista.push(+(flujo.momento((j + g / 3) / total * flujo.avance) * 100).toFixed(3) + "%");
        }
        css += `@keyframes k${c}${g}${v}{${ver.join()}{visibility:visible}${ocultar.concat("100%").join()}{visibility:hidden}}\n.k${c}${g}${v}{animation-name:k${c}${g}${v}}\n`;
      }
    }
  });
  return css;
}

function fondo(ancho, alto, serie) {
  const flujo = corriente(serie);
  const tam = 18, paso = 21;
  const colores = repartir(Math.ceil((ancho - 12) / 25));
  let columnas = "";
  for (let x = 12; x < ancho; x += 25) {
    const n = Math.round(azar(6, 13)), largo = n * paso, clase = Math.floor(Math.random() * 3);
    const color = colores.pop(), brillo = azar(.65, 1);
    let capas = "";
    for (let grupo = 0; grupo < 3; grupo++) {
      const filas = Array.from({ length: n }, (_, i) => i).filter(i => i % 3 === grupo);
      for (let v = 0; v < 3; v++) {
        const letras = filas.map(i => {
          const [tono, alfa] = estela(color, i, n);
          return `<tspan x="0" y="${i * paso - largo}" fill="${tono}" fill-opacity="${(alfa * brillo).toFixed(2)}">${elegir(CARACTERES)}</tspan>`;
        }).join("");
        capas += `<text class="v k${clase}${grupo}${v}${v ? "" : " a"}">${letras}</text>`;
      }
    }
    columnas += `<g transform="translate(${x})"><g class="cae">${capas}${caida(flujo, VELOCIDADES[clase] * azar(.94, 1.06), alto + largo + tam)}</g></g>\n`;
  }
  return `<defs>
<pattern id="fina" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#98FFB0" stroke-opacity=".05"/></pattern>
</defs>
<style>
.cae{font:${tam}px "Noto Sans JP","Noto Sans CJK JP","Yu Gothic","Hiragino Sans","MS Gothic",sans-serif;text-anchor:middle}
.v{visibility:hidden;animation:${flujo.total.toFixed(4)}s step-end infinite}
.a{visibility:visible}
${cambios(flujo)}@media (prefers-reduced-motion:reduce){.v{animation:none}.cae{transform:translateY(${alto}px)}}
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

function corazon(clase, sufijo = "") {
  return `<defs>${degradado("tono" + sufijo, -12, 12)}
<linearGradient id="sombra${sufijo}" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#0D1117" stop-opacity="0"/><stop offset="1" stop-color="#0D1117" stop-opacity=".38"/></linearGradient>
<mask id="corte${sufijo}" maskUnits="userSpaceOnUse" x="-15" y="-15" width="30" height="30"><path d="${CORAZON}" fill="#fff"/><path d="${GRIETA}" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="miter" stroke-miterlimit="8"/></mask></defs>
<g class="${clase}"><g mask="url(#corte${sufijo})"><path d="${CORAZON}" fill="url(#tono${sufijo})"/><path d="${CORAZON}" fill="url(#sombra${sufijo})"/><path d="M-10.7-4.6C-10.7-7.3-8.9-9.3-6.5-9.4" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/></g></g>`;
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

function pulso(serie, latidos, escala) {
  const r = ritmo(serie, latidos), pico = fasePico(escala);
  const puntos = [[0, 1]];
  for (const t of r.tramos) {
    for (let i = 0; i < t.n; i++) {
      for (const [fase, valor] of [[-.12, 1], [0, 1.28], [.12, 1.05], [.2, 1.15], [.33, 1]]) puntos.push([t.inicio + (i + pico + fase) * 60 / t.bpm, valor]);
    }
  }
  puntos.push([r.total, 1]);
  return `<animateTransform attributeName="transform" type="scale" dur="${r.total.toFixed(4)}s" repeatCount="indefinite" keyTimes="${puntos.map(p => +(p[0] / r.total).toFixed(6)).join(";")}" values="${puntos.map(p => p[1]).join(";")}"/>`;
}

function numeros(serie, latidos) {
  const r = ritmo(serie, latidos);
  return r.tramos.map((t, i) => {
    const puntos = [[0, i ? 0 : 1]];
    if (i) puntos.push([t.inicio, 1]);
    if (i < r.tramos.length - 1) puntos.push([r.tramos[i + 1].inicio, 0]);
    return `<text class="t${i ? " otro" : ""}" x="574" y="178" font-size="26" font-weight="700" fill="#FFF4D1" opacity="${i ? 0 : 1}">${t.bpm} bpm${animar("opacity", r.total, puntos, ' calcMode="discrete"')}</text>`;
  }).join("\n");
}

function banner(serie) {
  return svg(1200, 300, `${fondo(1200, 300, serie)}<defs>
<radialGradient id="velo"><stop offset=".35" stop-color="#0D1117" stop-opacity=".8"/><stop offset="1" stop-color="#0D1117" stop-opacity="0"/></radialGradient>
${degradado("nombre", 163, 1037)}
<filter id="glow" x="-10%" y="-80%" width="120%" height="260%"><feGaussianBlur in="SourceGraphic" stdDeviation="4" result="a"/><feGaussianBlur in="SourceGraphic" stdDeviation="13" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="a"/></feMerge></filter>
<linearGradient id="base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0D1117" stop-opacity="0"/><stop offset=".4" stop-color="#0D1117" stop-opacity=".5"/></linearGradient>
</defs>
<style>
.t{font-family:"JetBrains Mono",Consolas,Menlo,monospace}
@media (prefers-reduced-motion:reduce){.pulso{transform:none}.t{opacity:1}.otro{display:none}}
</style>
<ellipse cx="600" cy="108" rx="560" ry="130" fill="url(#velo)"/>
<rect y="180" width="1200" height="120" fill="url(#base)"/>
${ecg(serie, 5, 256, .6)}<text class="t" x="600" y="88" text-anchor="middle" font-size="46" font-weight="700" fill="url(#nombre)" filter="url(#glow)" aria-hidden="true">Neyra Valencia, Víctor Hugo Jesús</text>
<text class="t" x="600" y="88" text-anchor="middle" font-size="46" font-weight="700" fill="#F4FFF5">Neyra Valencia, Víctor Hugo Jesús</text>
<text class="t" x="600" y="126" text-anchor="middle" font-size="20" fill="#FFF4D1">Estudiante de Medicina · Universidad Científica del Sur</text>
<g transform="translate(536 169) scale(1.75)"><g class="pulso">${corazon("corazon")}${pulso(serie, 5, .6)}</g></g>
${numeros(serie, 5)}
`);
}

function pie(serie) {
  return svg(1200, 120, `${fondo(1200, 120, serie)}<rect width="1200" height="120" fill="#0D1117" fill-opacity=".55"/>
${ecg(serie, 5, 76, .6)}`);
}

if (typeof module !== "undefined") module.exports = { bpmAleatorio, serieAleatoria, ritmo, fluidez, corriente, banner, pie, texto };

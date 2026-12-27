const portada = document.querySelector(".portada");
const cascada = document.getElementById("fondo");
const trazado = document.getElementById("ecg");
const corazonPortada = document.getElementById("corazon");
const letreroBpm = document.getElementById("bpm");
const temas = [...document.querySelectorAll(".tema")];
const calma = matchMedia("(prefers-reduced-motion:reduce)");
const bpmDeVisita = bpmAleatorio();
const audio = new Audio();
let bpm = bpmDeVisita;
let anchoDibujado = 0;
let portadaVisible = true;
let abierto = null;
let empezada = false;
let volumen = 1;
let arrastrando = false;
let cuadro = 0;
let previo = 0;
let pulsos = 0;
let ultimoTiempo = 0;
let filaVisible = true;
let lluviaPortada, senalPortada, lluviaTema, senalTema;

audio.preload = "auto";

const vigia = new IntersectionObserver(entradas => {
  filaVisible = entradas[entradas.length - 1].isIntersecting;
});

const cuantosLatidos = () => Math.max(2, Math.round(innerWidth / 240));
const reloj = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const enDrive = (tema, modo) => `https://drive.google.com/file/d/${tema.dataset.drive}/${modo}`;

function dibujarCorazon(destino, nombre) {
  destino.innerHTML = corazon("roto", "-" + nombre);
}

function escribirBpm() {
  const texto = String(bpm).replace(".", ",") + " bpm";
  letreroBpm.textContent = texto;
  const letreroTema = abierto && abierto.querySelector(".ritmo span");
  if (letreroTema) letreroTema.textContent = texto;
}

function volverAlAzar() {
  empezada = false;
  bpm = bpmDeVisita;
  pulsos = 0;
  escribirBpm();
  seguir();
}

function empezarCancion() {
  if (!abierto || !abierto.pulso) return;
  empezada = true;
  bpm = abierto.pulso.bpm;
  escribirBpm();
  seguir();
}

function dibujarPortada() {
  anchoDibujado = innerWidth;
  lluviaPortada = crearLluvia(cascada, (lugar, i) => innerWidth <= 760 || lugar > .42 || Math.random() < .5);
  senalPortada = crearSenal(trazado, cuantosLatidos(), 130, 82, .8);
  escribirBpm();
}

function dibujarTema(tema) {
  senalTema = crearSenal(tema.querySelector(".senal"), cuantosLatidos(), 84, 58, .62);
  lluviaTema = tema.pulso ? crearLluvia(tema.querySelector(".lluvia"), lugar => Math.random() < (lugar < .45 ? .35 : .7)) : null;
}

const conCancion = () => Boolean(empezada && abierto && abierto.pulso);

function fuerzaDelLatido() {
  const actual = Math.floor(pulsos), fase = pulsos - actual;
  if (!conCancion()) return [fase > .88 ? (fase - .88) / .12 : Math.exp(-fase * 7) + .5 * Math.exp(-(((fase - .2) / .07) ** 2)), .5];
  const { bpm: tempo, fuerza } = abierto.pulso;
  const nivel = n => Number(fuerza[n] || 0) / 9;
  if (fase > .9 && nivel(actual + 1)) return [(fase - .9) * 10, nivel(actual + 1)];
  if (!nivel(actual)) return [0, 0];
  if (tempo < 100 && fase >= .5) return [Math.exp((.5 - fase) * 9) * .7, nivel(actual)];
  return [Math.exp(-fase * (tempo < 100 ? 9 : 4.5)), nivel(actual)];
}

function pintar(dt) {
  const [golpe, fuerza] = calma.matches ? [0, 0] : fuerzaDelLatido();
  const escala = `scale(${(1 + golpe * (.05 + fuerza * .17)).toFixed(4)})`;
  if (portadaVisible) {
    corazonPortada.style.transform = escala;
    lluviaPortada(dt, bpm);
    senalPortada(pulsos, calma.matches);
  }
  if (!abierto || !filaVisible) return;
  senalTema(pulsos, calma.matches);
  if (!abierto.pulso) return;
  abierto.querySelector(".pequeno").style.transform = escala;
  abierto.querySelector(".lluvia canvas").style.opacity = (.3 + fuerza * .4 + golpe * fuerza * .3).toFixed(3);
  lluviaTema(dt, bpm);
}

function avanzar(ahora) {
  const dt = Math.min(.1, Math.max(0, (ahora - previo) / 1000));
  previo = ahora;
  if (conCancion()) {
    if (audio.paused || audio.readyState < 3) {
      cuadro = 0;
      return pintar(0);
    }
    const { bpm: tempo, inicio } = abierto.pulso;
    const instante = audio.currentTime;
    ultimoTiempo = Math.abs(instante - ultimoTiempo - dt) > .05 ? instante : ultimoTiempo + dt + (instante - ultimoTiempo - dt) * .2;
    pulsos = (ultimoTiempo - inicio) * tempo / 60;
  } else pulsos += dt * bpm / 60;
  pintar(dt);
  cuadro = calma.matches ? 0 : requestAnimationFrame(avanzar);
}

function seguir() {
  cancelAnimationFrame(cuadro);
  previo = performance.now();
  if (conCancion()) {
    ultimoTiempo = audio.currentTime;
    pulsos = (ultimoTiempo - abierto.pulso.inicio) * abierto.pulso.bpm / 60;
  }
  cuadro = requestAnimationFrame(avanzar);
}

function pintarTiempo() {
  if (!abierto || !abierto.pulso) return;
  const total = audio.duration || 0;
  const barra = abierto.querySelector(".avance");
  if (!arrastrando) {
    barra.max = total || 1;
    barra.value = audio.currentTime;
  }
  const lugar = Number(barra.value);
  barra.style.setProperty("--p", (total ? lugar / total * 100 : 0) + "%");
  barra.setAttribute("aria-valuetext", `${reloj(lugar)} de ${reloj(total)}`);
  abierto.querySelector(".tiempo").textContent = total ? `${reloj(lugar)} / ${reloj(total)}` : "Cargando";
}

function pintarBoton() {
  if (!abierto) return;
  abierto.classList.toggle("sonando", !audio.paused);
}

function usarReproductorDeDrive(tema) {
  const marco = document.createElement("iframe");
  marco.src = enDrive(tema, "preview");
  marco.title = "Reproductor de " + tema.querySelector("h2").textContent;
  marco.allow = "autoplay";
  tema.pulso = null;
  empezada = false;
  bpm = bpmDeVisita;
  escribirBpm();
  tema.classList.add("sin-ritmo");
  tema.classList.remove("sonando");
  tema.querySelector(".mando").replaceWith(marco);
  tema.querySelector(".lluvia").replaceChildren();
  seguir();
}

function cerrar() {
  if (!abierto) return;
  const tema = abierto;
  abierto = null;
  audio.pause();
  audio.removeAttribute("src");
  tema.classList.remove("abierto", "sonando", "sin-ritmo");
  tema.querySelector(".reproductor").replaceChildren();
  tema.querySelector(".senal").replaceChildren();
  tema.querySelector(".lluvia").replaceChildren();
  tema.querySelector("button").setAttribute("aria-expanded", "false");
  arrastrando = false;
}

function abrir(tema) {
  if (abierto === tema) return;
  cerrar();
  const titulo = tema.querySelector("h2").textContent;
  tema.pulso = PULSOS[tema.id];
  empezada = false;
  bpm = bpmDeVisita;
  abierto = tema;
  tema.querySelector(".reproductor").innerHTML = `<div class="mando"><div class="ritmo"><svg class="pequeno" viewBox="-14 -14 28 28" aria-hidden="true"></svg><span>${String(bpm).replace(".", ",")} bpm</span></div><input class="avance" type="range" min="0" max="1" step="0.1" value="0" aria-label="Avance de ${titulo}"><span class="tiempo">Cargando</span><label class="volumen"><span>Volumen</span><input type="range" min="0" max="1" step="0.05" value="${volumen}" style="--p:${volumen * 100}%"></label></div><div class="opciones"><a href="${enDrive(tema, "view")}">Abrir en Google Drive</a><button type="button">Cerrar</button></div>`;
  dibujarCorazon(tema.querySelector(".pequeno"), tema.id);
  const barra = tema.querySelector(".avance");
  barra.addEventListener("input", () => {
    arrastrando = true;
    pintarTiempo();
  });
  barra.addEventListener("change", () => {
    arrastrando = false;
    audio.currentTime = Number(barra.value);
    pintarTiempo();
  });
  tema.querySelector(".volumen input").addEventListener("input", evento => {
    volumen = Number(evento.target.value);
    audio.volume = volumen;
    evento.target.style.setProperty("--p", volumen * 100 + "%");
  });
  tema.querySelector(".opciones button").addEventListener("click", () => {
    conservarLugar(tema, () => {
      cerrar();
      volverAlAzar();
    });
    history.replaceState(null, "", location.pathname + location.search);
    tema.querySelector(".fila button").focus({ preventScroll: true });
  });
  tema.querySelector(".fila button").setAttribute("aria-expanded", "true");
  tema.classList.add("abierto");
  audio.src = `audio/${tema.id}.m4a`;
  audio.volume = volumen;
  escribirBpm();
  dibujarTema(tema);
  vigia.disconnect();
  vigia.observe(tema);
  seguir();
}

function conservarLugar(tema, cambio) {
  const antes = tema.getBoundingClientRect().top;
  cambio();
  scrollBy({ top: tema.getBoundingClientRect().top - antes, behavior: "instant" });
}

function alternar(tema) {
  if (abierto !== tema) {
    conservarLugar(tema, () => abrir(tema));
    history.replaceState(null, "", "#" + tema.id);
  }
  if (!tema.pulso) return;
  if (audio.paused) audio.play().catch(() => pintarBoton());
  else audio.pause();
}

function prepararTema(tema) {
  const titulo = tema.querySelector("h2").textContent;
  const boton = document.createElement("button");
  boton.type = "button";
  boton.setAttribute("aria-expanded", "false");
  boton.setAttribute("aria-controls", "reproductor-" + tema.id);
  boton.innerHTML = `<svg viewBox="0 0 68 68" aria-hidden="true"><circle cx="34" cy="34" r="34"/><path class="escuchar" d="M27 21.5V46.5L48 34Z"/><path class="pausar" d="M24 22H31V46H24ZM37 22H44V46H37Z"/></svg><span><span class="escuchar">Escuchar</span><span class="pausar">Pausar</span><span class="solo-lector"> ${titulo}</span></span>`;
  boton.addEventListener("click", () => alternar(tema));
  tema.querySelector(".fila").append(boton);
  const reproductor = document.createElement("div");
  reproductor.className = "reproductor";
  reproductor.id = "reproductor-" + tema.id;
  const lluvia = document.createElement("div");
  lluvia.className = "lluvia";
  lluvia.setAttribute("aria-hidden", "true");
  const senal = document.createElement("div");
  senal.className = "senal";
  senal.setAttribute("aria-hidden", "true");
  tema.prepend(lluvia);
  tema.append(reproductor, senal);
}

function irAlTemaDelEnlace() {
  const tema = temas.find(t => "#" + t.id === location.hash);
  if (!tema) return;
  abrir(tema);
  tema.scrollIntoView({ block: "start", behavior: "instant" });
}

calma.addEventListener("change", seguir);

let espera;
addEventListener("resize", () => {
  clearTimeout(espera);
  espera = setTimeout(() => {
    if (innerWidth === anchoDibujado) return;
    dibujarPortada();
    if (abierto) dibujarTema(abierto);
    seguir();
  }, 200);
});

new IntersectionObserver(([entrada]) => {
  portadaVisible = entrada.isIntersecting;
}).observe(portada);

for (const aviso of ["pause", "waiting", "seeked"]) audio.addEventListener(aviso, seguir);
audio.addEventListener("playing", empezarCancion);
audio.addEventListener("ended", volverAlAzar);
for (const aviso of ["play", "pause", "ended"]) audio.addEventListener(aviso, pintarBoton);
for (const aviso of ["timeupdate", "loadedmetadata", "seeked"]) audio.addEventListener(aviso, pintarTiempo);
audio.addEventListener("error", () => {
  if (abierto && abierto.pulso && audio.hasAttribute("src")) usarReproductorDeDrive(abierto);
});

temas.forEach(prepararTema);
dibujarCorazon(corazonPortada, "portada");
dibujarPortada();
seguir();
addEventListener("hashchange", irAlTemaDelEnlace);
irAlTemaDelEnlace();

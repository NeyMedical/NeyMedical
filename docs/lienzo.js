const LETRA = 18;
const PASO = 21;
const TONOS = 10;
const DENSIDAD = Math.min(1.5, window.devicePixelRatio || 1);

function crearLienzo(destino) {
  const lienzo = document.createElement("canvas");
  destino.replaceChildren(lienzo);
  return lienzo;
}

function laminaDeLetras(escala) {
  const lado = Math.ceil(PASO * escala * DENSIDAD);
  const lamina = document.createElement("canvas");
  lamina.width = lado * CARACTERES.length;
  lamina.height = lado * TONOS * 2;
  const pincel = lamina.getContext("2d");
  pincel.font = `${LETRA * escala * DENSIDAD}px "Noto Sans JP","Noto Sans CJK JP","Yu Gothic","Hiragino Sans","MS Gothic",sans-serif`;
  pincel.textAlign = "center";
  pincel.textBaseline = "middle";
  [MENTA, LIMA].forEach((color, c) => {
    for (let tono = 0; tono < TONOS; tono++) {
      const [relleno, alfa] = estela(color, tono, TONOS);
      pincel.fillStyle = relleno;
      pincel.globalAlpha = alfa;
      CARACTERES.forEach((letra, i) => pincel.fillText(letra, (i + .5) * lado, (c * TONOS + tono + .5) * lado));
    }
  });
  return { lamina, lado };
}

function crearLluvia(destino, separacion) {
  const lienzo = crearLienzo(destino);
  const pincel = lienzo.getContext("2d");
  const ancho = destino.offsetWidth, alto = destino.offsetHeight;
  const escala = Math.max(1, ancho / 1000);
  const { lamina, lado } = laminaDeLetras(escala);
  const paso = PASO * escala;
  lienzo.width = Math.round(ancho * DENSIDAD);
  lienzo.height = Math.round(alto * DENSIDAD);
  const sitios = [];
  for (let x = 12; x * escala < ancho; x += 25) if (separacion(x * escala / ancho, sitios.length)) sitios.push(x * escala);
  const colores = repartir(sitios.length);
  const columnas = sitios.map((x, i) => {
    const n = Math.round(azar(6, 13));
    return {
      x, n,
      color: colores[i] === LIMA ? 1 : 0,
      brillo: azar(.65, 1),
      velocidad: elegir(VELOCIDADES) * azar(.94, 1.06) * escala,
      y: azar(0, alto + n * paso),
      cambio: 0,
      grupo: 0,
      letras: Array.from({ length: n }, () => Math.floor(Math.random() * CARACTERES.length))
    };
  });
  const total = Math.round(ancho * alto / 4200 / escala / escala);
  const tintes = repartir(total);
  const celda = Math.ceil(27 * escala * DENSIDAD * 1.6);
  const cielo = document.createElement("canvas");
  const porFila = 16;
  cielo.width = celda * porFila;
  cielo.height = celda * Math.ceil(total / porFila);
  const tiza = cielo.getContext("2d");
  tiza.textAlign = "center";
  tiza.textBaseline = "middle";
  const estrellas = tintes.map((tinte, i) => {
    const estrella = Math.random() < .62;
    const sx = i % porFila * celda, sy = Math.floor(i / porFila) * celda;
    tiza.font = `${(estrella ? azar(11, 27) : azar(9, 16)) * escala * DENSIDAD}px "Segoe UI Symbol","Noto Sans Symbols 2","Noto Sans Symbols","Apple Symbols","DejaVu Sans",sans-serif`;
    tiza.fillStyle = tinte;
    tiza.fillText(elegir(estrella ? ESTRELLAS : PUNTOS), sx + celda / 2, sy + celda / 2);
    return { sx, sy, x: Math.round(azar(8, ancho - 8) * DENSIDAD - celda / 2), y: Math.round(azar(10, alto - 10) * DENSIDAD - celda / 2), vuelta: azar(1.8, 5), fase: Math.random() };
  });
  let reloj = 0;
  return (dt, bpm) => {
    reloj += dt;
    const prisa = fluidez(bpm);
    pincel.clearRect(0, 0, lienzo.width, lienzo.height);
    for (const c of columnas) {
      const baja = c.velocidad * prisa * dt;
      c.y += baja;
      c.cambio += baja;
      if (c.cambio > DISTANCIA_CAMBIO * escala / 3) {
        c.cambio = 0;
        c.grupo = (c.grupo + 1) % 3;
        for (let i = c.grupo; i < c.n; i += 3) c.letras[i] = Math.floor(Math.random() * CARACTERES.length);
      }
      if (c.y > alto + c.n * paso) c.y = 0;
      pincel.globalAlpha = c.brillo;
      const x = Math.round((c.x - paso / 2) * DENSIDAD);
      for (let i = 0; i < c.n; i++) {
        const y = c.y - (c.n - i) * paso;
        if (y < -paso || y > alto) continue;
        const tono = Math.round(i / (c.n - 1) * (TONOS - 1));
        pincel.drawImage(lamina, c.letras[i] * lado, (c.color * TONOS + tono) * lado, lado, lado, x, y * DENSIDAD, lado, lado);
      }
    }
    for (const e of estrellas) {
      pincel.globalAlpha = .575 - .425 * Math.cos((reloj / e.vuelta + e.fase) * 2 * Math.PI);
      pincel.drawImage(cielo, e.sx, e.sy, celda, celda, e.x, e.y, celda, celda);
    }
  };
}

function crearSenal(destino, latidos, alto, base, escala) {
  const lienzo = crearLienzo(destino);
  const pincel = lienzo.getContext("2d");
  const largo = latidos * 240;
  const zoom = destino.offsetWidth / largo;
  lienzo.width = Math.round(destino.offsetWidth * DENSIDAD);
  lienzo.height = Math.round(alto * zoom * DENSIDAD);
  const puntos = [[0, base, 0]];
  for (let i = 0; i < latidos; i++) {
    for (const [x, dy] of LATIDO) {
      const [px, py, recorrido] = puntos[puntos.length - 1];
      const nx = i * 240 + x, ny = base + dy * escala;
      puntos.push([nx, ny, recorrido + Math.hypot(nx - px, ny - py)]);
    }
  }
  const total = puntos[puntos.length - 1][2];
  const pico = fasePico(escala);
  const tinta = pincel.createLinearGradient(0, 0, largo, 0);
  tinta.addColorStop(.1, MENTA);
  tinta.addColorStop(.9, LIMA);
  const trazar = (desde, hasta) => {
    let dentro = false;
    for (let i = 1; i < puntos.length; i++) {
      const [x0, y0, a] = puntos[i - 1], [x1, y1, b] = puntos[i];
      if (b <= desde || a >= hasta) continue;
      const p = Math.max(0, (desde - a) / (b - a)), q = Math.min(1, (hasta - a) / (b - a));
      if (!dentro) pincel.moveTo(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p);
      dentro = true;
      pincel.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q);
    }
  };
  const tramo = (cabeza, cola, grosor, alfa, color) => {
    const desde = cabeza - cola * total;
    pincel.beginPath();
    trazar(Math.max(0, desde), cabeza);
    if (desde < 0) trazar(total + desde, total);
    pincel.lineWidth = grosor;
    pincel.globalAlpha = alfa;
    pincel.strokeStyle = color;
    pincel.stroke();
  };
  return (pulsos, fija) => {
    pincel.setTransform(1, 0, 0, 1, 0, 0);
    pincel.clearRect(0, 0, lienzo.width, lienzo.height);
    pincel.setTransform(zoom * DENSIDAD, 0, 0, zoom * DENSIDAD, 0, 0);
    pincel.lineJoin = "round";
    tramo(total, 1, 2, fija ? 1 : .2, tinta);
    if (fija) return;
    const vuelta = (pulsos + pico) / latidos;
    const cabeza = (vuelta - Math.floor(vuelta)) * total;
    for (const [cola, grosor, alfa] of [[.62, 2.5, .15], [.5, 2.5, .2], [.38, 2.5, .3], [.26, 3, .45], [.14, 3, .8], [.03, 9, .22]]) tramo(cabeza, cola, grosor, alfa, tinta);
    tramo(cabeza, .016, 14, .22, LIMA);
    tramo(cabeza, .012, 4, 1, "#FFF4D1");
  };
}

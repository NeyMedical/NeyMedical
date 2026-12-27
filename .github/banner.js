const fs = require("fs");
const { serieAleatoria, banner, pie, texto } = require("../docs/ecg.js");

const salida = process.argv[2] || "dist";
const serie = serieAleatoria(8);

fs.mkdirSync(salida, { recursive: true });
fs.writeFileSync(`${salida}/banner.svg`, banner(serie));
fs.writeFileSync(`${salida}/pie.svg`, pie(serie));
fs.writeFileSync(`${salida}/texto.svg`, texto());

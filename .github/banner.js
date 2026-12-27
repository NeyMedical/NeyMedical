const fs = require("fs");
const { bpmAleatorio, banner, pie, texto } = require("../docs/ecg.js");

const salida = process.argv[2] || "dist";
const bpm = bpmAleatorio();

fs.mkdirSync(salida, { recursive: true });
fs.writeFileSync(`${salida}/banner.svg`, banner(bpm));
fs.writeFileSync(`${salida}/pie.svg`, pie(bpm));
fs.writeFileSync(`${salida}/texto.svg`, texto());

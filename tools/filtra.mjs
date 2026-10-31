// uso: node tools/filtra.mjs <entrada.md> <modo> <salida.md>
//   1. diapositiva:  <!-- _solo: estudio -->
//   2. fragmento:    <!-- estudio --> ... <!-- /estudio -->
//                    <!-- audiencia --> ... <!-- /audiencia -->
//   3. archivos:     <!-- include: partes/sub-tema-n.md -->
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const [entrada, modo, salida] = process.argv.slice(2);

const expande = (archivo, nivel = 0) => {
	if (nivel > 5) throw new Error(`Includes demasiado profundos en ${archivo}`);
	const dir = dirname(archivo);
	return readFileSync(archivo, "utf8").replace(
		/<!--\s*include:\s*(.+?)\s*-->/g,
		(_, ruta) => expande(resolve(dir, ruta.trim()), nivel + 1),
	);
};

const quitaFragmentos = (texto) => {
	const contrario = modo === "estudio" ? "audiencia" : "estudio";
	let out = texto.replace(
		new RegExp(
			`<!--\\s*${contrario}\\s*-->[\\s\\S]*?<!--\\s*/${contrario}\\s*-->`,
			"gi",
		),
		"",
	);
	out = out.replace(new RegExp(`<!--\\s*/?${modo}\\s*-->`, "gi"), "");
	out = out.replace(/<!--[^>]*_solo:[^>]*-->/gi, "");
	return out;
};

const texto = expande(entrada);
const m = /^---\r?\n[\s\S]*?\r?\n---\r?\n/.exec(texto);
const front = m ? m[0] : "";
const cuerpo = m ? texto.slice(m[0].length) : texto;

const bloques = [];
let actual = [];
let enFence = false;

for (const linea of cuerpo.split(/\r?\n/)) {
	if (linea.trim().startsWith("```")) enFence = !enFence;
	if (!enFence && linea.trim() === "---") {
		bloques.push(actual);
		actual = [];
		continue;
	}
	actual.push(linea);
}
bloques.push(actual);

const soloDe = (lineas) =>
	(/<!--[^>]*_solo:\s*([a-záéíóúñ]+)/i.exec(lineas.join("\n")) ??
		[])[1]?.toLowerCase();

const conservar = bloques
	.filter((b) => {
		const solo = soloDe(b);
		return !solo || solo === modo;
	})
	.map((b) => quitaFragmentos(b.join("\n")));

writeFileSync(salida, front + conservar.join("\n---\n"));

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const web = fileURLToPath(new URL('../', import.meta.url));
const src = readFileSync(resolve(web, 'src/data/portfolio-revision.ts'), 'utf8');
const grupos = JSON.parse(src.slice(src.indexOf(' = ') + 3).trim().replace(/;$/, ''));
const ids = new Set(grupos.map(g => g.id));
if (grupos.length !== 36 || ids.size !== grupos.length || grupos.some(g => !g.id || !g.titulo || !g.en || !g.piezas.length)) {
  throw Error('Se esperaban 36 series con identificadores únicos, títulos y obras.');
}

const piezas = grupos.flatMap(g => g.piezas);
const paths = piezas.map(p => p.archivo);
const faltan = paths.filter(p => !existsSync(resolve(web, 'public/portfolio', p)));
if (faltan.length) throw Error('Faltan archivos: ' + faltan.join(', '));
if (paths.length !== 112 || new Set(paths).size !== paths.length) throw Error('Se esperaban 112 rutas únicas.');
if (paths.some(p => /figurantes-lab|49776\.webp/i.test(p))) throw Error('Obras retiradas siguen en el índice');
if (piezas.some(p => !p.titulo || !p.en || !(p.width > 0 && p.height > 0))) {
  throw Error('Hay imágenes sin título, traducción o dimensiones.');
}
console.log(`Verificado: ${paths.length} imágenes, ${grupos.length} proyectos, ningún archivo ausente.`);

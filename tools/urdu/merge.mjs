// Merges numbered Urdu translations (ur-nL.txt: "number<TAB>urdu") with the matching to-do list
// (todo-nL.tsv) into nL.tsv ("japanese<TAB>urdu"). Usage: node tools/urdu/merge.mjs 5
import { readFileSync, appendFileSync, existsSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const L = process.argv[2];
const todo = readFileSync(path.join(dir, `todo-n${L}.tsv`), 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t'));
const urFile = path.join(dir, `ur-n${L}.txt`);
const ur = new Map(readFileSync(urFile, 'utf8').split(/\r?\n/).filter(l => l.includes('\t')).map(l => { const i = l.indexOf('\t'); return [+l.slice(0, i), l.slice(i + 1).trim()]; }));
const rows = [];
todo.forEach(([jp], i) => { const u = ur.get(i + 1); if (u) rows.push(`${jp}\t${u}`); });
if (rows.length !== todo.length) console.warn(`warning: ${todo.length - rows.length} of ${todo.length} sentences have no translation`);
appendFileSync(path.join(dir, `n${L}.tsv`), (existsSync(path.join(dir, `n${L}.tsv`)) ? '\n' : '') + rows.join('\n'));
unlinkSync(urFile);
console.log(`merged ${rows.length} translations into n${L}.tsv`);

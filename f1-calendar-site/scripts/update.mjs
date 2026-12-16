// Забирает свежее расписание из открытого источника и обновляет data/YEAR.json,
// но только если данные прошли проверку. При любой проблеме завершается с ошибкой,
// и на сайте остаётся предыдущая версия.
import fs from 'node:fs';
import { YEAR, SOURCE_URL } from './config.mjs';

const dataPath = `data/${YEAR}.json`;
const metaPath = 'data/meta.json';

function fail(msg) { console.error('ОШИБКА: ' + msg); process.exit(1); }

function validate(json) {
  if (!json || !Array.isArray(json.races)) fail('в ответе нет списка races');
  const n = json.races.length;
  if (n < 20 || n > 30) fail(`подозрительное число этапов: ${n}`);
  let prev = 0;
  for (const r of json.races) {
    if (typeof r.slug !== 'string' || !r.slug) fail('у этапа нет slug');
    if (!Number.isInteger(r.round) || r.round <= prev) fail(`нарушен порядок этапов на ${r.slug}`);
    prev = r.round;
    const gp = r.sessions && r.sessions.gp;
    if (!gp || Number.isNaN(Date.parse(gp))) fail(`нет корректной даты гонки у ${r.slug}`);
    if (new Date(gp).getUTCFullYear() !== YEAR) fail(`дата гонки ${r.slug} не в ${YEAR} году`);
    for (const [k, v] of Object.entries(r.sessions)) {
      if (Number.isNaN(Date.parse(v))) fail(`некорректное время ${k} у ${r.slug}`);
    }
  }
}

const res = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(30000) }).catch((e) => fail('не удалось скачать: ' + e.message));
if (!res.ok) fail(`источник ответил ${res.status}`);
let json;
try { json = await res.json(); } catch { fail('источник вернул не JSON'); }
validate(json);

const next = JSON.stringify(json, null, 2) + '\n';
const current = fs.existsSync(dataPath) ? fs.readFileSync(dataPath, 'utf8') : '';
if (next === current) { console.log('Расписание не изменилось.'); process.exit(0); }

fs.writeFileSync(dataPath, next);
const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
meta.version += 1;
meta.updatedAt = new Date().toISOString();
fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n');
console.log(`Расписание обновлено, версия ${meta.version}.`);

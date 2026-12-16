// Собирает файлы календарей (site/calendars/*.ics) и site/data.js из data/YEAR.json.
// Результат зависит только от данных, поэтому без изменений в расписании файлы не меняются.
import fs from 'node:fs';
import { YEAR, LENGTH, SESSION_NAME, VARIANTS, ALARMS, NAMES } from './config.mjs';

const source = JSON.parse(fs.readFileSync(`data/${YEAR}.json`, 'utf8'));
const meta = JSON.parse(fs.readFileSync('data/meta.json', 'utf8'));
const stamp = icsDate(new Date(meta.updatedAt));

const races = source.races
  .filter((r) => !r.canceled)
  .map((r) => {
    const ru = NAMES[r.slug];
    return {
      round: r.round,
      slug: r.slug,
      name: ru ? ru[0] : r.name,
      city: ru ? ru[1] : r.location,
      lat: r.latitude,
      lon: r.longitude,
      tbc: Boolean(r.tbc),
      sessions: r.sessions,
    };
  });

function p2(n) { return (n < 10 ? '0' : '') + n; }
function icsDate(d) {
  return d.getUTCFullYear() + p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()) + 'T' +
    p2(d.getUTCHours()) + p2(d.getUTCMinutes()) + p2(d.getUTCSeconds()) + 'Z';
}
function esc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
function fold(line) {
  const enc = new TextEncoder(); const out = []; let cur = ''; let bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > 74) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; } else { cur += ch; bytes += b; }
  }
  out.push(cur);
  return out.join('\r\n');
}
function sessionsFor(variant) {
  const list = [];
  for (const r of races) for (const k of VARIANTS[variant]) if (r.sessions[k]) list.push({ race: r, key: k, start: new Date(r.sessions[k]) });
  return list;
}

function buildICS(variant, alarmMin) {
  const L = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//F1 ' + YEAR + ' calendar//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:Формула 1 ' + YEAR, 'X-PUBLISHED-TTL:PT6H', 'REFRESH-INTERVAL;VALUE=DURATION:PT6H',
  ];
  for (const e of sessionsFor(variant)) {
    const end = new Date(e.start.getTime() + LENGTH[e.key] * 60000);
    const title = (e.race.tbc ? '(Время уточняется) ' : '') + 'F1: ' + SESSION_NAME[e.key] + ' (Гран-при ' + e.race.name + ')';
    L.push('BEGIN:VEVENT',
      `UID:f1-${YEAR}-r${e.race.round}-${e.key}@f1-calendar`,
      'DTSTAMP:' + stamp,
      'LAST-MODIFIED:' + stamp,
      'DTSTART:' + icsDate(e.start),
      'DTEND:' + icsDate(end),
      'SEQUENCE:' + meta.version,
      'SUMMARY:' + esc(title),
      'LOCATION:' + esc(e.race.city),
      `GEO:${e.race.lat};${e.race.lon}`,
      'CATEGORIES:Formula 1',
      'STATUS:' + (e.race.tbc ? 'TENTATIVE' : 'CONFIRMED'));
    if (alarmMin > 0) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(title), `TRIGGER:-PT${alarmMin}M`, 'END:VALARM');
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}

fs.mkdirSync('site/calendars', { recursive: true });
for (const f of fs.readdirSync('site/calendars')) if (f.endsWith('.ics')) fs.unlinkSync('site/calendars/' + f);
for (const v of Object.keys(VARIANTS)) for (const a of ALARMS) {
  fs.writeFileSync(`site/calendars/f1-${YEAR}-${v}-a${a}.ics`, buildICS(v, a));
}

const counts = Object.fromEntries(Object.keys(VARIANTS).map((v) => [v, sessionsFor(v).length]));
const pub = {
  year: YEAR, version: meta.version, updatedAt: meta.updatedAt, counts,
  races: races.map((r) => ({ round: r.round, name: r.name, city: r.city, gp: r.sessions.gp, sprint: Boolean(r.sessions.sprint), tbc: r.tbc })),
};
fs.writeFileSync('site/data.js', 'window.F1 = ' + JSON.stringify(pub) + ';\n');
console.log(`Готово: ${races.length} этапов, файлов календарей: ${Object.keys(VARIANTS).length * ALARMS.length}, события: ${JSON.stringify(counts)}`);

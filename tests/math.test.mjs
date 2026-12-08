// node tests/math.test.mjs : пересчитывает ответы генератора независимо (свой парсер, точные дроби)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const MATH = require('../js/math.js');
const BANKS = require('../js/banks.js');

// --- точная арифметика на дробях ---
const g = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const k = g(n, d); return [n / k, d / k]; };
const add = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const div = (a, b) => { if (b[0] === 0) throw new Error('div0'); return Q(a[0] * b[1], a[1] * b[0]); };
const eq = (a, b) => a[0] === b[0] && a[1] === b[1];
const parseAns = s => { s = String(s).replace('%', '').replace('−', '-'); const m = s.match(/^(-?\d+)\/(\d+)$/); if (m) return Q(+m[1], +m[2]); if (!/^-?\d+$/.test(s)) throw new Error('bad answer ' + s); return Q(+s); };

// --- парсер выражений: + − · × : ÷ / скобки, "от", "%", x и неявное умножение ---
function evalExpr(src, x) {
  let s = src.replace(/−/g, '-').replace(/[·×]/g, '*').replace(/[:÷]/g, '%DIV%').replace(/\s+(от|of)\s+/g, ' * ').replace(/(\d+)%/g, '($1/100)');
  s = s.replace(/%DIV%/g, '#');
  const toks = s.match(/\d+|[x()+\-*#/]/g); let i = 0;
  // неявное умножение: 3x, 3(, )(
  const t2 = []; toks.forEach((t, k) => { const p = t2[t2.length - 1]; if (p && (/\d|x|\)/.test(p)) && (t === 'x' || t === '(')) t2.push('*'); t2.push(t); });
  const T = t2;
  const peek = () => T[i], next = () => T[i++];
  function prim() { const t = next(); if (t === '(') { const v = e(); next(); return v; } if (t === '-') return sub(Q(0), prim()); if (t === 'x') return x; return Q(+t); }
  // "/" между числами = дробь (сильнее всего), "#" = деление
  function frac() { let v = prim(); while (peek() === '/') { next(); v = div(v, prim()); } return v; }
  function term() { let v = frac(); while (peek() === '*' || peek() === '#') { const o = next(), r = frac(); v = o === '*' ? mul(v, r) : div(v, r); } return v; }
  function e() { let v = term(); while (peek() === '+' || peek() === '-') { const o = next(), r = term(); v = o === '+' ? add(v, r) : sub(v, r); } return v; }
  const v = e(); if (i !== T.length) throw new Error('parse ' + src); return v;
}

function check(p, topic, lvl) {
  const A = parseAns(p.a);
  let ok;
  if (p.kind === 'expr') ok = eq(evalExpr(p.q), A);
  else if (p.kind === 'eq') {
    const [L, R] = p.q.split('=');
    const f = x => sub(evalExpr(L, x), evalExpr(R, x));
    const f0 = f(Q(0)), f1 = f(Q(1)), k = sub(f1, f0);
    if (k[0] === 0) throw new Error('no unique solution ' + p.q);
    ok = eq(div(sub(Q(0), f0), k), A) && eq(f(A), Q(0));
  } else {
    let m;
    if ((m = p.q.match(/(?:Цена|Price) (\d+).*?(скидка|наценка|discount|raised) (\d+)%/))) {
      const price = Q(+m[1]), pc = Q(+m[3], 100), d = mul(price, pc);
      ok = eq(/скидка|discount/.test(m[2]) ? sub(price, d) : add(price, d), A);
    } else if ((m = p.q.match(/составляет (\d+) от (\d+)/)) || (m = p.q.match(/of (\d+) is (\d+)/))) {
      const part = /of/.test(m[0]) ? +m[2] : +m[1], whole = /of/.test(m[0]) ? +m[1] : +m[2];
      ok = eq(mul(Q(part, whole), Q(100)), A) && /%$/.test(p.a);
    } else throw new Error('unknown text ' + p.q);
  }
  if (!ok) throw new Error(`WRONG ${topic}/${lvl}: ${p.q} -> ${p.a}`);
  // дистракторы: минимум 4, уникальны, не равны ответу
  if (!Array.isArray(p.wrong) || p.wrong.length < 4) throw new Error('few wrong ' + p.q + ' ' + p.wrong);
  const seen = [A];
  for (const w of p.wrong) { const W = parseAns(w); if (seen.some(s => eq(s, W))) throw new Error(`dup/equal wrong ${p.q}: ${p.a} vs ${p.wrong}`); seen.push(W); }
  if (!p.hint || !p.explain) throw new Error('no hint/explain ' + p.q);
  if (/[—–]/.test(p.q + p.hint + p.explain)) throw new Error('dash in text ' + p.q);
  if (/NaN|undefined|Infinity/.test(p.q + p.explain + p.a + p.wrong)) throw new Error('bad text ' + p.q + ' | ' + p.explain);
  // ответы без отрицательных чисел вне уравнений
  if (p.kind !== 'eq' && A[0] < 0) throw new Error('negative ' + p.q);
  return Math.abs(A[0] / A[1]);
}

let n = 0;
const N = +(process.argv[2] || 3000);
for (const topic of MATH.TOPICS) for (const lvl of [0, 1, 2]) for (const lang of ['ru', 'en']) {
  let max = 0;
  for (let i = 0; i < N; i++) { const p = MATH.make(topic, lvl, lang); max = Math.max(max, check(p, topic, lvl)); n++; }
  if (lang === 'ru') console.log(topic.padEnd(10), lvl, 'max|ans|=', max);
}
// уровни сложности растут: средний модуль ответа
for (const topic of ['add', 'sub', 'mul', 'div']) {
  const avg = l => { let s = 0; for (let i = 0; i < 500; i++) s += MATH.make(topic, l, 'ru').q.match(/\d+/g).reduce((x, y) => x + +y, 0); return s / 500; };
  const [a, b, c] = [0, 1, 2].map(avg); if (!(a < b && b < c)) throw new Error('difficulty not increasing ' + topic + ' ' + [a, b, c]);
}
// банк «по программе класса»: ответ не среди своих неверных
let bn = 0;
const norm = v => String(v).replace(/[−]/g, '-').replace(',', '.');
for (const g of Object.keys(BANKS)) for (const L of BANKS[g]) for (const t of L.tasks) {
  bn++; if (t.a == null) throw new Error('bank no answer'); if ((t.wrong || []).some(w => norm(w) === norm(t.a))) throw new Error('bank wrong==answer ' + (t.q || t.t));
  if (/[—]/.test((t.q || '') + (t.t || '') + t.hint)) throw new Error('em dash in bank ' + (t.q || t.t));
}
console.log(`OK: ${n} generated problems verified, ${bn} bank tasks checked`);

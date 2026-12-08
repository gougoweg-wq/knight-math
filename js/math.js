/* Ход конём: генератор примеров.
   KM_MATH.make(topic, level, lang) -> {kind:'expr'|'eq'|'text', q, a, wrong:[...], hint, explain, topic}
   topic: add sub mul div mixed fractions percent equations; level: 0 лёгкий, 1 средний, 2 сложный.
   Ответ a: строка в каноническом виде: "56", "-3", "3/4", "25%". Работает в браузере и в node. */
(function (root) {
  'use strict';
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  function fr(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : n + '/' + d; }
  const val = s => { s = String(s).replace('%', ''); const m = s.match(/^(-?\d+)\/(\d+)$/); return m ? +m[1] / +m[2] : +s; };
  const M = s => String(s).replace(/-/g, '−');            // красивый минус
  const OP = { ru: { mul: '·', div: ':' }, en: { mul: '×', div: '÷' } };
  const T = {
    ru: {
      hAdd: 'Сложи по разрядам: сначала единицы, потом десятки. Перешёл через 10, добавь 1 к десяткам.',
      hSub: 'Проверь сложением: ответ плюс вычитаемое даёт уменьшаемое.',
      hMul: 'Разбей множитель: 7 · 14 = 7 · 10 + 7 · 4.',
      hDiv: 'Найди число, которое при умножении на делитель даёт делимое.',
      hOrd: 'Сначала умножение и деление, потом сложение и вычитание.',
      hFr: 'Приведи дроби к общему знаменателю, потом сложи или вычти числители. Ответ сократи.',
      hFrMul: 'Числитель на числитель, знаменатель на знаменатель, потом сократи.',
      hFrOf: 'Раздели число на знаменатель и умножь на числитель.',
      hPct: '1% это сотая часть. 10% это десятая, 25% четверть, 50% половина.',
      hPctWhat: 'Раздели часть на целое и умножи на 100.',
      hEq: 'Делай одно и то же с обеими частями: убери число, потом раздели на коэффициент.',
      of: 'от', price: (p, s, up) => `Цена ${p} ₽, ${up ? 'наценка' : 'скидка'} ${s}%. Какая новая цена?`,
      what: (a, b) => `Сколько процентов составляет ${a} от ${b}?`
    },
    en: {
      hAdd: 'Add place by place: ones first, then tens. If ones pass 10, carry 1.',
      hSub: 'Check by adding: answer plus the number you took away gives the start.',
      hMul: 'Split it: 7 × 14 = 7 × 10 + 7 × 4.',
      hDiv: 'Which number times the divisor gives the dividend?',
      hOrd: 'Multiply and divide first, then add and subtract.',
      hFr: 'Use a common denominator, then add or subtract the tops. Simplify.',
      hFrMul: 'Top times top, bottom times bottom, then simplify.',
      hFrOf: 'Divide by the bottom number, multiply by the top.',
      hPct: '1% is one hundredth. 10% is a tenth, 25% a quarter, 50% a half.',
      hPctWhat: 'Divide the part by the whole and multiply by 100.',
      hEq: 'Do the same to both sides: remove the number, then divide by the coefficient.',
      of: 'of', price: (p, s, up) => `Price ${p}, ${up ? 'raised' : 'discount'} ${s}%. New price?`,
      what: (a, b) => `What percent of ${b} is ${a}?`
    }
  };

  // дополняет список ошибок до n уникальных, не равных ответу по значению
  function fillWrong(a, cand, n, allowNeg) {
    const out = [], av = val(a), pct = /%$/.test(a);
    const push = w => {
      if (w == null) return; w = String(w);
      if (pct && !/%$/.test(w)) w += '%';
      const v = val(w);
      if (!Number.isFinite(v) || Math.abs(v - av) < 1e-9) return;
      if (!allowNeg && v < 0) return;
      if (!/\//.test(a) && !Number.isInteger(v)) return;
      if (out.some(x => Math.abs(val(x) - v) < 1e-9)) return;
      out.push(w);
    };
    cand.forEach(push);
    const base = Math.round(av), steps = [1, -1, 10, -10, 2, -2, 5, -5, 3, 20, 4, -3, 11, -11];
    if (/\//.test(a)) { const [p, q] = a.split('/').map(Number); [[p + 1, q], [p - 1, q], [p, q + 1], [q, p], [p + 2, q], [p, q * 2 + 1]].forEach(([x, y]) => y > 0 && x !== 0 && push(fr(x, y))); }
    for (const s of steps) { if (out.length >= n) break; push((base + s) + (pct ? '%' : '')); }
    let g = 0; while (out.length < n && g++ < 200) push(base + R(-25, 25) + (pct ? '%' : ''));
    return out.slice(0, n);
  }

  function addEx(x, y, a) {
    if (y < 10) { const k = 10 - x % 10; return k < y && k < 10 ? `${x} + ${k} = ${x + k}, ${x + k} + ${y - k} = ${a}` : `${x} + ${y} = ${a}`; }
    return y % 10 ? `${x} + ${y - y % 10} = ${x + y - y % 10}, ${x + y - y % 10} + ${y % 10} = ${a}` : `${x} + ${y} = ${a}`;
  }
  function arith(t, l, L) {
    const o = OP[L.id];
    if (t === 'add') {
      let x, y;
      if (l === 0) { x = R(12, 89); y = R(3, 9); } else if (l === 1) { x = R(15, 89); y = R(12, 99 - 0); } else { x = R(120, 899); y = R(105, 899); }
      const a = x + y;
      return { kind: 'expr', q: `${x} + ${y}`, a: String(a), wrong: fillWrong(String(a), [a - 10, a + 10, a + 1, a - 1, Number(String(a).split('').reverse().join(''))], 5), hint: L.hAdd, explain: addEx(x, y, a) };
    }
    if (t === 'sub') {
      let x, y;
      if (l === 0) { x = R(20, 99); y = R(3, 9); } else if (l === 1) { x = R(40, 99); y = R(12, x - 8); } else { x = R(300, 999); y = R(105, x - 50); }
      const a = x - y;
      return { kind: 'expr', q: `${x} − ${y}`, a: String(a), wrong: fillWrong(String(a), [a + 10, a - 10, a + 1, x + y, a - 1], 5), hint: L.hSub, explain: `${x} − ${y} = ${a}, ${L.id === 'ru' ? 'проверка' : 'check'}: ${a} + ${y} = ${x}` };
    }
    if (t === 'mul') {
      let x, y;
      if (l === 0) { x = R(2, 5); y = R(2, 10); } else if (l === 1) { x = R(3, 9); y = R(3, 10); } else { x = R(12, 49); if (x % 10 === 0) x++; y = R(3, 9); }
      if (Math.random() < .5 && l < 2) [x, y] = [y, x];
      const a = x * y;
      const ex = l === 2 ? `${x} ${o.mul} ${y} = ${x - x % 10} ${o.mul} ${y} + ${x % 10} ${o.mul} ${y} = ${(x - x % 10) * y} + ${(x % 10) * y} = ${a}` : `${x} ${o.mul} ${y} = ${a}`;
      return { kind: 'expr', q: `${x} ${o.mul} ${y}`, a: String(a), wrong: fillWrong(String(a), [x * (y + 1), x * (y - 1), (x + 1) * y, x + y, a + 10], 5), hint: L.hMul, explain: ex };
    }
    if (t === 'div') {
      let d, a;
      if (l === 0) { d = R(2, 5); a = R(2, 10); } else if (l === 1) { d = R(3, 9); a = R(3, 10); } else { d = R(3, 9); a = R(12, 30); }
      const x = d * a;
      return { kind: 'expr', q: `${x} ${o.div} ${d}`, a: String(a), wrong: fillWrong(String(a), [a + 1, a - 1, a + 2, x - d, a * 10], 5), hint: L.hDiv, explain: `${d} ${o.mul} ${a} = ${x}, ${L.id === 'ru' ? 'значит' : 'so'} ${x} ${o.div} ${d} = ${a}` };
    }
  }

  function order(l, L) { // порядок действий (сложный уровень смешанного)
    const o = OP[L.id], b = R(3, 9), c = R(3, 9), x = R(5, 40);
    if (Math.random() < .5) { const a = x + b * c; return { kind: 'expr', q: `${x} + ${b} ${o.mul} ${c}`, a: String(a), wrong: fillWrong(String(a), [(x + b) * c, a + 1, a - 10], 5), hint: L.hOrd, explain: `${b} ${o.mul} ${c} = ${b * c}, ${x} + ${b * c} = ${a}` }; }
    const big = x + b * c, a = big - b * c; // (big) − b·c = x
    return { kind: 'expr', q: `${big} − ${b} ${o.mul} ${c}`, a: String(a), wrong: fillWrong(String(a), [(big - b) * c, a + 1, a + 10], 5), hint: L.hOrd, explain: `${b} ${o.mul} ${c} = ${b * c}, ${big} − ${b * c} = ${a}` };
  }

  function fractions(l, L) {
    const o = OP[L.id];
    const kind = l === 0 ? pick(['same', 'same', 'of']) : l === 1 ? pick(['mult', 'mult', 'of']) : pick(['any', 'any', 'mul']);
    if (kind === 'of') {
      const d = l === 0 ? R(2, 5) : R(3, 8), n = l === 0 ? 1 : R(2, d - 1), k = R(2, l === 0 ? 10 : 12), whole = d * k, a = n * k;
      return { kind: 'expr', q: `${n}/${d} ${L.of} ${whole}`, a: String(a), wrong: fillWrong(String(a), [k, whole - a, a + n, whole / n | 0], 5), hint: L.hFrOf, explain: `${whole} : ${d} = ${k}, ${k} ${o.mul} ${n} = ${a}`.replace(':', o.div) };
    }
    let p, q, r, s, op = Math.random() < .55 ? '+' : '-';
    if (kind === 'same') { q = R(4, 12); s = q; if (op === '+') { p = R(1, q - 2); r = R(1, q - 1 - p); } else { p = R(2, q - 1); r = R(1, p - 1); } }
    else if (kind === 'mult') { q = R(2, 6); const m = R(2, 3); s = q * m; p = R(1, q - 1); while (gcd(p, q) > 1) p--; r = R(1, s - 1); while (gcd(r, s) > 1) r--; }
    else if (kind === 'any') { q = R(2, 6); s = R(2, 7); while (s === q || gcd(q, s) === Math.min(q, s)) s = R(2, 7); p = R(1, q - 1); while (gcd(p, q) > 1) p--; r = R(1, s - 1); while (gcd(r, s) > 1) r--; }
    else { q = R(2, 7); s = R(2, 9); p = R(1, q + 2); r = R(1, s - 1); const a = fr(p * r, q * s); return { kind: 'expr', q: `${p}/${q} ${o.mul} ${r}/${s}`, a, wrong: fillWrong(a, [fr(p * s, q * r), fr(p + r, q + s), fr(p * r, q + s)], 5), hint: L.hFrMul, explain: `${p}/${q} ${o.mul} ${r}/${s} = ${p * r}/${q * s} = ${a}` }; }
    if (op === '-' && p * s < r * q) [p, q, r, s] = [r, s, p, q];
    if (op === '-' && p * s === r * q) op = '+';
    const num = op === '+' ? p * s + r * q : p * s - r * q, den = q * s, a = fr(num, den);
    const lcd = q * s / gcd(q, s), n1 = p * lcd / q, n2 = r * lcd / s;
    const sg = op === '+' ? '+' : '−';
    return { kind: 'expr', q: `${p}/${q} ${sg} ${r}/${s}`, a, wrong: fillWrong(a, [fr(op === '+' ? p + r : Math.abs(p - r) || 1, q + s), fr(op === '+' ? n1 + n2 + 1 : n1 - n2 + 1, lcd), fr(num + 1, den)], 5),
      hint: L.hFr, explain: `${p}/${q} ${sg} ${r}/${s} = ` + (q === s ? '' : `${n1}/${lcd} ${sg} ${n2}/${lcd} = `) + `${op === '+' ? n1 + n2 : n1 - n2}/${lcd}` + (fr(op === '+' ? n1 + n2 : n1 - n2, lcd) !== `${op === '+' ? n1 + n2 : n1 - n2}/${lcd}` ? ` = ${a}` : '') };
  }

  function percent(l, L) {
    if (l === 0) {
      const pc = pick([10, 50, 25, 20]), base = (100 / gcd(100, pc)) * R(1, 12), a = base * pc / 100;
      return { kind: 'expr', q: `${pc}% ${L.of} ${base}`, a: String(a), wrong: fillWrong(String(a), [base - a, a * 10, pc, a + 10], 5), hint: L.hPct, explain: `${pc}% = 1/${100 / pc}, ${base} : ${100 / pc} = ${a}`.replace(':', OP[L.id].div) };
    }
    if (l === 1) {
      if (Math.random() < .6) {
        const pc = pick([5, 15, 30, 40, 60, 75, 35, 45, 80]), step = 100 / gcd(100, pc), base = step * R(1, Math.max(1, Math.floor(400 / step))), a = base * pc / 100;
        return { kind: 'expr', q: `${pc}% ${L.of} ${base}`, a: String(a), wrong: fillWrong(String(a), [base - a, a * 10, a / 10, pc], 5), hint: L.hPct, explain: `1% ${L.of} ${base} = ${base / 100}, ${base / 100} ${OP[L.id].mul} ${pc} = ${a}`.replace(/\./g, L.id === 'ru' ? ',' : '.') };
      }
      const pc = pick([10, 20, 25, 50, 75, 40, 5]), whole = (100 / gcd(100, pc)) * R(1, 10), part = whole * pc / 100;
      return { kind: 'text', q: L.what(part, whole), a: pc + '%', wrong: fillWrong(pc + '%', [(100 - pc) + '%', part + '%', (pc * 2) + '%', Math.round(whole / part) + '%'], 5), hint: L.hPctWhat, explain: `${part} : ${whole} = ${part / whole}, ${part / whole} ${OP[L.id].mul} 100 = ${pc}%`.replace(':', OP[L.id].div).replace(/(\d)\.(\d)/g, L.id === 'ru' ? '$1,$2' : '$1.$2') };
    }
    const up = Math.random() < .4, pc = pick([10, 15, 20, 25, 30, 40, 5, 12]), step = 100 / gcd(100, pc), price = step * R(Math.ceil(80 / step), Math.floor(2000 / step)), d = price * pc / 100, a = up ? price + d : price - d;
    return { kind: 'text', q: L.price(price, pc, up), a: String(a), wrong: fillWrong(String(a), [up ? price - d : price + d, d, price - pc, a + 10], 5), hint: L.hPct, explain: `${pc}% ${L.of} ${price} = ${d}, ${price} ${up ? '+' : '−'} ${d} = ${a}` };
  }

  function equations(l, L) {
    const o = OP[L.id], xs = L.id === 'ru' ? 'x' : 'x';
    if (l === 0) {
      const x = R(2, 20), k = pick(['+', '-', '*']);
      if (k === '+') { const b = R(3, 30), c = x + b; return { kind: 'eq', q: `${xs} + ${b} = ${c}`, a: String(x), wrong: fillWrong(String(x), [c + b, x + 1, x - 1, c], 5), hint: L.hEq, explain: `${xs} = ${c} − ${b} = ${x}` }; }
      if (k === '-') { const b = R(3, 30), c = x; const xx = c + b; return { kind: 'eq', q: `${xs} − ${b} = ${c}`, a: String(xx), wrong: fillWrong(String(xx), [c - b, xx + 1, xx - 10, c], 5, false), hint: L.hEq, explain: `${xs} = ${c} + ${b} = ${xx}` }; }
      const a = R(2, 9), xx = R(2, 12), c = a * xx; return { kind: 'eq', q: `${a}${xs} = ${c}`, a: String(xx), wrong: fillWrong(String(xx), [c - a, c * a, xx + 1, xx - 1], 5), hint: L.hEq, explain: `${xs} = ${c} ${o.div} ${a} = ${xx}` };
    }
    if (l === 1) {
      const a = R(2, 9), x = R(1, 12), b = R(1, 25), plus = Math.random() < .5, c = plus ? a * x + b : a * x - b;
      return { kind: 'eq', q: `${a}${xs} ${plus ? '+' : '−'} ${b} = ${M(c)}`, a: String(x), wrong: fillWrong(String(x), [plus ? (c + b) / a : (c - b) / a, x + 1, x - 1, plus ? c - b : c + b].map(v => Number.isInteger(v) ? v : null), 5),
        hint: L.hEq, explain: `${a}${xs} = ${M(c)} ${plus ? '−' : '+'} ${b} = ${M(plus ? c - b : c + b)}, ${xs} = ${M(plus ? c - b : c + b)} ${o.div} ${a} = ${x}` };
    }
    const x = R(-9, 12) || 3;
    if (Math.random() < .55) {
      const a = R(3, 9), c = R(1, a - 1), b = R(-20, 20) || 4, d = (a - c) * x + b;
      const sb = v => v < 0 ? `− ${-v}` : `+ ${v}`;
      return { kind: 'eq', q: `${a}${xs} ${sb(b)} = ${c}${xs} ${sb(d)}`.replace(/^1x/, 'x').replace(/ 1x/, ' x'), a: String(x), wrong: fillWrong(String(x), [-x, x + 1, x - 1, (d + b) / (a - c)].map(v => Number.isInteger(v) ? v : null), 5, true),
        hint: L.hEq, explain: `${a - c}${xs} = ${M(d)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${M(d - b)}, ${xs} = ${M(x)}` };
    }
    const a = R(2, 6), b = R(-6, 9) || 2, c = a * (x + b);
    return { kind: 'eq', q: `${a}(${xs} ${b < 0 ? '− ' + (-b) : '+ ' + b}) = ${M(c)}`, a: String(x), wrong: fillWrong(String(x), [-x, x + b, c / a, x + 1].map(v => Number.isInteger(v) ? v : null), 5, true),
      hint: L.hEq, explain: `${xs} ${b < 0 ? '− ' + (-b) : '+ ' + b} = ${M(c)} ${o.div} ${a} = ${M(c / a)}, ${xs} = ${M(x)}` };
  }

  function make(topic, level, lang) {
    const L = Object.assign({ id: lang === 'en' ? 'en' : 'ru' }, T[lang === 'en' ? 'en' : 'ru']);
    level = Math.max(0, Math.min(2, level | 0));
    let t = topic === 'mix' ? 'mixed' : topic, p;
    if (t === 'mixed') { t = level === 2 && Math.random() < .3 ? 'order' : pick(['add', 'sub', 'mul', 'div']); }
    if (t === 'order') p = order(level, L);
    else if (t === 'fractions') p = fractions(level, L);
    else if (t === 'percent') p = percent(level, L);
    else if (t === 'equations') p = equations(level, L);
    else p = arith(['add', 'sub', 'mul', 'div'].includes(t) ? t : 'add', level, L);
    p.topic = t; return p;
  }
  const api = { make, fr, val, TOPICS: ['add', 'sub', 'mul', 'div', 'mixed', 'fractions', 'percent', 'equations'] };
  root.KM_MATH = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* Ход конём. Турнир из 5 туров: доведи коня до чёрного короля и поставь мат.
   Каждый ход: на клетках, куда может прыгнуть конь, лежат фишки с ответами. Прыгнуть можно только на верный ответ.
   Верный ответ лежит на одной клетке, которая приближает к королю, и иногда ещё на одной (пешка или обход).
   Короткий путь = звезда, пешки = очки. Неверный ответ: разбор красным в бланке и новый пример. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const MATH = window.KM_MATH, BANKS = window.KM_BANKS;
  const N = 6, FILES = 'abcdef';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- параметры, язык, сохранение ---------- */
  const qs = new URLSearchParams(location.search);
  const LANG = qs.get('lang') === 'en' ? 'en' : 'ru';
  document.documentElement.lang = LANG;
  const TXT = {
    ru: {
      title: 'Ход конём', stamp: 'МАТ', menu: 'Меню', pause: 'Пауза', soundOn: 'Звук вкл', soundOff: 'Звук выкл',
      sheet: 'Бланк записи партии', topic: 'Тема', rank: 'Разряд', ranks: ['III', 'II', 'I'], rankLong: ['III разряд, лёгкий', 'II разряд, средний', 'I разряд, сложный'],
      tour: 'Тур', move: n => `Ход ${n}. Прыгай на клетку с ответом`, moves: 'Ходов', best: 'Лучший путь', err: 'Ошибок', pts: 'Очки', combo: 'Серия',
      hint: 'Подсказка', hintCut: 'Половина неверных ответов убрана с доски.', apply: 'Заявка на турнир', play: 'Играть', piece: 'Фигура', lockedAt: n => `от ${n}`,
      record: (s, m) => `Звёзд в этой теме: ${s} из ${m}`, gradeTopic: g => g === 0 ? 'По программе (дошк.)' : `По программе ${g} класса`,
      mate: 'Мат!', mateIn: (m, p) => `Мат за ${m} ${plural(m, 'ход', 'хода', 'ходов')}. Лучший путь: ${p}.`, mistakes: n => `Ошибок: ${n}.`,
      ptsLine: (p, t) => `Очки за тур: ${p}. Всего: ${t}.`, next: 'Следующий тур', again: 'Переиграть', newT: 'Новый турнир',
      tourneyDone: 'Турнир сыгран', tourneyLine: (s) => `Звёзд за турнир: ${s} из 15.`, unlocked: n => `Новая фигура: ${n}!`,
      no: 'нет', why: 'Разбор', prev: 'Прошлый пример', resume: 'Продолжить', toMenu: 'В меню', knight: 'К', capture: 'пешка', capPts: 'Пешка взята',
      starsWhy: 'Звёзды: мат, не больше одной ошибки, путь не длиннее лучшего на 1 ход.',
      board: 'Доска', ans: (v, s) => `Ответ ${v}, клетка ${s}`, x: '?',
      skins: ['Самшит', 'Красный', 'Кость', 'Бронза'], askX: 'x = ?',
      topics: { add: 'Сложение', sub: 'Вычитание', mul: 'Умножение', div: 'Деление', mixed: 'Смешанное', fractions: 'Дроби', percent: 'Проценты', equations: 'Уравнения' }
    },
    en: {
      title: 'Knight Moves', stamp: 'MATE', menu: 'Menu', pause: 'Pause', soundOn: 'Sound on', soundOff: 'Sound off',
      sheet: 'Game score sheet', topic: 'Topic', rank: 'Level', ranks: ['Easy', 'Medium', 'Hard'], rankLong: ['Easy', 'Medium', 'Hard'],
      tour: 'Round', move: n => `Move ${n}. Jump to the right answer`, moves: 'Moves', best: 'Best path', err: 'Mistakes', pts: 'Points', combo: 'Streak',
      hint: 'Hint', hintCut: 'Half of the wrong answers are gone from the board.', apply: 'Tournament entry', play: 'Play', piece: 'Piece', lockedAt: n => `at ${n}`,
      record: (s, m) => `Stars in this topic: ${s} of ${m}`, gradeTopic: g => g === 0 ? 'School plan (pre-K)' : `School plan, grade ${g}`,
      mate: 'Checkmate!', mateIn: (m, p) => `Mate in ${m} moves. Best path: ${p}.`, mistakes: n => `Mistakes: ${n}.`,
      ptsLine: (p, t) => `Round points: ${p}. Total: ${t}.`, next: 'Next round', again: 'Replay', newT: 'New tournament',
      tourneyDone: 'Tournament complete', tourneyLine: (s) => `Tournament stars: ${s} of 15.`, unlocked: n => `New piece: ${n}!`,
      no: 'no', why: 'Why', prev: 'Last one', resume: 'Resume', toMenu: 'Menu', knight: 'N', capture: 'pawn', capPts: 'Pawn taken',
      starsWhy: 'Stars: checkmate, at most one mistake, path at most 1 move longer than best.',
      board: 'Board', ans: (v, s) => `Answer ${v}, square ${s}`, x: '?',
      skins: ['Boxwood', 'Red', 'Bone', 'Bronze'], askX: 'x = ?',
      topics: { add: 'Addition', sub: 'Subtraction', mul: 'Multiplication', div: 'Division', mixed: 'Mixed', fractions: 'Fractions', percent: 'Percent', equations: 'Equations' }
    }
  }[LANG];
  function plural(n, a, b, c) { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }
  const TOPIC_IDS = ['grade', 'add', 'sub', 'mul', 'div', 'mixed', 'fractions', 'percent', 'equations'];
  const LEVEL_IDS = ['easy', 'medium', 'hard'];
  const SKINS = [ // [светлый, тень, линия, резьба], звёзд для открытия
    { c: ['#f4e2b8', '#c8955a', '#4a2c14', '#8a5a2b'], need: 0 },
    { c: ['#e0866a', '#8e2f1d', '#3a120a', '#6e2414'], need: 6 },
    { c: ['#fbf7ec', '#cfc3a6', '#5a5040', '#9d927a'], need: 15 },
    { c: ['#f0c66e', '#9a6418', '#3d2604', '#7a4c0c'], need: 30 }
  ];

  function resolveGrade(raw) { if (raw == null || raw === '') return 6; const n = Number(raw); if (!Number.isFinite(n)) return 6; if (n === 0 || n === 12) return 0; if (n >= 1 && n <= 11) return n; return 6; }
  const GRADE = resolveGrade(qs.get('grade') ?? qs.get('class'));

  const store = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem('knight-math-v2') || '{}') || {}; } catch (e) { d = {}; }
    return { d, save() { try { localStorage.setItem('knight-math-v2', JSON.stringify(d)); } catch (e) { } } }; })();
  const S = store.d; S.stars = S.stars || {}; S.pts = S.pts || 0;
  let topic = TOPIC_IDS.includes(S.topic) ? S.topic : 'grade';
  let diff = [0, 1, 2].includes(S.diff) ? S.diff : 1;
  let skin = Math.min(3, S.skin | 0);
  let muted = S.sound !== 1;
  const totalStars = () => Object.values(S.stars).reduce((a, b) => a + b, 0);

  /* ---------- форматирование ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = v => { let s = typeof v === 'number' ? String(v) : String(v); if (LANG === 'ru' && typeof v === 'number') s = s.replace('.', ','); return s.replace(/-/g, '−'); };
  const fracHTML = s => esc(s).replace(/(\d+)\/(\d+)/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
  const norm = s => String(s).replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/,/g, '.');
  function num(s) { const t = norm(s).replace('%', ''); const m = t.match(/^(-)?(\d+)\/(\d+)$/); if (m) return (m[1] ? -1 : 1) * m[2] / m[3]; return Number(t); }
  function sameAns(x, y) { if (norm(x) === norm(y)) return true; const a = num(x), b = num(y); return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-9 && /%/.test(String(x)) === /%/.test(String(y)); }
  const sqName = i => FILES[i % N] + (N - Math.floor(i / N));

  /* ---------- задачи ---------- */
  const EN_GRADE = [[['add', 0], ['sub', 0]], [['add', 0], ['sub', 0]], [['add', 1], ['sub', 1]], [['mul', 0], ['div', 0]], [['mul', 1], ['div', 1]], [['fractions', 0], ['percent', 0]],
    [['fractions', 1], ['percent', 1]], [['equations', 0], ['percent', 1]], [['equations', 1], ['fractions', 2]], [['equations', 1], ['percent', 2]], [['equations', 2], ['percent', 2]], [['equations', 2], ['fractions', 2]]];
  let bankQueue = [];
  function bankChoices(t) {
    const s = [], add = v => { if (v == null || s.some(x => sameAns(x, v))) return; s.push(v); };
    add(t.a); (t.wrong || []).forEach(add);
    if (typeof t.a === 'number') [1, -1, 10, 2, -10, 5, -2].forEach(d => add(t.a + d));
    return s.slice(1, 6);
  }
  function getProblem() {
    if (topic === 'grade') {
      const g = Math.max(0, Math.min(11, GRADE + diff - 1));
      if (LANG === 'ru' && BANKS[g]) {
        if (!bankQueue.length) bankQueue = shuffle(BANKS[g][tour % BANKS[g].length].tasks.slice());
        const t = bankQueue.pop(), q = t.q || t.t;
        return { bank: true, kind: t.t || /[а-яё?a-z]/i.test(q) ? 'text' : 'expr', q, a: t.a, wrong: bankChoices(t), hint: t.hint, explain: `${q.replace(/[.?]\s*$/, '')}${t.q && !/\?/.test(t.q) ? ' = ' + fmt(t.a) : ': ' + fmt(t.a)}. ${t.hint}` };
      }
      const [tp, lv] = pick(EN_GRADE[g]); return MATH.make(tp, lv, LANG);
    }
    const lvl = Math.min(2, diff + (tour >= 3 && diff < 2 && Math.random() < .35 ? 1 : 0));
    return MATH.make(topic, lvl, LANG);
  }

  /* ---------- доска ---------- */
  const MV = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const NB = Array.from({ length: N * N }, (_, i) => { const r = Math.floor(i / N), c = i % N; return MV.map(([a, b]) => [r + a, c + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < N && y < N).map(([x, y]) => x * N + y); });
  function bfs(t) { const d = new Array(N * N).fill(-1); d[t] = 0; const q = [t]; for (let h = 0; h < q.length; h++) for (const n of NB[q[h]]) if (d[n] < 0) { d[n] = d[q[h]] + 1; q.push(n); } return d; }
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const PARS = [[2, 2, 3, 3, 4], [2, 3, 3, 4, 4], [3, 3, 4, 4, 4]];

  let tour = 0, pos = 0, king = 0, pawns = new Set(), dist = [], par = 0, moves = 0, mistakes = 0, correct = 0, streak = 0, tourPts = 0, prob = null, tokens = {}, busy = false, done = false, hintUsed = false;
  let mode = 'menu', paused = false, routeD = '';
  const tourStars = [0, 0, 0, 0, 0];
  const keyFor = (t, d, i) => `${t}|${d}|${i}`;

  function setupBoard() {
    const target = PARS[diff][tour];
    for (let tries = 0; tries < 200; tries++) {
      pos = R(N * 3, N * N - 1); // старт в нижней половине
      const d = bfs(pos), cand = [];
      d.forEach((v, i) => { if (v === target) cand.push(i); });
      if (!cand.length) continue;
      king = pick(cand); break;
    }
    dist = bfs(king); par = dist[pos];
    pawns = new Set();
    const want = 2 + (tour >= 2 ? 1 : 0) + (tour >= 4 ? 1 : 0);
    const onRoute = [...Array(N * N).keys()].filter(i => i !== pos && i !== king && dist[i] > 0 && dist[i] < par + 1);
    shuffle(onRoute).slice(0, want).forEach(i => pawns.add(i));
    moves = 0; mistakes = 0; correct = 0; streak = 0; tourPts = 0; done = false; routeD = ''; bankQueue = [];
  }

  function deal() {
    prob = getProblem(); hintUsed = false;
    const legal = NB[pos].slice(), d = dist[pos];
    const closer = legal.filter(s => dist[s] === d - 1);
    const A = pick(closer);
    const others = shuffle(legal.filter(s => s !== A));
    let B = null;
    const pawnOpts = others.filter(s => pawns.has(s));
    if (pawnOpts.length && Math.random() < .75) B = pick(pawnOpts);
    else if (others.length >= 3 && Math.random() < .35) B = pick(others);
    const wrongs = shuffle((prob.wrong || []).slice());
    tokens = {}; tokens[A] = { v: prob.a, ok: true };
    if (B != null) tokens[B] = { v: prob.a, ok: true };
    // другие клетки, ведущие к королю, получают неверные фишки первыми: «ближе к королю» не подсказывает ответ
    const free = others.filter(s => s !== B).sort((x, y) => (dist[x] === d - 1 ? 0 : 1) - (dist[y] === d - 1 ? 0 : 1));
    const nWrong = Math.min(wrongs.length, free.length, B != null ? 4 : 5);
    // когда верный ответ лежит на двух клетках, неверные тоже идут парами: повтор не выдаёт ответ
    const vals = [];
    if (B != null) { for (let k = 0; k < 2 && vals.length + 2 <= Math.min(free.length, 4) && k < wrongs.length; k++) vals.push(wrongs[k], wrongs[k]); for (let k = 2; vals.length < Math.min(free.length, 4) && k < wrongs.length; k++) vals.push(wrongs[k]); }
    else for (let i = 0; i < nWrong; i++) vals.push(wrongs[i]);
    shuffle(vals).forEach((v, i) => { tokens[free[i]] = { v, ok: false }; });
  }

  /* ---------- отрисовка доски (DOM поверх холста) ---------- */
  const grid = $('grid'), piecesEl = $('pieces'), knightEl = $('knight'), routeEl = $('route');
  const sqBtns = [];
  for (let i = 0; i < N * N; i++) { const b = el('button', 'sq'); b.type = 'button'; b.tabIndex = -1; b.dataset.i = i; b.addEventListener('click', () => onPick(i)); grid.append(b); sqBtns.push(b); }
  const posStyle = i => `translate(${(i % N) * 100}%,${Math.floor(i / N) * 100}%)`;
  function pieceEl(kind, i) { const p = el('div', 'pc'); p.dataset.i = i; p.style.transform = posStyle(i); p.innerHTML = `<svg viewBox="0 0 100 130"><use href="#p-${kind}"/></svg>`; return p; }
  function drawPieces() {
    piecesEl.replaceChildren(); piecesEl.append(pieceEl('king', king)); pawns.forEach(i => piecesEl.append(pieceEl('pawn', i)));
    knightEl.style.transform = posStyle(pos);
  }
  function drawTokens(animate) {
    piecesEl.querySelectorAll('.pc').forEach(p => p.classList.toggle('withtok', !done && !!tokens[p.dataset.i]));
    sqBtns.forEach((b, i) => {
      b.replaceChildren(); b.className = 'sq' + (pawns.has(i) || i === king ? ' haspiece' : ''); b.tabIndex = -1; b.removeAttribute('aria-label');
      const t = tokens[i]; if (!t || done) return;
      b.classList.add('opt'); b.tabIndex = 0;
      const s = fmt(t.v), len = s.replace(/<[^>]+>/g, '').length;
      const tok = el('span', 'tok' + (len >= 6 ? ' l6' : len >= 4 ? ' l4' : '')); tok.innerHTML = fracHTML(s);
      b.setAttribute('aria-label', TXT.ans(s, sqName(i))); b.append(tok);
      if (animate && !RM) tok.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .7 }, { transform: 'scale(1)' }], { duration: 320, delay: 40 * Object.keys(tokens).indexOf(String(i)), easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
  }
  function centerOf(i) { return [(i % N) * 100 + 50, Math.floor(i / N) * 100 + 50]; }
  function addRoute(a, b) {
    const [x1, y1] = centerOf(a), [x2, y2] = centerOf(b);
    const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
    const mid = dx > dy ? [x2, y1] : [x1, y2];
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', `M${x1} ${y1} L${mid[0]} ${mid[1]} L${x2} ${y2}`);
    routeEl.append(p);
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', x1); c.setAttribute('cy', y1); c.setAttribute('r', 7); routeEl.append(c);
    if (!RM) p.animate([{ strokeDashoffset: 300, opacity: 0 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 420, easing: 'ease-out' });
  }

  /* ---------- бланк ---------- */
  const sheet = $('sheet');
  const starSVG = on => `<svg viewBox="0 0 24 24" class="${on ? 'star-on' : 'star-off'}"><use href="#star"/></svg>`;
  function topicName(t) { return t === 'grade' ? TXT.gradeTopic(Math.max(0, Math.min(11, GRADE + diff - 1))) : TXT.topics[t]; }
  function unlockedTours() { let u = 0; while (u < 4 && (S.stars[keyFor(topic, diff, u)] || 0) > 0) u++; return u; }
  function toursHTML() {
    const u = Math.max(unlockedTours(), tour);
    return '<ol class="tours">' + [0, 1, 2, 3, 4].map(i => { const st = S.stars[keyFor(topic, diff, i)] || 0;
      return `<li><button class="tour" type="button" data-t="${i}" ${i > u ? 'disabled' : ''} aria-current="${i === tour && mode !== 'menu'}">${TXT.tour} ${i + 1}<span class="st">${[0, 1, 2].map(k => starSVG(k < st)).join('')}</span></button></li>`; }).join('') + '</ol>';
  }
  function probHTML(p) {
    if (p.kind === 'text') return `<p class="prob text">${fracHTML(p.q)}</p>`;
    if (p.kind === 'eq') return `<p class="prob">${fracHTML(p.q)}</p><div class="ask">${TXT.askX}</div>`;
    return `<p class="prob">${fracHTML(p.q)} = <span class="q">?</span></p>`;
  }
  function tally(n) { let s = ''; for (let i = 0; i < Math.min(n, 9); i++) s += (i % 5 === 4) ? '∕ ' : '|'; return s || '0'; }
  const moveLog = [];
  function renderPlay() {
    sheet.innerHTML = `<h2 class="sh-title">${TXT.sheet}</h2>
      <div class="sh-meta"><span class="lbl">${TXT.topic}</span><b class="hw">${esc(topicName(topic))}</b><span class="lbl">${TXT.rank}</span><b class="hw">${TXT.ranks[diff]}</b></div>
      ${toursHTML()}
      <div class="task"><div class="lbl" id="moveNo"></div><div id="prob"></div><div class="note" id="note" hidden></div></div>
      <div class="fields">
        <div><span class="lbl">${TXT.moves}</span><b class="hw" id="fMoves"></b></div>
        <div><span class="lbl">${TXT.err}</span><b class="hw" id="fErr"></b></div>
        <div><span class="lbl">${TXT.pts}</span><b class="hw" id="fPts"></b></div>
        <div><span class="lbl">${TXT.combo}</span><span class="combo"><b class="tally" id="fTally"></b><b class="x" id="fX"></b></span></div>
      </div>
      <ol class="moves" id="moves"></ol>
      <div class="sh-foot"><button class="pbtn" id="btnHint" type="button">${TXT.hint}</button><span class="lbl" style="text-transform:none;letter-spacing:0;font-weight:500;max-width:62%">${TXT.starsWhy}</span></div>
      <details class="rts-teacher-only" id="teacher"><summary>${LANG === 'ru' ? 'Для учителя' : 'For the teacher'}</summary><div id="report"></div></details>`;
    bindTours();
    $('btnHint').onclick = () => {
      hintUsed = true; $('btnHint').disabled = true;
      if (!prob.bank) { showNote(prob.hint, false); return; }
      // подсказки банка содержат сам ответ, поэтому вместо текста убираем половину неверных фишек
      const wrongVals = [...new Set(Object.values(tokens).filter(t => !t.ok).map(t => String(t.v)))];
      shuffle(wrongVals).slice(0, Math.ceil(wrongVals.length / 2)).forEach(v => { for (const k in tokens) if (!tokens[k].ok && String(tokens[k].v) === v) delete tokens[k]; });
      drawTokens(false); showNote(TXT.hintCut, false);
    };
    moveLog.forEach(li => $('moves').append(li));
    updateTask(); updateFields(false); report();
  }
  function bindTours() { sheet.querySelectorAll('.tour').forEach(b => b.onclick = () => { if (busy) return; tour = +b.dataset.t; startTour(); }); }
  function updateTask() {
    if (!$('prob')) return;
    $('moveNo').textContent = TXT.move(moves + 1);
    $('prob').innerHTML = probHTML(prob);
    if ($('btnHint')) $('btnHint').disabled = false;
  }
  function showNote(text, red) { const n = $('note'); if (!n) return; n.hidden = false; n.className = 'note' + (red ? ' red' : ''); n.innerHTML = fracHTML(text); }
  function updateFields(bumpKey) {
    if (!$('fMoves')) return;
    $('fMoves').textContent = `${moves} / ${par}`; $('fErr').textContent = mistakes; $('fPts').textContent = S.pts;
    $('fTally').textContent = tally(streak); const m = mult(); $('fX').textContent = m > 1 ? '×' + m : '';
    if (bumpKey && !RM) { const e = $(bumpKey); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
  }
  const mult = () => Math.min(3, 1 + Math.floor(streak / 3));
  function logMove(html, bad) {
    const li = el('li', 'new' + (bad ? ' bad' : '')); li.innerHTML = html; moveLog.push(li);
    if (moveLog.length > 9) moveLog.shift();
    const ol = $('moves'); if (ol) { ol.append(li); while (ol.children.length > 9) ol.firstChild.remove(); }
  }

  function renderMenu() {
    mode = 'menu';
    const ts = totalStars();
    const topicsHTML = TOPIC_IDS.map(t => `<button class="opt${t === 'grade' ? ' wide' : ''}" type="button" data-topic="${t}" aria-pressed="${t === topic}"><span class="box"></span>${esc(t === 'grade' ? TXT.gradeTopic(GRADE) : TXT.topics[t])}</button>`).join('');
    const diffHTML = [0, 1, 2].map(d => `<button class="opt wide" type="button" data-diff="${d}" aria-pressed="${d === diff}"><span class="box"></span>${TXT.rankLong[d]}</button>`).join('');
    const skinsHTML = SKINS.map((s, i) => `<button class="skin" type="button" data-skin="${i}" aria-pressed="${i === skin}" ${ts < s.need ? 'disabled' : ''} aria-label="${TXT.skins[i]}" style="--kn-a:${s.c[0]};--kn-b:${s.c[1]};--kn-line:${s.c[2]};--kn-mark:${s.c[3]}"><svg viewBox="0 0 100 130"><use href="#p-knight"/></svg><small>${ts < s.need ? '★ ' + TXT.lockedAt(s.need) : TXT.skins[i]}</small></button>`).join('');
    let mine = 0; for (let i = 0; i < 5; i++) mine += S.stars[keyFor(topic, diff, i)] || 0;
    sheet.innerHTML = `<h2 class="sh-title">${TXT.apply}</h2>
      <div class="form">
        <div class="lbl">${TXT.topic}</div><div class="opts" id="optTopic">${topicsHTML}</div>
        <div class="lbl">${TXT.rank}</div><div class="opts" id="optDiff" style="grid-template-columns:1fr">${diffHTML}</div>
        <div class="lbl">${TXT.piece}</div><div class="skins">${skinsHTML}</div>
        <div class="best">${TXT.record(mine, 15)}</div>
      </div>
      <div class="row" style="margin-top:auto;justify-content:space-between"><button class="stampbtn" id="btnPlay" type="button">${TXT.play}</button><span class="lbl" style="text-transform:none;letter-spacing:0;font-weight:500;max-width:52%">${TXT.starsWhy}</span></div>`;
    sheet.querySelectorAll('[data-topic]').forEach(b => b.onclick = () => { topic = b.dataset.topic; saveMenu(); renderMenu(); previewBoard(); });
    sheet.querySelectorAll('[data-diff]').forEach(b => b.onclick = () => { diff = +b.dataset.diff; saveMenu(); renderMenu(); previewBoard(); });
    sheet.querySelectorAll('[data-skin]').forEach(b => b.onclick = () => { skin = +b.dataset.skin; applySkin(); saveMenu(); renderMenu(); });
    $('btnPlay').onclick = () => { audio(); tour = Math.min(unlockedTours(), 4); startTour(); };
    $('btnPlay').focus({ preventScroll: true });
  }
  function saveMenu() { S.topic = topic; S.diff = diff; S.skin = skin; store.save(); }
  function applySkin() { const c = SKINS[skin].c; const r = document.documentElement.style; r.setProperty('--kn-a', c[0]); r.setProperty('--kn-b', c[1]); r.setProperty('--kn-line', c[2]); r.setProperty('--kn-mark', c[3]); }
  function previewBoard() { tour = 0; setupBoard(); tokens = {}; routeEl.replaceChildren(); $('stamp').hidden = true; drawPieces(); drawTokens(false); }

  /* ---------- игровой цикл ---------- */
  function startTour() {
    mode = 'play'; busy = false; moveLog.length = 0;
    setupBoard(); routeEl.replaceChildren(); $('stamp').hidden = true;
    deal(); drawPieces(); renderPlay(); drawTokens(true);
    if (!RM) knightEl.animate([{ transform: posStyle(pos) + ' translateY(-60%)', opacity: 0 }, { transform: posStyle(pos), opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    sClack(.8);
  }

  function onPick(i) {
    if (mode !== 'play' || busy || paused || done) return;
    const t = tokens[i]; if (!t) return;
    audio();
    const tok = sqBtns[i].querySelector('.tok');
    if (t.ok) {
      busy = true; correct++; streak++;
      const gain = 10 * mult(); tourPts += gain; S.pts += gain;
      tok.classList.add('hit'); sOk();
      const from = pos;
      setTimeout(() => jump(from, i, gain), RM ? 0 : 90); // хит-стоп
    } else {
      mistakes++; streak = 0; busy = true;
      tok.classList.add('bad'); sBad();
      if (!RM) { tok.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px) rotate(-8deg)' }, { transform: 'translateX(6px) rotate(6deg)' }, { transform: 'translateX(0)' }], { duration: 360 });
        knightEl.querySelector('svg').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0)' }], { duration: 420 }); }
      const ex = prob.kind === 'eq' ? `${prob.q}: ${prob.explain}` : (prob.explain || prob.hint);
      showNote(`${TXT.why}: ${ex}`, true);
      logMove(`<span class="n">${TXT.x}</span><span>${esc(fmt(t.v))}</span><span class="ex">${esc(ex)}</span>`, true);
      floatText(i, `${fmt(t.v)}? ${TXT.no}`, true);
      errLog.push({ q: prob.q, a: prob.a });
      updateFields('fErr'); report();
      setTimeout(() => { if (mode !== 'play') return; deal(); updateTask(); showNote(`${TXT.prev}: ${ex}`, true); drawTokens(true); busy = false; }, 1500);
    }
  }

  function jump(from, to, gain) {
    tokens = {}; drawTokens(false);
    const fx = from % N * 100, fy = Math.floor(from / N) * 100, tx = to % N * 100, ty = Math.floor(to / N) * 100;
    sJump();
    const finish = () => {
      pos = to; knightEl.style.transform = posStyle(pos); moves++;
      landFX(to);
      addRoute(from, to);
      let note = '', cap = false;
      if (pawns.has(to)) { cap = true; pawns.delete(to); tourPts += 25; S.pts += 25; capturePawn(to); note = ` +25`; }
      const mate = to === king;
      const sep = cap || mate ? 'x' : '-';
      const nota = `${TXT.knight}${sqName(from)}${sep}${sqName(to)}${mate ? '#' : ''}`;
      logMove(`<span class="n">${moves}.</span><span>${nota}</span><span class="ex">${esc(prob.kind === 'eq' ? 'x = ' + fmt(prob.a) : prob.kind === 'text' ? '= ' + fmt(prob.a) : prob.q + ' = ' + fmt(prob.a))}</span>`, false);
      floatText(to, `+${gain}${mult() > 1 ? ' ×' + mult() : ''}${note}`);
      if (mate) { mateFX(); return; }
      deal(); updateTask(); updateFields('fPts'); drawTokens(true); const n = $('note'); if (n) n.hidden = true; busy = false;
      report();
    };
    if (RM || !knightEl.animate) { finish(); return; }
    const fr = []; for (let k = 0; k <= 12; k++) { const t = k / 12, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; fr.push({ transform: `translate(${fx + (tx - fx) * e}%,${fy + (ty - fy) * e - Math.sin(Math.PI * t) * 70}%)` }); }
    const a = knightEl.animate(fr, { duration: 460 });
    knightEl.querySelector('svg').animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.12,.86)', offset: .08 }, { transform: 'scale(.9,1.15) rotate(-8deg)', offset: .3 }, { transform: 'scale(1,1) rotate(0)', offset: .85 }, { transform: 'scale(1.18,.82)', offset: .93 }, { transform: 'scale(1,1)' }], { duration: 560 });
    a.onfinish = finish;
  }

  function capturePawn(i) {
    const p = piecesEl.querySelector(`.pc[data-i="${i}"]`); if (!p) return;
    sClack(1.3);
    if (RM) { p.remove(); return; }
    const dir = (i % N) < 3 ? -1 : 1;
    p.animate([{ transform: posStyle(i) + ' rotate(0)', opacity: 1 }, { transform: posStyle(i) + ` translate(${dir * 60}%,-30%) rotate(${dir * 100}deg)`, opacity: 1, offset: .5 }, { transform: posStyle(i) + ` translate(${dir * 160}%,40%) rotate(${dir * 200}deg)`, opacity: 0 }], { duration: 650, easing: 'ease-in', fill: 'forwards' }).onfinish = () => p.remove();
  }

  function landFX(i) {
    sClack(1);
    const r = sqBtns[i].getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * .8, lowQ ? 8 : 18, WOOD);
    if (!RM) $('boardBox').animate([{ transform: 'translate(0,0)' }, { transform: 'translate(0,3px)' }, { transform: 'translate(-2px,-1px)' }, { transform: 'translate(0,0)' }], { duration: 180 });
  }

  function mateFX() {
    done = true; busy = true; tokens = {}; drawTokens(false);
    const kp = piecesEl.querySelector(`.pc[data-i="${king}"]`);
    if (kp && !RM) { const dir = (king % N) < 3 ? -1 : 1; kp.animate([{ transform: posStyle(king) + ' rotate(0)', opacity: 1 }, { transform: posStyle(king) + ` rotate(${-dir * 14}deg)`, opacity: 1, offset: .22 }, { transform: posStyle(king) + ` translate(${dir * 55}%,8%) rotate(${dir * 90}deg)`, opacity: 1, offset: .6 }, { transform: posStyle(king) + ` translate(${dir * 120}%,30%) rotate(${dir * 100}deg)`, opacity: 0 }], { duration: 900, easing: 'ease-in', fill: 'forwards' }); }
    else if (kp) kp.remove();
    const stars = 1 + (mistakes <= 1 ? 1 : 0) + (moves <= par + 1 ? 1 : 0);
    const bonus = 50 + (moves === par ? 30 : 0); tourPts += bonus; S.pts += bonus;
    const k = keyFor(topic, diff, tour), before = totalStars();
    S.stars[k] = Math.max(S.stars[k] || 0, stars); store.save();
    tourStars[tour] = stars;
    const unlocked = SKINS.findIndex(s => before < s.need && totalStars() >= s.need);
    postResult(stars);
    setTimeout(() => {
      const st = $('stamp'); st.hidden = false; st.textContent = TXT.stamp;
      if (!RM) st.animate([{ transform: 'translate(-50%,-50%) rotate(-9deg) scale(2.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(-9deg) scale(.94)', opacity: .9, offset: .7 }, { transform: 'translate(-50%,-50%) rotate(-9deg) scale(1)', opacity: .88 }], { duration: 380, easing: 'cubic-bezier(.7,0,.84,0)' });
      sThud(); shake(10);
      const r = $('boardBox').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2);
      renderResult(stars, unlocked);
      sWin();
    }, RM ? 0 : 520);
  }

  function renderResult(stars, unlocked) {
    const last = tour === 4;
    let tourneyStars = 0; for (let i = 0; i < 5; i++) tourneyStars += S.stars[keyFor(topic, diff, i)] || 0;
    sheet.innerHTML = `<h2 class="sh-title">${TXT.sheet}</h2>
      <div class="sh-meta"><span class="lbl">${TXT.topic}</span><b class="hw">${esc(topicName(topic))}</b><span class="lbl">${TXT.rank}</span><b class="hw">${TXT.ranks[diff]}</b></div>
      ${toursHTML()}
      <div class="result">
        <div class="big">1 : 0</div>
        <div class="bigstars" id="bigstars">${[0, 1, 2].map(i => starSVG(i < stars)).join('')}</div>
        <div class="hw">${TXT.mateIn(moves, par)} ${TXT.mistakes(mistakes)}</div>
        <div class="hw">${TXT.ptsLine(tourPts, S.pts)}</div>
        ${unlocked >= 0 ? `<div class="hw" style="color:var(--red)">${TXT.unlocked(TXT.skins[unlocked])}</div>` : ''}
        ${last ? `<div class="hw">${TXT.tourneyDone}. ${TXT.tourneyLine(tourneyStars)}</div>` : ''}
      </div>
      <div class="row">${last ? `<button class="stampbtn" id="btnNext" type="button">${TXT.newT}</button>` : `<button class="stampbtn" id="btnNext" type="button">${TXT.next}</button>`}<button class="pbtn" id="btnAgain" type="button">${TXT.again}</button></div>
      <details class="rts-teacher-only" id="teacher"><summary>${LANG === 'ru' ? 'Для учителя' : 'For the teacher'}</summary><div id="report"></div></details>`;
    bindTours(); report();
    if (!RM) sheet.querySelectorAll('#bigstars svg.star-on').forEach((s, i) => s.animate([{ transform: 'scale(2.2) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 260, delay: 200 + i * 220, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'backwards' }));
    for (let i = 0; i < stars; i++) setTimeout(sThud, 260 + i * 220);
    $('btnNext').onclick = () => { if (last) { tour = 0; } else tour++; startTour(); };
    $('btnAgain').onclick = () => startTour();
    $('btnNext').focus({ preventScroll: true });
    if (last) try { window.__rtsComplete && window.__rtsComplete({ score: tourneyStars }); } catch (e) { }
  }

  function postResult(stars) {
    try { window.parent.postMessage({ type: 'rts-game-result', game: 'knight-math', topic, level: LEVEL_IDS[diff], correct, total: correct + mistakes, stars }, '*'); } catch (e) { }
  }

  const errLog = [];
  function report() {
    const box = $('report'); if (!box) return;
    box.innerHTML = `<table><tr><th>${TXT.tour}</th><th>★</th></tr>${[0, 1, 2, 3, 4].map(i => `<tr><td>${i + 1}</td><td>${S.stars[keyFor(topic, diff, i)] || 0}</td></tr>`).join('')}</table>` +
      (errLog.length ? `<p>${LANG === 'ru' ? 'Ошибался в' : 'Mistakes in'}: ${errLog.slice(-8).map(e => esc(fmt(e.q)) + ' = ' + esc(fmt(e.a))).join('; ')}</p>` : '');
  }

  /* ---------- текстуры: дерево, сукно, бумага (рисуются один раз) ---------- */
  function noiseTile(size, base, amp, alpha) {
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); const d = x.createImageData(size, size);
    for (let i = 0; i < d.data.length; i += 4) { const n = (Math.random() - .5) * amp; d.data[i] = base[0] + n; d.data[i + 1] = base[1] + n; d.data[i + 2] = base[2] + n; d.data[i + 3] = alpha; }
    x.putImageData(d, 0, 0); return c.toDataURL('image/png');
  }
  document.documentElement.style.setProperty('--felt-tex', `url(${noiseTile(140, [30, 58, 47], 34, 255)})`);
  document.documentElement.style.setProperty('--paper-tex', `url(${noiseTile(120, [236, 238, 227], 14, 255)})`);

  function woodTex(w, h, base, line, ring, seed) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 70; k++) {
      const y0 = rnd() * h, amp = 2 + rnd() * 6, f = .004 + rnd() * .01, ph = rnd() * 6;
      x.strokeStyle = rnd() < .5 ? line : ring; x.globalAlpha = .06 + rnd() * .18; x.lineWidth = .6 + rnd() * 2.2;
      x.beginPath(); for (let px = 0; px <= w; px += 8) x.lineTo(px, y0 + Math.sin(px * f + ph) * amp + Math.sin(px * f * 3.1 + ph) * amp * .3); x.stroke();
    }
    for (let k = 0; k < 2; k++) { const cx = rnd() * w, cy = rnd() * h; x.strokeStyle = line; for (let r = 2; r < 18; r += 3) { x.globalAlpha = .12; x.lineWidth = 1; x.beginPath(); x.ellipse(cx, cy, r * 2.6, r, 0, 0, 7); x.stroke(); } }
    x.globalAlpha = 1;
    const id = x.getImageData(0, 0, w, h); for (let i = 0; i < id.data.length; i += 4) { const n = (rnd() - .5) * 10; id.data[i] += n; id.data[i + 1] += n; id.data[i + 2] += n; } x.putImageData(id, 0, 0);
    return c;
  }
  const TEX = { maple: woodTex(256, 256, '#dcbf8c', '#a8834f', '#c49a62', 7), walnut: woodTex(256, 256, '#8b5a35', '#4f2f18', '#6e4223', 13), frame: woodTex(512, 128, '#4a2b17', '#1f1008', '#3a2010', 29) };
  const offs = Array.from({ length: N * N }, () => [Math.random() * 150, Math.random() * 150]);
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  function drawWood(size) {
    const cv = $('wood'), px = Math.round(size * DPR); cv.width = px; cv.height = px; const x = cv.getContext('2d');
    const F = px * .065, cell = (px - 2 * F) / N;
    // рамка: четыре планки
    const plank = (rx, ry, rw, rh, rot) => { x.save(); x.beginPath(); x.rect(rx, ry, rw, rh); x.clip(); x.translate(rx, ry); if (rot) { x.rotate(Math.PI / 2); x.drawImage(TEX.frame, 0, -rw, rh, rw); } else x.drawImage(TEX.frame, 0, 0, rw, rh); x.restore(); };
    plank(0, 0, px, F); plank(0, px - F, px, F); plank(0, 0, F, px, 1); plank(px - F, 0, F, px, 1);
    // фаска
    x.strokeStyle = 'rgba(255,230,190,.25)'; x.lineWidth = Math.max(1, px * .003); x.strokeRect(x.lineWidth / 2, x.lineWidth / 2, px - x.lineWidth, px - x.lineWidth);
    x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = Math.max(1.5, px * .005); x.strokeRect(F - x.lineWidth / 2, F - x.lineWidth / 2, px - 2 * F + x.lineWidth, px - 2 * F + x.lineWidth);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const light = (r + c) % 2 === 0, t = light ? TEX.maple : TEX.walnut, [ox, oy] = offs[r * N + c];
      const dx = F + c * cell, dy = F + r * cell;
      x.save(); x.beginPath(); x.rect(dx, dy, cell + .5, cell + .5); x.clip();
      if (light) x.drawImage(t, ox, oy, 100, 100, dx, dy, cell + 1, cell + 1);
      else { x.translate(dx + cell / 2, dy + cell / 2); x.rotate(Math.PI / 2); x.drawImage(t, ox, oy, 100, 100, -cell / 2, -cell / 2, cell + 1, cell + 1); }
      x.restore();
    }
    // свет сверху-слева и лёгкий лак
    const g = x.createLinearGradient(0, 0, px, px); g.addColorStop(0, 'rgba(255,245,220,.13)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.16)');
    x.fillStyle = g; x.fillRect(F, F, px - 2 * F, px - 2 * F);
    // координаты, инкрустация
    x.fillStyle = 'rgba(230,205,160,.85)'; x.font = `700 ${Math.round(F * .5)}px Podkova, Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 0; i < N; i++) { x.fillText(FILES[i], F + cell * (i + .5), px - F / 2); x.fillText(String(N - i), F / 2, F + cell * (i + .5)); }
  }
  const boardBox = $('boardBox'), boardWrap = $('boardWrap');
  let lastSize = 0;
  function fit() {
    const r = boardWrap.getBoundingClientRect();
    const size = Math.max(200, Math.floor(Math.min(r.width, r.height)));
    boardBox.style.width = boardBox.style.height = size + 'px';
    document.documentElement.style.setProperty('--sq', (size * .87 / N) + 'px');
    if (Math.abs(size - lastSize) > 2) { lastSize = size; drawWood(size); }
    sizeFx();
  }
  new ResizeObserver(() => fit()).observe(boardWrap);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { lastSize = 0; fit(); });

  /* ---------- частицы (пул без выделений в кадре) ---------- */
  const fxc = $('fx'), fctx = fxc.getContext('2d');
  const POOL = Array.from({ length: 260 }, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, r: 0, c: '', rot: 0, vr: 0 }));
  const WOOD = ['#c49a62', '#8b5a35', '#e3c99a', '#5d3820'], PAPER = ['#eceee3', '#b3261e', '#eceee3', '#2d5b55'];
  let lowQ = false, fxOn = false;
  function sizeFx() { fxc.width = Math.round(innerWidth * DPR); fxc.height = Math.round(innerHeight * DPR); }
  function burst(x, y, n, cols, power = 1) {
    for (const p of POOL) { if (n <= 0) break; if (p.on) continue; n--; const a = Math.random() * Math.PI * 2, s = (1.5 + Math.random() * 4.5) * power;
      p.on = true; p.x = x; p.y = y; p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s - 2.5 * power; p.life = 1; p.r = 2 + Math.random() * 4 * power; p.c = cols[n % cols.length]; p.rot = Math.random() * 6; p.vr = (Math.random() - .5) * .4; }
    if (!fxOn && !RM) { fxOn = true; requestAnimationFrame(fxLoop); }
  }
  function confetti(x, y) { const n = lowQ ? 40 : 110; burst(x, y, n, PAPER, 2); }
  function fxLoop() {
    if (paused) { fxOn = false; return; }
    fctx.clearRect(0, 0, fxc.width, fxc.height); let any = false;
    for (const p of POOL) { if (!p.on) continue; p.x += p.vx; p.y += p.vy; p.vy += .25; p.vx *= .985; p.rot += p.vr; p.life -= .018; if (p.life <= 0) { p.on = false; continue; } any = true;
      fctx.globalAlpha = Math.min(1, p.life * 1.5); fctx.fillStyle = p.c; fctx.setTransform(DPR, 0, 0, DPR, p.x * DPR, p.y * DPR); fctx.rotate(p.rot); fctx.fillRect(-p.r, -p.r * .35, p.r * 2, p.r * .7); }
    fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.globalAlpha = 1;
    if (any) requestAnimationFrame(fxLoop); else fxOn = false;
  }
  function shake(px) { if (RM) return; $('app').animate([{ transform: 'translate(0,0)' }, { transform: `translate(${px * .6}px,${px * .4}px)` }, { transform: `translate(${-px * .5}px,${-px * .3}px)` }, { transform: `translate(${px * .2}px,0)` }, { transform: 'translate(0,0)' }], { duration: 260 }); }
  function floatText(i, t, bad) {
    const r = sqBtns[i].getBoundingClientRect(); const f = el('div', 'float' + (bad ? ' bad' : ''), t); f.style.left = (r.left + r.width / 2 - 30) + 'px'; f.style.top = (r.top - 4) + 'px'; document.body.append(f);
    if (RM) { setTimeout(() => f.remove(), 900); return; }
    f.animate([{ transform: 'translateY(0) scale(.8)', opacity: 0 }, { transform: 'translateY(-14px) scale(1.1)', opacity: 1, offset: .2 }, { transform: 'translateY(-60px) scale(1)', opacity: 0 }], { duration: 1000, easing: 'ease-out' }).onfinish = () => f.remove();
  }

  // авто-упрощение графики: FPS < 40 три секунды подряд
  (function fpsWatch() { let frames = 0, t0 = performance.now(), bad = 0;
    function tick(now) { frames++; if (now - t0 >= 1000) { const fps = frames * 1000 / (now - t0); frames = 0; t0 = now; bad = fps < 40 && !document.hidden ? bad + 1 : 0; if (bad >= 3 && !lowQ) { lowQ = true; document.documentElement.classList.add('lowq'); return; } }
      if (!lowQ && performance.now() < 60000) requestAnimationFrame(tick); }
    requestAnimationFrame(tick); })();

  /* ---------- звук: дерево и маримба, синтез ---------- */
  let ac = null, noiseBuf = null;
  function audio() { if (muted) return; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); noiseBuf = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); } if (ac.state !== 'running') ac.resume(); } catch (e) { ac = null; } }
  function sClack(pitch = 1, vol = .5) { if (!ac || muted) return; const s = ac.createBufferSource(); s.buffer = noiseBuf; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 * pitch; f.Q.value = 4; const g = ac.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(ac.destination); s.start(); }
  function mar(fq, t = 0, d = .35, v = .18) { if (!ac || muted) return; const t0 = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = fq; g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + d); o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d); }
  const sOk = () => { mar(660, 0, .25); mar(990, .07, .3, .12); };
  const sBad = () => { mar(150, 0, .3, .2); sClack(.4, .6); };
  const sJump = () => sClack(1.6, .25);
  const sThud = () => { sClack(.35, .9); mar(90, 0, .2, .25); };
  const sWin = () => [523, 659, 784, 1047].forEach((f, i) => mar(f, i * .11, .5, .15));
  const btnSound = $('btnSound');
  function syncSound() { btnSound.textContent = muted ? TXT.soundOff : TXT.soundOn; btnSound.setAttribute('aria-pressed', String(!muted)); }
  btnSound.onclick = () => { muted = !muted; S.sound = muted ? 0 : 1; store.save(); syncSound(); if (!muted) { audio(); sOk(); } };

  /* ---------- пауза и меню ---------- */
  let veil = null;
  function setPause(p) {
    if (p === paused) return;
    paused = p;
    if (p) {
      document.getAnimations().forEach(a => { try { a.pause(); } catch (e) { } });
      veil = el('div', 'veil'); const c = el('div', 'note-card'); c.append(el('h2', null, TXT.pause));
      const row = el('div', 'row'); const b1 = el('button', 'stampbtn', TXT.resume); b1.type = 'button'; b1.onclick = () => setPause(false);
      const b2 = el('button', 'pbtn', TXT.toMenu); b2.type = 'button'; b2.onclick = () => { setPause(false); toMenu(); };
      row.append(b1, b2); c.append(row); veil.append(c); document.body.append(veil); b1.focus();
    } else {
      if (veil) veil.remove(); veil = null;
      document.getAnimations().forEach(a => { try { if (a.playState === 'paused') a.play(); } catch (e) { } });
      if (POOL.some(q => q.on) && !fxOn) { fxOn = true; requestAnimationFrame(fxLoop); }
    }
  }
  function toMenu() { busy = false; renderMenu(); previewBoard(); }
  $('btnPause').onclick = () => setPause(!paused);
  $('btnMenu').onclick = () => { if (paused) setPause(false); toMenu(); };
  addEventListener('keydown', e => { if (/^(p|P|з|З|Escape)$/.test(e.key)) { if (mode === 'menu' && !paused) return; e.preventDefault(); setPause(!paused); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play' && !done) setPause(true); });

  /* ---------- старт ---------- */
  $('tTitle').textContent = TXT.title; document.title = TXT.title;
  $('btnMenu').textContent = TXT.menu; $('btnPause').textContent = TXT.pause; grid.setAttribute('aria-label', TXT.board);
  syncSound(); applySkin(); fit();
  const qTopic = (qs.get('topic') || '').toLowerCase().replace(/^mix$/, 'mixed'), qLevel = LEVEL_IDS.indexOf((qs.get('level') || '').toLowerCase());
  if (TOPIC_IDS.includes(qTopic)) {
    topic = qTopic; if (qLevel >= 0) diff = qLevel; tour = 0; startTour();
  } else {
    if (qLevel >= 0) diff = qLevel;
    renderMenu(); previewBoard();
  }
  window.__km = { get state() { return { mode, tour, pos, king, par, moves, mistakes, correct, done, busy, tokens, prob, dist }; }, pick: onPick };
})();

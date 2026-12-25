(() => {
  'use strict';
  const T = window.TRAIL, A = window.ART, app = document.getElementById('app'), topBar = document.getElementById('top');
  const Q = window.HUNTER_QUESTIONS;
  if (!Q) { app.innerHTML = '<div class="card pad"><h1>Questions are missing</h1><p>Keep the file questions.js in the same folder as this page.</p></div>'; return; }

  // ---------- helpers ----------
  const icon = A.icon;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  const tidy = s => s.replace(/^(Correct|Exactly|Excellent|Yes|False|That's right)[.!]\s+/, '');
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mixAnswers = q => { const m = shuffle(q.answers), i = m.findIndex(a => /^all of the (above|answers)/i.test(a.text)); if (i > -1) m.push(m.splice(i, 1)[0]); return m; };
  const hash = s => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
  const dayKey = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  const byKey = {}; Q.forEach(q => { q.key = hash(q.question); byKey[q.key] = q; });
  // Split each topic evenly into the missions on the trail
  const missions = {};
  for (const topic in T.topics) {
    const qs = Q.filter(q => q.category === topic), n = T.stops.filter(s => s.id.startsWith(topic + ':')).length;
    for (let i = 0; i < n; i++) missions[`${topic}:${i + 1}`] = qs.slice(Math.round(i * qs.length / n), Math.round((i + 1) * qs.length / n)).map(q => q.key);
  }
  const photoOf = q => (T.photoFor.find(([t]) => q.question.includes(t)) || [])[1];

  // ---------- saved progress ----------
  const KEY = 'hunterTrail.v1';
  const fresh = () => ({ stars: {}, animals: [], badges: [], missed: {}, mastered: 0, streak: { n: 0, last: '' }, run: null, best: null, set: { sound: true, read: false, open: false } });
  let S = fresh(), canSave = true;
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o === 'object') S = { ...S, ...o, set: { ...S.set, ...o.set } }; } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch (e) { canSave = false; } };

  // ---------- sound ----------
  let ac, clip, clipTimer;
  const tone = (notes) => {
    if (!S.set.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      notes.forEach(([f, at, len]) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .03); });
    } catch (e) { /* no audio on this device */ }
  };
  const good = () => tone([[523, 0, .14], [784, .1, .24]]), bad = () => tone([[247, 0, .2], [208, .14, .26]]), fanfare = () => tone([[523, 0, .16], [659, .13, .16], [784, .26, .16], [1047, .39, .4]]);
  const stopClip = () => { clearTimeout(clipTimer); if (clip) { clip.pause(); clip = null; } };
  const playCall = id => {
    stopClip(); hush(); clip = new Audio(`adventure/media/${id}.mp3`);
    clip.play().catch(() => toast('That sound could not play on this device.')); clipTimer = setTimeout(stopClip, 12000);
  };
  const canSpeak = 'speechSynthesis' in window;
  const hush = () => { if (canSpeak) speechSynthesis.cancel(); };
  const speak = text => { if (!canSpeak) return; stopClip(); hush(); const u = new SpeechSynthesisUtterance(text.replace(/\*/g, '').replace(/_{3,}/g, ' blank ')); u.rate = .95; u.lang = 'en-CA'; speechSynthesis.speak(u); };
  let sayNow = '';
  const readBtn = () => canSpeak ? `<button class="chip" data-act="read">${icon('sound')} Read aloud</button>` : '';
  const setSay = t => { sayNow = t; if (S.set.read) speak(t); };

  // ---------- small UI pieces ----------
  let toastTimer;
  const toast = m => { const t = document.getElementById('toast'); t.textContent = m; t.className = 'on'; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.className = '', 3200); };
  let dialogYes = null, dialogFrom = null;
  const dialog = document.getElementById('dialog');
  const ask = (title, text, yes, fn, no = 'Cancel') => {
    dialogYes = fn; dialogFrom = document.activeElement;
    dialog.innerHTML = `<div class="card pad" role="alertdialog" aria-modal="true" aria-labelledby="dt"><h2 id="dt">${title}</h2><p>${text}</p><div class="row"><button class="btn" data-act="yes">${yes}</button><button class="btn quiet" data-act="no">${no}</button></div></div>`;
    dialog.hidden = false; dialog.querySelector('[data-act=no]').focus();
  };
  const closeDialog = () => { dialog.hidden = true; dialog.innerHTML = ''; dialogYes = null; if (dialogFrom && dialogFrom.isConnected) dialogFrom.focus(); };
  const confetti = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = document.createElement('div'); b.className = 'confetti'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#ff6b1a', '#ffd15c', '#3f8f75', '#7cc3d8'][i % 4]};animation-delay:${Math.random() * .5}s;--r:${Math.random() * 900 - 450}deg;--d:${Math.random() * 120 - 60}px"></i>`).join('');
    document.body.append(b); setTimeout(() => b.remove(), 3400);
  };
  const stars = n => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => icon('star', i <= n ? 'on' : '')).join('')}</span>`;
  const starsFor = share => share >= .9 ? 3 : share >= .6 ? 2 : 1;

  let view = 'map', timer = null;
  const show = (name, html, focus = true) => {
    clearInterval(timer); stopClip(); hush(); sayNow = ''; view = name;
    app.className = 'v-' + name; app.innerHTML = html; header(); window.scrollTo(0, 0);
    if (focus) app.focus({ preventScroll: true });
  };
  const header = () => {
    const inGame = !['map', 'journal', 'badges', 'settings'].includes(view), done = T.stops.filter(s => S.stars[s.id]).length;
    topBar.innerHTML = inGame
      ? `<button class="hbtn" data-act="leave">${icon('back')}<span>Trail</span></button><span class="htitle">${view === 'quiz' ? 'Your place is saved' : view === 'exam' ? 'Saved, but the clock keeps going' : ''}</span>`
      : `<span class="brand">Hunter Trail</span><nav aria-label="Main">${[['map', 'map', 'Trail'], ['journal', 'book', 'Journal'], ['badges', 'medal', 'Badges'], ['settings', 'gear', 'Settings']].map(([v, i, l]) => `<button class="hbtn" data-act="go" data-v="${v}" ${view === v ? 'aria-current="page"' : ''}>${icon(i)}<span>${l}</span></button>`).join('')}</nav><span class="hstat" title="Stops finished">${done}/${T.stops.length}</span>`;
  };

  // ---------- progress rules ----------
  const isOpen = i => S.set.open || i === 0 || !!S.stars[T.stops[i].id] || !!S.stars[T.stops[i - 1].id];
  const stopIcon = s => s.id === 'exam' ? 'exam' : s.id.startsWith('act:') ? s.id.slice(4) : T.topics[s.id.split(':')[0]].icon;
  const liveStreak = () => [dayKey(), dayKey(-1)].includes(S.streak.last) ? S.streak.n : 0;
  const award = (id, out) => { if (!S.badges.includes(id)) { S.badges.push(id); out.badges.push(T.badges.find(b => b.id === id)); } };
  const meet = (id, out) => { if (!S.animals.includes(id)) { S.animals.push(id); out.animals.push(id); } };
  const practised = out => {
    if (S.streak.last !== dayKey()) { S.streak.n = S.streak.last === dayKey(-1) ? S.streak.n + 1 : 1; S.streak.last = dayKey(); }
    if (S.streak.n >= 3) { award('streak3', out); meet(T.streakAnimal, out); }
    if (S.streak.n >= 7) award('streak7', out);
  };
  // Finish a stop: returns what was newly earned
  const finishStop = (id, share, passed = true) => {
    const out = { badges: [], animals: [] };
    practised(out);
    if (passed) {
      S.stars[id] = Math.max(S.stars[id] || 0, starsFor(share)); award('first', out);
      const stop = T.stops.find(s => s.id === id); if (stop) meet(stop.animal, out);
      for (const t in T.topics) if (T.stops.filter(s => s.id.startsWith(t + ':')).every(s => S.stars[s.id])) award(t, out);
      if (missions[id] && share === 1) award('perfect', out);
      if (id === 'act:shoot' && share === 1) award('careful', out);
      if (id === 'act:spotter' && share === 1) award('eyes', out);
      if (id === 'exam') award('exam', out);
    }
    if (S.mastered >= 5) award('comeback', out);
    S.run = null; save(); return out;
  };
  // Smart repeats: a missed question needs 3 right answers, spread over days
  const GAPS = [0, 1, 3];
  const noteMiss = k => { S.missed[k] = { left: 3, due: dayKey() }; };
  const noteRight = k => {
    const m = S.missed[k]; if (!m || m.due > dayKey()) return false;
    m.left--; if (m.left <= 0) { delete S.missed[k]; S.mastered++; return true; }
    m.due = dayKey(GAPS[3 - m.left]); return false;
  };
  Object.keys(S.missed).forEach(k => { if (!byKey[k]) delete S.missed[k]; });
  const dueList = () => Object.keys(S.missed).filter(k => S.missed[k].due <= dayKey());

  // ---------- trail map ----------
  const renderMap = () => {
    const nextI = T.stops.findIndex(s => !S.stars[s.id]), next = T.stops[nextI], missed = Object.keys(S.missed).length, due = dueList().length, st = liveStreak();
    let main;
    if (S.run) main = `<h1>Pick up where you left off</h1><p>${esc(runTitle(S.run))}</p><button class="btn big" data-act="resume">Keep going</button>`;
    else if (next) main = `<h1>${nextI ? 'Next stop: ' + next.title : 'Welcome to the trail'}</h1><p>${nextI ? 'Every stop you finish adds an animal to your journal.' : 'Finish short stops, meet Alberta wildlife and get ready for your hunter education exam.'}</p><button class="btn big" data-act="stop" data-i="${nextI}">${nextI ? 'Go' : 'Start the trail'}</button>`;
    else main = `<h1>You finished the trail!</h1><p>Practise any stop again to keep it fresh.</p><button class="btn big" data-act="stop" data-i="${T.stops.length - 1}">Take the exam again</button>`;
    show('map', `
      <div class="side">
        <section class="card pad hero">${main}</section>
        <section class="card pad mini">${icon('flame', st ? 'hot' : '')}<div><strong>${st ? plural(st, 'day') + ' in a row' : 'Start a streak'}</strong><p>${S.streak.last === dayKey() ? 'Done for today. See you tomorrow!' : 'Finish one thing today.'}</p></div></section>
        <section class="card pad mini">${icon('repeat')}<div><strong>${missed ? plural(missed, 'question') + ' to master' : 'Nothing to repeat'}</strong><p>${missed ? (due ? `${due} ready now. Get each one right on 3 visits.` : 'Come back tomorrow, or practise early.') : 'Questions you miss will come back here.'}</p>${missed ? '<button class="btn small" data-act="review">Practise them</button>' : ''}</div></section>
        ${canSave ? '' : '<section class="card pad">This browser is not saving progress. Try a normal (not private) window.</section>'}
      </div>
      <section class="trail" aria-label="Trail map"><svg class="path" aria-hidden="true"></svg><ol>${T.stops.map((s, i) => {
        const n = S.stars[s.id], open = isOpen(i);
        return `<li><button class="stop ${n ? 'done' : open ? 'open' : 'shut'} ${i === nextI ? 'next' : ''} ${s.id.startsWith('act:') ? 'act' : ''}" data-act="stop" data-i="${i}" ${open ? '' : 'aria-disabled="true"'}><span class="dot">${icon(open ? stopIcon(s) : 'lock')}</span><span class="name">${s.title}</span>${n ? stars(n) : `<span class="kind">${open ? (s.id === 'exam' ? 'Final stop' : s.id.startsWith('act:') ? 'Activity' : T.topics[s.id.split(':')[0]].short) : 'Locked'}</span>`}</button></li>`;
      }).join('')}</ol></section>`);
    layoutTrail();
  };
  // Snake the stops back and forth and draw the path through them
  const layoutTrail = () => {
    const box = app.querySelector('.trail'); if (!box) return;
    const w = box.clientWidth, cols = w >= 760 ? 5 : w >= 560 ? 4 : 3, rowH = 142, pts = [];
    box.querySelectorAll('li').forEach((li, i) => {
      const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - i % cols : i % cols, x = (c + .5) * w / cols, y = 24 + r * rowH + (c % 2 ? 16 : 0);
      li.style.left = x + 'px'; li.style.top = y + 'px'; li.style.width = Math.min(w / cols - 6, 150) + 'px'; pts.push([x, y + 32]);
    });
    const h = 24 + Math.ceil(T.stops.length / cols) * rowH + 16, svg = box.querySelector('.path');
    box.style.height = h + 'px'; svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const line = p => p.map(([x, y], i) => {
      if (!i) return `M${x} ${y}`; const [a, b] = p[i - 1];
      if (Math.abs(a - x) < 2) { const out = a > w / 2 ? 1 : -1, bend = Math.min(46, w / cols / 2 - 8) * out; return `C${a + bend} ${b + 20} ${x + bend} ${y - 20} ${x} ${y}`; }
      const m = (a + x) / 2; return `C${m} ${b} ${m} ${y} ${x} ${y}`;
    }).join('');
    const reached = T.stops.reduce((n, s, i) => S.stars[s.id] ? i + 1 : n, 0);
    svg.innerHTML = `<path class="all" d="${line(pts)}"/>${reached ? `<path class="walked" d="${line(pts.slice(0, reached + 1))}"/>` : ''}`;
  };
  let lastW = innerWidth; addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; if (view === 'map') layoutTrail(); } });

  const openStop = i => {
    const s = T.stops[i];
    if (!isOpen(i)) return toast(`Finish "${T.stops[i - 1].title}" first.`);
    const begin = () => { S.run = null; s.id === 'exam' ? examIntro() : s.id.startsWith('act:') ? activity(s.id.slice(4)) : startMission(s.id); };
    if (S.run && S.run.id === s.id) return resume();
    if (S.run) return ask('Start something new?', `You are part way through "${esc(runTitle(S.run))}". Starting this one will clear it.`, 'Start new', begin, 'Go back');
    begin();
  };
  const runTitle = r => r.type === 'review' ? 'Questions to master' : (T.stops.find(s => s.id === r.id) || {}).title || 'Mission';

  // ---------- quiz missions ----------
  const startMission = id => {
    const own = missions[id], extra = shuffle(dueList().filter(k => !own.includes(k))).slice(0, 2), list = shuffle(own);
    extra.forEach((k, i) => list.splice(3 + i * 4, 0, k));
    S.run = { type: 'mission', id, queue: list, pos: 0, extra, first: {} }; save(); renderQuestion();
  };
  const startReview = () => {
    const due = dueList(), list = shuffle(due.length ? due : Object.keys(S.missed)).slice(0, T.missionSize); if (!list.length) return renderMap();
    const begin = () => { S.run = { type: 'review', id: 'review', queue: list, pos: 0, extra: [], first: {} }; save(); renderQuestion(); };
    if (S.run && S.run.type !== 'review') return ask('Start something new?', `You are part way through "${esc(runTitle(S.run))}". Starting this one will clear it.`, 'Start new', begin, 'Go back');
    begin();
  };
  const resume = () => {
    const r = S.run; if (!r) return renderMap();
    if (r.type === 'exam') return renderExam();
    if (r.queue.some(k => !byKey[k])) { S.run = null; save(); toast('The questions changed, so this mission starts over.'); return renderMap(); }
    r.pos >= r.queue.length ? endQuiz() : renderQuestion();
  };
  let cur = null;
  const renderQuestion = () => {
    const r = S.run, q = byKey[r.queue[r.pos]], again = r.first[q.key] !== undefined, extra = r.extra.includes(q.key);
    cur = { q, answers: mixAnswers(q), done: false };
    const total = r.queue.length, tag = again ? "Let's try this one again" : extra ? 'You have met this one before' : '';
    show('quiz', `
      <div class="bar" role="progressbar" aria-label="Mission progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${r.pos}"><i style="width:${r.pos / total * 100}%"></i></div>
      <div class="play">
        <section class="card pad ask">
          <div class="meta"><span class="topic">${icon(T.topics[q.category].icon)} ${T.topics[q.category].name}</span><span>${r.pos + 1} of ${total}</span></div>
          ${tag ? `<p class="again">${icon('repeat')} ${tag}</p>` : ''}
          <h1>${fmt(q.question)}</h1>${readBtn()}
          <div class="answers">${cur.answers.map((a, i) => `<button class="answer" data-act="answer" data-i="${i}"><b>${i + 1}</b><span>${fmt(a.text)}</span></button>`).join('')}</div>
        </section>
        <section class="card pad tell" aria-live="polite"><p class="wait">Take your time. Being careful beats being fast.</p></section>
      </div>`);
    setSay(q.question + '. ' + cur.answers.map((a, i) => `${i + 1}. ${a.text}`).join('. '));
  };
  const why = (chosen, right) => chosen.isCorrect
    ? `<h2 class="yes">${icon('check')} You got it!</h2><p>${fmt(tidy(right.explanation))}</p>`
    : `<h2 class="no">${icon('x')} Not this time</h2>
       <div class="part wrong"><h3>Why "${fmt(chosen.text)}" is wrong</h3><p>${fmt(tidy(chosen.explanation))}</p></div>
       <div class="part right"><h3>Correct answer: ${fmt(right.text)}</h3><p>${fmt(tidy(right.explanation))}</p></div>`;
  const reveal = (html, label) => {
    const box = app.querySelector('.tell'); box.innerHTML = html + `<div class="stick"><button class="btn big" data-act="next">${label}</button></div>`; box.classList.add('live');
    const b = box.querySelector('[data-act=next]'); b.focus({ preventScroll: true });
    if (box.getBoundingClientRect().top > innerHeight * .45) box.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const answer = i => {
    if (!cur || cur.done || !cur.answers[i]) return; cur.done = true;
    const r = S.run, { q, answers } = cur, chosen = answers[i], right = answers.find(a => a.isCorrect), ok = chosen.isCorrect, photo = photoOf(q);
    let mastered = false;
    if (r.first[q.key] === undefined) r.first[q.key] = ok;
    if (ok) mastered = noteRight(q.key); else { noteMiss(q.key); r.queue.push(q.key); }
    r.pos++; save(); ok ? good() : bad();
    app.querySelectorAll('.answer').forEach((b, j) => { b.disabled = true; if (answers[j].isCorrect) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); });
    app.querySelector('.bar i').style.width = r.pos / r.queue.length * 100 + '%';
    reveal(why(chosen, right) + (mastered ? `<p class="note">${icon('star', 'on')} Mastered! This one is off your list.</p>` : ok ? '' : '<p class="note">You will see this one again soon.</p>')
      + (photo ? `<img class="after" src="adventure/media/${photo}.jpg" alt="${T.animals[photo].name}">` : ''), r.pos >= r.queue.length ? 'Finish' : 'Next question');
    const say = ok ? 'You got it. ' + tidy(right.explanation) : `Not this time. ${tidy(chosen.explanation)} The correct answer is: ${right.text}. ${tidy(right.explanation)}`;
    hush(); setSay(say);
  };
  const endQuiz = () => {
    const r = S.run, keys = Object.keys(r.first).filter(k => !r.extra.includes(k)), ok = keys.filter(k => r.first[k]).length;
    if (r.type === 'review') { const out = { badges: [], animals: [] }; practised(out); if (S.mastered >= 5) award('comeback', out); S.run = null; save(); const left = Object.keys(S.missed).length; return result('Good practice!', `${ok} of ${keys.length} right the first time.`, left ? `${plural(left, 'question')} still to master. They come back over the next few days so they stick.` : 'Your list is clear!', null, out); }
    const out = finishStop(r.id, ok / keys.length);
    result('Stop complete!', `${ok} of ${keys.length} right the first time.`, ok === keys.length ? 'A clean sweep!' : 'You went back and fixed every one you missed.', S.stars[r.id] && starsFor(ok / keys.length), out, r.id);
  };

  const result = (title, score, text, n, out, id) => {
    const i = T.stops.findIndex(s => s.id === id), next = i > -1 && T.stops[i + 1] && isOpen(i + 1) && T.stops[i + 1];
    show('end', `<section class="card pad end"><h1>${title}</h1>${n ? stars(n) : ''}<p class="score">${score}</p><p>${text}</p>
      ${out.animals.map(a => `<div class="found"><img src="adventure/media/${a}.jpg" alt=""><div><small>New in your journal</small><strong>${T.animals[a].name}</strong><p>${T.animals[a].tell}</p></div></div>`).join('')}
      ${out.badges.map(b => `<div class="won">${icon('medal')}<div><small>New badge</small><strong>${b.name}</strong><p>${b.how}</p></div></div>`).join('')}
      <div class="row">${next ? `<button class="btn big" data-act="stop" data-i="${i + 1}">Next: ${next.title}</button>` : ''}<button class="btn ${next ? 'quiet' : 'big'}" data-act="go" data-v="map">Back to the trail</button>${id && id !== 'exam' ? `<button class="btn quiet" data-act="stop" data-i="${i}">Play again</button>` : ''}</div></section>`);
    if (n || !id) fanfare(); if (n === 3 || out.badges.length) confetti();
  };

  // ---------- hands-on activities ----------
  let act = null;
  const HOW = {
    muzzle: 'Tap the arrow that points your muzzle in a safe direction.', order: 'Tap the steps in the right order.',
    kit: 'Pick the 8 things that belong in your pack for a day hunt.', spotter: 'Use photos, calls and tracks to name the animal.',
    shoot: 'You have the right licence, tag and permission, and the season is open. Look at the target and what is beyond it, then decide.'
  };
  const spotterRounds = () => {
    const ids = Object.keys(T.animals), photos = shuffle(ids).slice(0, 5), calls = shuffle(ids.filter(a => T.animals[a].call)).slice(0, 3);
    const animalRound = (kind, a) => ({ kind, a, answer: T.animals[a].name, why: T.animals[a].tell + ' ' + T.animals[a].fact,
      options: shuffle([a, ...(kind === 'call' ? shuffle(ids.filter(x => x !== a && T.animals[x].call)).slice(0, 3) : T.animals[a].alike)]).map(x => T.animals[x].name) });
    return shuffle([...photos.map(a => animalRound('photo', a)), ...calls.map(a => animalRound('call', a)), ...shuffle(T.tracks).slice(0, 2).map(t => ({ kind: 'track', track: t.id, answer: t.answer, why: t.why, options: shuffle(t.options) }))]);
  };
  const activity = kind => {
    act = { kind, i: 0, ok: 0, rounds: kind === 'muzzle' ? shuffle(T.muzzle) : kind === 'order' ? T.orders : kind === 'shoot' ? shuffle(T.shoot) : kind === 'spotter' ? spotterRounds() : [1] };
    save(); renderAct();
  };
  const frame = (title, body, side) => show('act', `
    <div class="bar"><i style="width:${act.i / act.rounds.length * 100}%"></i></div>
    <div class="play"><section class="card pad ask"><div class="meta"><span class="topic">${icon(act.kind)} ${T.stops.find(s => s.id === 'act:' + act.kind).title}</span>${act.rounds.length > 1 ? `<span>${act.i + 1} of ${act.rounds.length}</span>` : ''}</div><h1>${title}</h1>${body}</section>
    <section class="card pad tell" aria-live="polite">${side || `<p class="wait">${HOW[act.kind]}</p>`}</section></div>`);
  const renderAct = () => {
    const r = act.rounds[act.i]; act.locked = false; act.slip = false;
    if (act.kind === 'muzzle') {
      frame(r.q, `${readBtn()}<div class="compass">${A.muzzleScene(r.at)}${[['N', 'Ahead'], ['E', 'Right'], ['S', 'Behind'], ['W', 'Left']].map(([d, l]) => `<button class="aim ${d}" data-act="aim" data-d="${d}" aria-label="Point ${l.toLowerCase()}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 9h-4v9H9v-9H5z"/></svg></button>`).join('')}</div>`);
      setSay(r.q + ' Which way is safe for your muzzle?');
    } else if (act.kind === 'shoot') {
      frame(r.say, `${readBtn()}${A.scene(r.id)}<div class="two"><button class="btn call-yes" data-act="call" data-v="1">Take the shot</button><button class="btn call-no" data-act="call" data-v="0">Don't shoot</button></div>`);
      setSay(r.say);
    } else if (act.kind === 'spotter') {
      const media = r.kind === 'photo' ? `<img class="spot" src="adventure/media/${r.a}.jpg" alt="Mystery animal">` : r.kind === 'track' ? A.track(r.track) : `<button class="listen" data-act="play" data-id="${r.a}">${icon('sound')} Play the call</button>`;
      frame({ photo: 'Which animal is this?', call: 'Who is making this call?', track: 'Who left this track?' }[r.kind], `${media}<div class="answers">${r.options.map((o, i) => `<button class="answer" data-act="spot" data-i="${i}"><b>${i + 1}</b><span>${o}</span></button>`).join('')}</div>`);
    } else if (act.kind === 'order') {
      act.at = 0; act.mix = shuffle(r.steps.map((s, i) => i)); if (act.mix.every((v, i) => v === i)) act.mix.reverse();
      frame(r.title, `${readBtn()}<p class="lead">What comes first?</p><ol class="placed" aria-label="Steps in order"></ol><div class="answers">${act.mix.map(n => `<button class="answer step" data-act="step" data-n="${n}"><span>${r.steps[n]}</span></button>`).join('')}</div>`);
      setSay(r.title + '. ' + act.mix.map(n => r.steps[n]).join('. '));
    } else {
      act.packed = 0; act.wrong = 0; act.items = shuffle(T.kit);
      frame('Pack for a day in the bush', `<p class="lead"><strong id="count">0</strong> of ${T.kit.filter(k => k.good).length} packed</p><div class="grid">${act.items.map(k => `<button class="item" data-act="pack" data-i="${k.i}">${k.name}</button>`).join('')}</div>`);
    }
  };
  const actDone = (ok, text, img = '') => {
    act.locked = true; if (ok) act.ok++; ok ? good() : bad();
    reveal(`<h2 class="${ok ? 'yes' : 'no'}">${icon(ok ? 'check' : 'x')} ${ok ? 'Good call!' : 'Not quite'}</h2>${text}${img}`, act.i + 1 >= act.rounds.length ? 'Finish' : 'Next');
    hush(); const t = app.querySelector('.tell').cloneNode(true); t.querySelectorAll('button').forEach(b => b.remove()); setSay(t.textContent);
  };
  const doAct = {
    aim(d) {
      if (act.locked) return; const r = act.rounds[act.i], ok = r.safe.includes(d);
      app.querySelectorAll('.aim').forEach(b => { b.disabled = true; if (r.safe.includes(b.dataset.d)) b.classList.add('ok'); else if (b.dataset.d === d) b.classList.add('bad'); });
      actDone(ok, `<p>${r.why}</p>`);
    },
    call(v) {
      if (act.locked) return; const r = act.rounds[act.i], ok = !!+v === r.ok; app.querySelectorAll('.two button').forEach(b => b.disabled = true);
      actDone(ok, `<p><strong>${r.ok ? 'This is a safe shot.' : "Don't shoot."}</strong> ${r.why}</p>`);
    },
    spot(i) {
      if (act.locked) return; stopClip(); const r = act.rounds[act.i], ok = r.options[i] === r.answer;
      app.querySelectorAll('.answer').forEach((b, j) => { b.disabled = true; if (r.options[j] === r.answer) b.classList.add('ok'); else if (j === +i) b.classList.add('bad'); });
      actDone(ok, `<p><strong>${ok ? 'It is' : 'Correct answer:'} ${r.answer}.</strong> ${r.why}</p>`, r.kind === 'call' ? `<img class="after" src="adventure/media/${r.a}.jpg" alt="${r.answer}">` : '');
    },
    step(n, b) {
      if (act.locked || b.disabled) return; const r = act.rounds[act.i];
      if (+n !== act.at) { act.slip = true; bad(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); app.querySelector('.tell').innerHTML = `<p><strong>Not yet.</strong> Something else has to happen before "${r.steps[n]}".</p>`; return; }
      b.disabled = true; b.hidden = true; act.at++; app.querySelector('.placed').insertAdjacentHTML('beforeend', `<li>${r.steps[n]}</li>`);
      if (act.at < r.steps.length) { good(); app.querySelector('.lead').textContent = 'What comes next?'; app.querySelector('.tell').innerHTML = '<p class="wait">That is right. Keep going.</p>'; const nx = app.querySelector('.step:not([hidden])'); if (nx) nx.focus({ preventScroll: true }); }
      else { app.querySelector('.lead').textContent = 'All in order'; const clean = !act.slip; actDone(clean, `<p>${clean ? '' : 'You got there in the end. Remember: '}${r.why}</p>`); }
    },
    pack(i, b) {
      if (act.locked || b.disabled) return; const k = T.kit[i], need = T.kit.filter(x => x.good).length; b.disabled = true; b.classList.add(k.good ? 'ok' : 'bad');
      if (k.good) act.packed++; else act.wrong++;
      app.querySelector('#count').textContent = act.packed;
      if (act.packed === need) { act.i = 0; act.share = Math.max(0, 1 - act.wrong / 6); return actDone(act.wrong === 0, `<p><strong>${k.name}:</strong> ${k.why}</p><p>${act.wrong ? `Your kit is ready, but ${plural(act.wrong, 'thing')} had to come back out.` : 'Your kit is packed, and nothing useless got in.'}</p>`); }
      k.good ? good() : bad(); app.querySelector('.tell').innerHTML = `<h2 class="${k.good ? 'yes' : 'no'}">${icon(k.good ? 'check' : 'x')} ${k.good ? 'Packed' : 'Leave it at home'}</h2><p><strong>${k.name}:</strong> ${k.why}</p>`;
    }
  };
  const endAct = () => {
    const share = act.kind === 'kit' ? act.share : act.ok / act.rounds.length, id = 'act:' + act.kind, pass = act.kind === 'kit' || share >= .5, out = finishStop(id, share, pass);
    result(pass ? 'Activity complete!' : 'Almost there', act.kind === 'kit' ? 'Your pack is ready.' : `${act.ok} of ${act.rounds.length} right${act.kind === 'order' ? ' with no slips' : ''}.`, share === 1 ? 'Careful and correct. Well done!' : pass ? 'Play again any time to earn more stars.' : 'Get at least half right to finish this stop. Read each reason, then play again.', pass ? starsFor(share) : null, out, id);
  };

  // ---------- practice exam ----------
  const examIntro = () => { show('end', `<section class="card pad end"><h1>Practice exam</h1><p class="score">${T.exam.questions} questions, ${T.exam.minutes} minutes</p><p>You need ${T.exam.pass}% to pass, the same mark as the real exam. You can go back and change answers. You will see what you missed at the end.</p>${S.best !== null ? `<p>Your best so far: ${S.best}%</p>` : ''}<div class="row"><button class="btn big" data-act="exam">Start the exam</button><button class="btn quiet" data-act="go" data-v="map">Not yet</button></div></section>`); };
  const startExam = () => {
    // Take questions from every topic in proportion to the question bank
    const parts = Object.keys(T.topics).map(t => { const qs = Q.filter(q => q.category === t), exact = T.exam.questions * qs.length / Q.length; return { qs, n: Math.floor(exact), rest: exact % 1 }; });
    let need = T.exam.questions - parts.reduce((n, p) => n + p.n, 0); parts.slice().sort((a, b) => b.rest - a.rest).forEach(p => { if (need-- > 0) p.n++; });
    const items = shuffle(parts.flatMap(p => shuffle(p.qs).slice(0, p.n))).map(q => ({ k: q.key, order: mixAnswers(q).map(a => q.answers.indexOf(a)), pick: null }));
    S.run = { type: 'exam', id: 'exam', items, pos: 0, ends: Date.now() + T.exam.minutes * 60000 }; save(); renderExam();
  };
  const renderExam = () => {
    const r = S.run; if (r.items.some(x => !byKey[x.k])) { S.run = null; save(); toast('The questions changed, so the exam starts over.'); return renderMap(); }
    if (Date.now() >= r.ends) return endExam(true);
    const it = r.items[r.pos], q = byKey[it.k], n = r.items.length, last = r.pos === n - 1;
    show('exam', `<div class="bar"><i style="width:${r.items.filter(x => x.pick !== null).length / n * 100}%"></i></div>
      <section class="card pad ask solo"><div class="meta"><span>Question ${r.pos + 1} of ${n}</span><span id="clock"></span></div><h1>${fmt(q.question)}</h1>${readBtn()}
      <div class="answers" role="radiogroup" aria-label="Answers">${it.order.map((ai, i) => `<button class="answer ${it.pick === ai ? 'picked' : ''}" role="radio" aria-checked="${it.pick === ai}" data-act="pick" data-i="${i}"><b>${i + 1}</b><span>${fmt(q.answers[ai].text)}</span></button>`).join('')}</div>
      <div class="row spread"><button class="btn quiet" data-act="move" data-d="-1" ${r.pos ? '' : 'disabled'}>Back</button>${last ? '<button class="btn" data-act="hand">Hand in</button>' : '<button class="btn" data-act="move" data-d="1">Next</button>'}</div>
      ${last ? '' : '<button class="link" data-act="hand">Hand in now</button>'}</section>`);
    const tick = () => { const ms = r.ends - Date.now(); if (ms <= 0) return endExam(true); const m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60, c = document.getElementById('clock'); if (c) c.textContent = `${m}:${String(s).padStart(2, '0')} left`; };
    timer = setInterval(tick, 1000); tick();
    setSay(q.question + '. ' + it.order.map((ai, i) => `${i + 1}. ${q.answers[ai].text}`).join('. '));
  };
  const pick = i => { const it = S.run.items[S.run.pos]; if (it.order[i] === undefined) return; it.pick = it.order[i]; save(); app.querySelectorAll('.answer').forEach((b, j) => { b.classList.toggle('picked', j === +i); b.setAttribute('aria-checked', j === +i); }); app.querySelector('.bar i').style.width = S.run.items.filter(x => x.pick !== null).length / S.run.items.length * 100 + '%'; };
  const handIn = () => { const blank = S.run.items.filter(x => x.pick === null).length; ask('Hand in your exam?', blank ? `${plural(blank, 'question')} ${blank === 1 ? 'has' : 'have'} no answer yet. Blank answers count as wrong.` : 'Every question has an answer.', 'Hand in', () => endExam(false), 'Keep working'); };
  const endExam = late => {
    if (!dialog.hidden) closeDialog();
    const items = S.run.items, rows = items.map(it => { const q = byKey[it.k]; return { q, chosen: it.pick === null ? null : q.answers[it.pick], right: q.answers.find(a => a.isCorrect) }; });
    const wrong = rows.filter(x => !x.chosen || !x.chosen.isCorrect), ok = rows.length - wrong.length, pct = Math.floor(ok / rows.length * 100), pass = pct >= T.exam.pass;
    wrong.forEach(x => noteMiss(x.q.key)); S.best = Math.max(S.best || 0, pct); const out = finishStop('exam', pct >= 95 ? 1 : pct >= 88 ? .7 : .5, pass);
    result(pass ? 'You passed!' : 'Good try. Keep training.', `${pct}%: ${ok} of ${rows.length} right`, `${late ? 'Time ran out. ' : ''}${pass ? 'That is a pass on the practice exam.' : `You need ${T.exam.pass}% to pass.`}${wrong.length ? ' The ones you missed are now on your list to master.' : ''}`, pass ? S.stars.exam : null, out, 'exam');
    if (wrong.length) app.querySelector('.end').insertAdjacentHTML('beforeend', `<details class="missed"><summary>See the ${plural(wrong.length, 'question')} you missed</summary>${wrong.map(x => `<article><h2>${fmt(x.q.question)}</h2>${x.chosen ? `<div class="part wrong"><h3>Why "${fmt(x.chosen.text)}" is wrong</h3><p>${fmt(tidy(x.chosen.explanation))}</p></div>` : '<p>No answer given.</p>'}<div class="part right"><h3>Correct answer: ${fmt(x.right.text)}</h3><p>${fmt(tidy(x.right.explanation))}</p></div></article>`).join('')}</details>`);
  };

  // ---------- journal, badges, settings ----------
  const renderJournal = () => show('journal', `<h1>Field journal</h1><p class="sub">${S.animals.length} of ${Object.keys(T.animals).length} animals met. Finish stops to meet more.</p><div class="cards">${Object.entries(T.animals).map(([id, a]) => S.animals.includes(id)
    ? `<article class="card animal"><img src="adventure/media/${id}.jpg" alt="${a.name}" loading="lazy"><div class="pad"><h2>${a.name}</h2><p><strong>How to tell:</strong> ${a.tell}</p><p>${a.fact}</p>${a.call ? `<button class="chip" data-act="play" data-id="${id}">${icon('sound')} Hear it</button>` : ''}</div></article>`
    : `<article class="card animal unknown"><div class="blank">${icon('paw')}</div><div class="pad"><h2>Not met yet</h2><p>${id === T.streakAnimal ? 'Practise 3 days in a row.' : `Finish "${T.stops.find(s => s.animal === id).title}".`}</p></div></article>`).join('')}</div>`);
  const renderBadges = () => show('badges', `<h1>Badges</h1><p class="sub">${S.badges.length} of ${T.badges.length} earned</p><div class="cards small">${T.badges.map(b => `<article class="card pad badge ${S.badges.includes(b.id) ? 'got' : ''}">${icon('medal')}<div><h2>${b.name}</h2><p>${b.how}</p>${S.badges.includes(b.id) ? '<small>Earned</small>' : ''}</div></article>`).join('')}</div>`);
  const renderSettings = () => {
    const sw = (k, t, d) => `<label class="switch"><span><strong>${t}</strong><small>${d}</small></span><input type="checkbox" data-set="${k}" ${S.set[k] ? 'checked' : ''}></label>`;
    show('settings', `<h1>Settings</h1><section class="card pad">${sw('sound', 'Sound effects', 'Chimes for right and wrong answers')}${canSpeak ? sw('read', 'Read everything aloud', 'Reads each question and explanation for you') : ''}${sw('open', 'Open every stop', 'Skip ahead on the trail')}</section>
      <section class="card pad"><h2>Start over</h2><p>Clears stars, animals, badges and saved questions on this device.</p><button class="btn quiet" data-act="reset">Erase progress</button></section>
      <section class="card pad"><details><summary>Photo and sound credits</summary><p>From Wikimedia Commons. Photos were made smaller, and some sounds were shortened.</p><ul class="credits">${(window.CREDITS || []).map(c => `<li>${c.kind}, ${T.animals[c.key].name}: <a href="${esc(c.page)}" target="_blank" rel="noopener">${esc(c.title)}</a> by ${esc(c.author)}, ${c.licurl ? `<a href="${esc(c.licurl)}" target="_blank" rel="noopener">${esc(c.licence)}</a>` : esc(c.licence)}</li>`).join('')}</ul></details><p class="fine">A study aid. Always check the current Alberta hunting regulations before you go.</p></section>`);
  };
  const VIEWS = { map: renderMap, journal: renderJournal, badges: renderBadges, settings: renderSettings };

  // ---------- events ----------
  const next = () => {
    if (view === 'quiz') { if (!cur || !cur.done) return; S.run.pos >= S.run.queue.length ? endQuiz() : renderQuestion(); }
    else if (view === 'act' && act.locked) { act.i++; act.i >= act.rounds.length ? endAct() : renderAct(); }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const d = b.dataset;
    switch (d.act) {
      case 'go': VIEWS[d.v](); break;
      case 'leave': renderMap(); break;
      case 'stop': openStop(+d.i); break;
      case 'resume': resume(); break;
      case 'review': startReview(); break;
      case 'answer': answer(+d.i); break;
      case 'next': next(); break;
      case 'read': speak(sayNow); break;
      case 'play': playCall(d.id); break;
      case 'aim': doAct.aim(d.d); break;
      case 'call': doAct.call(d.v); break;
      case 'spot': doAct.spot(+d.i); break;
      case 'step': doAct.step(d.n, b); break;
      case 'pack': doAct.pack(+d.i, b); break;
      case 'exam': startExam(); break;
      case 'pick': pick(+d.i); break;
      case 'move': S.run.pos += +d.d; save(); renderExam(); break;
      case 'hand': handIn(); break;
      case 'reset': ask('Erase all progress?', 'This cannot be undone.', 'Erase', () => { const set = S.set; S = fresh(); S.set = set; save(); renderMap(); toast('Progress erased.'); }, 'Keep it'); break;
      case 'yes': { const f = dialogYes; closeDialog(); if (f) f(); break; }
      case 'no': closeDialog(); break;
    }
  });
  document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.set; if (k) { S.set[k] = e.target.checked; save(); } });
  document.addEventListener('keydown', e => {
    if (!dialog.hidden) {
      if (e.key === 'Escape') closeDialog();
      if (e.key === 'Tab') { const f = [...dialog.querySelectorAll('button')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-4]$/.test(e.key)) return;
    const b = app.querySelectorAll('.answer:not(.step)')[e.key - 1]; if (b && !b.disabled) b.click();
  });
  addEventListener('pagehide', () => { hush(); stopClip(); });

  renderMap();
})();

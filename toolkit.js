/* AI toolkit: six short questions, then a toolkit written around the answers.
   Runs in the browser. Answers are sent nowhere unless the visitor shares them. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, D, at = 0, texts = [], files = {}, KEY = 'bm_toolkit';
  var A = { name: '', role: null, task: null, hard: null, time: null, detail: '', lang: 'English', offline: false };
  var calm = window.matchMedia('(prefers-reduced-motion:reduce)');
  function e(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function low(t) { return /^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; }
  function an(t) { if (t === 'Customer support') t = 'Customer support executive'; return (/^([aeio]|HR\b|SEO\b)/i.test(t) ? 'an ' : 'a ') + low(t); }

  var COMMON = ['Business owner', 'Sales executive', 'HR executive', 'Digital marketer', 'Accountant', 'Teacher', 'Customer support', 'Dentist & clinic owner'];
  var ANYONE = [
    { name: 'Replying to messages', type: 'mail', input: 'the message I received and the facts for my answer', task: 'Write a clear reply that answers every question and ends with one next step.', example: 'A customer asks for a delivery date. The order leaves on Friday.' },
    { name: 'Writing documents', type: 'write', input: 'my rough notes and who will read them', task: 'Turn the notes into a clear document with short headings.', example: 'Notes: new leave rule, starts 1 March, apply 3 days before.' },
    { name: 'Understanding long information', type: 'research', input: 'the text I need to understand', task: 'Give me the main points, the decisions needed and any dates.', example: 'A two-page notice about new office timings.' },
    { name: 'Planning my week', type: 'plan', input: 'my tasks, deadlines and free hours', task: 'Put the tasks in order and fit them into my free hours.', example: 'Three tasks due Friday, two free hours a day.' }];
  var HARD = {
    slow: { b: 'It takes too long', s: 'it takes too long', rule: 'Give me a finished first version that I can use after one quick check. Ask me two questions at most.', why: 'You said it takes too long, so this asks for a finished first version, not a list of ideas.' },
    words: { b: 'I do not know what to write', s: 'finding the right words is hard', rule: 'Use natural, simple words. Give me two versions: one short, and one warmer.', why: 'You said the words are the hard part, so this gives you two versions to choose from.' },
    errors: { b: 'Mistakes creep in', s: 'mistakes creep in', rule: 'First compare all names, numbers and dates with what I gave you. List anything that does not match, then give the answer.', why: 'You said mistakes creep in, so this makes the AI check names, numbers and dates first.' },
    forget: { b: 'I forget or delay it', s: 'it gets forgotten or delayed', rule: 'End with a short checklist: what to do, who does it and by when.', why: 'You said it gets forgotten, so every answer ends with a checklist and dates.' } };
  var TIME = { 15: '15 minutes', 30: '30 minutes', 60: '1 hour', 120: '2 hours or more' };
  var LANG = { English: 'Reply in simple English.', Tamil: 'Reply in simple Tamil.', Tanglish: 'Reply in Tanglish: Tamil written in English letters.' };
  var HELPER = { write: 'Google Docs', mail: 'Gmail', research: 'NotebookLM', data: 'Google Sheets', plan: 'Google Calendar', creative: 'Canva', code: 'GitHub Copilot' };
  var HELPOFF = { write: 'LibreOffice', mail: 'LibreOffice', research: 'Zotero', data: 'LibreOffice', plan: 'LibreOffice', creative: 'GIMP', code: 'VS Code' };

  function skills() { return A.role.custom ? ANYONE : A.role.skills; }
  function say(t) { return A.name ? A.name + ', ' + t : t.charAt(0).toUpperCase() + t.slice(1); }
  function choices(list, key) { return '<div class="opts">' + list.map(function (o) { return '<button type="button" class="opt" data-v="' + e(o[0]) + '"' + (String(A[key]) === String(o[0]) ? ' aria-pressed="true"' : '') + '>' + e(o[1]) + '</button>'; }).join('') + '</div>'; }

  var Q = [
    { q: function () { return 'Hi. What should I call you?'; }, h: 'Your first name is enough.', body: function () { return '<form class="ask1"><input id="a-name" maxlength="30" autocomplete="given-name" aria-label="Your first name" placeholder="First name" value="' + e(A.name) + '"><button class="btn">Continue</button></form><button type="button" class="skip" data-skip>Skip this</button>'; } },
    { q: function () { return A.name ? 'Nice to meet you, ' + A.name + '. What do you do?' : 'What do you do?'; }, h: 'Pick one, or type your own.', body: function () { return '<input id="a-role" type="search" aria-label="Type your job" placeholder="Type your job" autocomplete="off"><div id="roles"></div>'; } },
    { q: function () { return 'Which task would you most like off your plate?'; }, h: function () { return 'These come up often for ' + an(A.role.name) + '.'; }, body: function () { return choices(skills().map(function (s, i) { return [i, s.name]; }), 'task'); } },
    { q: function () { return 'What makes ' + low(skills()[A.task].name) + ' hard?'; }, h: 'I will shape your prompt around this.', body: function () { return choices(Object.keys(HARD).map(function (k) { return [k, HARD[k].b]; }), 'hard'); } },
    { q: function () { return 'How much of your day does it take?'; }, h: 'A rough guess is fine.', body: function () { return choices(Object.keys(TIME).map(function (k) { return [k, TIME[k]]; }), 'time'); } },
    { q: function () { return say('tell me one thing about your work.'); }, h: 'It goes into your prompt, so the answers sound like you. Leave out private details.', body: function () { return '<form class="ask2"><textarea id="a-detail" rows="3" maxlength="240" aria-label="One thing about your work" placeholder="For example: a small team in Chennai, most customers message on WhatsApp">' + e(A.detail) + '</textarea><fieldset><legend>Which language should AI reply in?</legend><div class="chips">' + Object.keys(LANG).map(function (l) { return '<label><input type="radio" name="lang" value="' + l + '"' + (A.lang === l ? ' checked' : '') + '><span>' + l + '</span></label>'; }).join('') + '</div></fieldset><button class="btn">Build my toolkit</button></form>'; } }];

  function notes() {
    var n = [['Name', A.name], ['Work', A.role && A.role.name], ['Task', A.task !== null && A.role && skills()[A.task].name], ['Hard part', A.hard && HARD[A.hard].b], ['Time a day', A.time && TIME[A.time]], ['Replies in', at > 5 && A.lang]].filter(function (x) { return x[1]; });
    $('notes').innerHTML = n.length ? '<h2>' + (at > 5 ? 'Your answers' : 'What I know so far') + '</h2><dl>' + n.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + e(x[1]) + '</dd></div>'; }).join('') + '</dl>' : '<p class="lede">Six quick questions. Then you get a prompt, a tool and a plan made for your work. Free, and no sign-up.</p>';
  }
  function roles() {
    var q = $('a-role').value.trim(), l = D.professions.filter(function (p) { return q ? (p.name + ' ' + p.keys + ' ' + p.industry).toLowerCase().indexOf(q.toLowerCase()) > -1 : COMMON.indexOf(p.name) > -1; });
    var rank = function (p) { var n = ' ' + p.name.toLowerCase(), k = ' ' + (p.keys + ' ' + p.industry).toLowerCase(), t = ' ' + q.toLowerCase(); return n.indexOf(t) > -1 ? 0 : k.indexOf(t) > -1 ? 1 : 2; };
    if (q) l = l.map(function (p, i) { return [rank(p), i, p]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; });
    l = l.slice(0, 8);
    var own = q && !l.some(function (p) { return p.name.toLowerCase() === q.toLowerCase(); });
    $('roles').innerHTML = '<div class="opts">' + l.map(function (p) { return '<button type="button" class="opt" data-r="' + p.id + '">' + e(p.name) + '</button>'; }).join('') + (own ? '<button type="button" class="opt own" data-own="1">Use “' + e(q) + '”</button>' : '') + '</div>';
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ A: A, at: at })); } catch (x) {} }

  function step(focus) {
    save(); notes(); $('tk').className = 'tk'; $('badger').src = 'badger.webp';
    var s = Q[at];
    $('stage').innerHTML = '<div class="bar-p" role="progressbar" aria-label="Question" aria-valuemin="1" aria-valuemax="6" aria-valuenow="' + (at + 1) + '"><i style="width:' + (at + 1) / 6 * 100 + '%"></i></div><p class="count">Question ' + (at + 1) + ' of 6' + (at ? '<button type="button" class="skip" data-back>Back</button>' : '') + '</p><div class="q"><h2 tabindex="-1" id="q">' + e(s.q()) + '</h2><p class="hint2">' + e(typeof s.h === 'function' ? s.h() : s.h) + '</p>' + s.body() + '</div>';
    if (at === 1) { roles(); $('a-role').addEventListener('input', roles); $('a-role').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); var b = $('roles').querySelector('.opt'); if (b && this.value.trim()) b.click(); } }); }
    if (focus) { $('q').focus({ preventScroll: true }); var t = $('stage').getBoundingClientRect().top; if (t < 0 || t > innerHeight * .6) $('stage').scrollIntoView({ block: 'start' }); }
  }
  function next() { at++; if (at < 6) step(true); else build(); }
  function build() {
    save(); notes(); $('tk').className = 'tk busy';
    $('stage').innerHTML = '<div class="making" role="status"><h2>' + e(say('putting your toolkit together')) + '</h2><p>' + e(skills()[A.task].name) + ', for ' + e(an(A.role.name)) + '</p><div class="bar-p"><i></i></div></div>';
    setTimeout(function () { result(true); }, calm.matches ? 0 : 1300);
  }

  function prompt(s, main) {
    return 'I am ' + an(A.role.name) + '.' + (A.detail ? ' About my work: ' + A.detail.replace(/[.\s]+$/, '') + '.' : '') + '\n\nHelp me with: ' + low(s.name) + '.\nI will give you: ' + low(s.input) + '.\nWhat to do: ' + s.task + '\n\n' + (main ? HARD[A.hard].rule + '\n' : '') + 'Use only the facts I give you. Mark anything missing as [check].\n' + LANG[A.lang] + '\n\nStart with this practice example, then ask me for my real details:\n' + s.example;
  }
  function tool(n) { return D.tools.filter(function (t) { return t.name === n; })[0]; }
  function copyBtn(t, label, cls) { texts.push(t); return '<button type="button" class="' + cls + '" data-c="' + (texts.length - 1) + '">' + label + '</button>'; }

  function result(focus) {
    texts = []; $('tk').className = 'tk done'; $('badger').src = 'badger-smile.webp';
    var s = skills()[A.task], type = s.type, mins = +A.time, hours = Math.round(mins * 22 / 60), H = HARD[A.hard];
    var ai = tool(A.offline ? 'Ollama' : (type === 'mail' || type === 'data' ? 'Gemini' : 'ChatGPT')), help = tool((A.offline ? HELPOFF : HELPER)[type]);
    var want = A.hard === 'forget' ? ['mail', 'plan'] : [type], sheet = D.automations.filter(function (a) { return want.indexOf(a.type) > -1; })[0] || D.automations.filter(function (a) { return a.type === 'all'; })[0];
    var p = prompt(s, true), name = low(s.name), job = an(A.role.name);
    var plan = [['Today, 10 minutes', 'Paste the prompt into ' + ai.name + ' and run the practice example.'], ['Tomorrow', 'Use it for your real ' + name + ', without private details. Note how long it takes.'], ['After five tries', 'Compare with your usual ' + TIME[A.time].replace(' or more', '') + ' a day. Keep it if it is quicker and still right.']];
    var all = 'AI TOOLKIT' + (A.name ? ' FOR ' + A.name.toUpperCase() : '') + '\n' + A.role.name + ': ' + s.name + '\n\nMY PROMPT\n' + p + '\n\nMY TOOLS\n' + ai.name + ': ' + ai.url + '\n' + help.name + ': ' + help.url + '\n\nMY SHEET HELPER: ' + sheet.name + '\nHeaders: ' + sheet.headers + '\nCell D2: ' + sheet.formula + '\n\nMY PLAN\n' + plan.map(function (x) { return x[0] + ': ' + x[1]; }).join('\n') + '\n\nMade at badgermind.in/toolkit.html';
    var hi = 'Hi Chanakian! ' + (A.name ? 'I am ' + A.name + ', ' : 'I am ') + job + '. I made an AI toolkit for ' + name + ' on your website. It takes me about ' + TIME[A.time] + ' a day and ' + H.s + '. Can you help me set it up?';
    var more = skills().filter(function (x) { return x !== s; });
    $('stage').innerHTML = '<div class="res"><h2 tabindex="-1" id="q">' + e(say('start with ' + name + '.')) + '</h2>' +
      '<p class="lede">You are ' + e(job) + '. This takes you about ' + e(TIME[A.time]) + ' a day, and ' + e(H.s) + '. That is around ' + hours + ' hours a month, so it is a good place to begin.</p>' +
      '<div class="acts">' + copyBtn(all, 'Copy my toolkit', 'btn line') + '<a class="btn line" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(all) + '">Send to WhatsApp</a><button type="button" class="skip" data-again>Change my answers</button></div>' +
      '<section class="main"><h3>Your prompt</h3><p>' + e(H.why) + '</p><pre>' + e(p) + '</pre><div class="acts">' + copyBtn(p, 'Copy prompt', 'btn sun') + '<a class="btn line" href="' + e(ai.url) + '" target="_blank" rel="noopener">Open ' + e(ai.name) + '</a></div></section>' +
      '<div class="pair"><section><h3>' + e(ai.name) + ' and ' + e(help.name) + '</h3><p>Use ' + e(ai.name) + ' for the prompt. ' + e(help.name) + ': ' + e(low(help.use)) + '</p><details><summary>How to start</summary><p><b>' + e(ai.name) + ':</b> ' + e(ai.steps) + ' ' + e(ai.limit) + '</p><p><b>' + e(help.name) + ':</b> ' + e(help.steps) + ' ' + e(help.limit) + '</p></details><label class="sw"><input type="checkbox" id="off"' + (A.offline ? ' checked' : '') + '> I cannot use online AI at work</label></section>' +
      '<section><h3>A sheet to keep you on track</h3><p>' + e(sheet.name) + ': ' + e(low(sheet.out)) + '</p><details><summary>Set it up</summary><p>Put these headers in row 1: ' + e(sheet.headers.split(',').join(', ')) + '. Then paste this into cell D2.</p><pre class="f">' + e(sheet.formula) + '</pre>' + copyBtn(sheet.formula, 'Copy formula', 'copy-b') + '</details></section></div>' +
      '<section><h3>' + (A.name ? e(A.name) + '’s first week' : 'Your first week') + '</h3><ol class="plan">' + plan.map(function (x) { return '<li><b>' + e(x[0]) + '</b>' + e(x[1]) + '</li>'; }).join('') + '</ol></section>' +
      '<section><h3>When you are ready for more</h3>' + more.map(function (x) { return '<details><summary>' + e(x.name) + '</summary><pre>' + e(prompt(x)) + '</pre>' + copyBtn(prompt(x), 'Copy prompt', 'copy-b') + '</details>'; }).join('') + '</section>' +
      '<section class="help"><h3>' + e(say('want this set up for you?')) + '</h3><p>Chanakian can connect it to your own tools and show you or your team how to use it.</p><div class="acts"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/918056327917?text=' + encodeURIComponent(hi) + '">Ask Chanakian on WhatsApp</a><a class="btn line" href="contact.html#toolkit">Send an enquiry</a></div></section>' +
      '<p class="note">Never paste passwords, customer or patient records, or confidential files into an AI tool. Check every answer before you use it. This toolkit is put together from the Badgermind library using your answers.</p></div>';
    $('off').addEventListener('change', function () { A.offline = this.checked; save(); result(); $('off').focus(); });
    if (focus) { $('q').focus({ preventScroll: true }); $('tk').scrollIntoView({ block: 'start' }); if (window.gtag) gtag('event', 'toolkit_built', { job: A.role.custom ? 'Other' : A.role.name }); }
  }

  function flash(b, t) { var o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = t; clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = o; }, 1800); }
  function copy(b, t) {
    var old = function () { var x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (er) {} x.remove(); b.focus(); flash(b, ok ? 'Copied' : 'Select and copy'); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { flash(b, 'Copied'); }, old); else old();
  }
  document.addEventListener('click', function (ev) { var b = ev.target.closest('[data-file]'); if (!b || !files[b.dataset.file]) return;
    var t = files[b.dataset.file];
    if (b.dataset.file === 'instructions' && at === 6) t += '\n\nWhat you already know about me: I am ' + an(A.role.name) + '. My first task is ' + low(skills()[A.task].name) + '. It takes about ' + TIME[A.time] + ' a day, and ' + HARD[A.hard].s + '.' + (A.detail ? ' About my work: ' + A.detail.replace(/[.\s]+$/, '') + '.' : '') + ' ' + LANG[A.lang] + ' Do not ask me these again. Start from here.';
    copy(b, t);
  });
  $('stage').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.c) copy(b, texts[d.c]);
    else if ('back' in d) { at--; step(true); }
    else if ('again' in d) { at = 0; step(true); $('tk').scrollIntoView({ block: 'start' }); }
    else if ('skip' in d) { A.name = ''; next(); }
    else if (d.r || d.own) { var r = d.own ? { name: $('a-role').value.trim().slice(0, 40), custom: true } : D.professions.filter(function (p) { return p.id === +d.r; })[0]; if (!A.role || A.role.name !== r.name) A.task = null; A.role = r; next(); }
    else if (d.v) { A[['', '', 'task', 'hard', 'time'][at]] = at === 2 ? +d.v : d.v; next(); }
  });
  $('stage').addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (at === 0) { A.name = $('a-name').value.trim(); next(); }
    else { A.detail = $('a-detail').value.replace(/\s+/g, ' ').trim(); A.lang = document.querySelector('input[name=lang]:checked').value; next(); }
  });
  ['instructions', 'catalogue'].forEach(function (n) { fetch('kit/' + n + '.txt').then(function (r) { return r.text(); }).then(function (t) { files[n] = t; }); });
  fetch('kit/catalogue.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    D = d;
    try { var o = JSON.parse(sessionStorage.getItem(KEY)); if (o && o.at > 0 && o.at < 7) { A = o.A; at = o.at; } } catch (x) {}
    if (at === 6) { notes(); result(); } else step();
  }).catch(function () { $('stage').innerHTML = '<p class="lede">The toolkit did not load. Refresh the page to try again.</p>'; });
})();

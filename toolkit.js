/* AI toolkit: questions change with the job, and every answer changes the result.
   Runs in the browser. Answers are sent nowhere unless the visitor shares them.
   Content lives in kit/toolkit.json. Skill downloads live in kit/skills/. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, D, at = 0, texts = [], KEY = 'bm_toolkit2', LAST = 7;
  var A = { name: '', job: null, own: '', a: [null, null], prob: null, probOwn: '', ai: '', apps: [], detail: '', lang: 'English' };
  var calm = window.matchMedia('(prefers-reduced-motion:reduce)');
  function e(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function low(t) { return /^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; }
  function up(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function an(t) { if (t === 'Customer support') t = 'Customer support executive'; return (/^([aeio]|HR\b|SEO\b)/i.test(t) ? 'an ' : 'a ') + low(t); }
  function you(t) { return t.replace(/^I am\b/, 'You are').replace(/^I\b/, 'You').replace(/^We\b/, 'You').replace(/^(My|Our)\b/, 'Your').replace(/\breach me\b/, 'reach you'); }
  function uniq(l) { return l.filter(function (x, i) { return x && l.indexOf(x) === i; }); }
  function clean(t) { return t.replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim(); }

  var COMMON = ['Business owner', 'Dentist & clinic owner', 'Sales executive', 'Chartered accountant', 'Teacher', 'Digital marketer', 'Lawyer', 'HR executive'];
  var LANG = { English: 'Reply in simple English.', Tamil: 'Reply in simple Tamil.', Tanglish: 'Reply in Tanglish: Tamil written in English letters.' };
  var AI = { chatgpt: 'ChatGPT', claude: 'Claude', gemini: 'Gemini', none: 'I have not started yet', offline: 'Online AI is not allowed at my work' };
  /* For a job we do not have in the library */
  var ANY = { name: '', custom: true, qs: [['I work', 'How do you work?', [['on my own', 'Everything must be doable by one person'], ['in a small team', 'Say who does each step, in a team of a few people'], ['in a large organisation', 'Include approvals and written records']]],
    ['Most of my day goes on', 'Where does most of your day go?', [['talking to customers', 'Use short, polite words that sound natural when spoken'], ['paperwork and documents', 'Use clear headings and list what is missing'], ['numbers and records', 'Show each calculation so I can check it'], ['making or fixing things', 'Keep instructions short, with safety first']]]],
    probs: [['Replying to the same messages', 'From the messages I paste, list the most common questions and write one short reply for each. Mark the ones that need my personal answer.', 'ten recent messages with names removed', 'Read each reply once before you send it', 'minutes spent on messages per day', ['wabiz', 'chatgpt'], ['draft-response'], ['gmail', 'drive']],
      ['Writing documents and reports', 'Turn my rough notes into a clear one-page document with short headings, and list anything missing.', 'your notes and who will read them', 'Check names, numbers and dates', 'minutes per document', ['claude', 'gemini'], ['process-doc'], ['drive', 'gmail']],
      ['Finding new customers', 'Ask me five questions about what I offer and who buys it. Then suggest three simple ways to find more such people nearby, with the first message for each.', 'what you offer, your area and your best customers', 'Promise only what you can deliver', 'new enquiries per week', ['gbp', 'canva', 'wabiz'], ['offers', 'social'], ['canva', 'sheets']],
      ['Keeping track of work and money', 'Design a simple tracker for my work: columns, one example row, and the three numbers I should check every week.', 'the things you need to track', 'Test it with five real entries', 'entries missed per week', ['sheets', 'gemini'], ['tasks', 'cash-flow'], ['sheets', 'calendar']]] };

  function job() { return A.job === 'own' ? Object.assign({}, ANY, { name: A.own }) : D.jobs.filter(function (j) { return j.id === A.job; })[0]; }
  function prob() {
    if (A.prob === 'own') return [A.probOwn, 'Ask me up to three short questions about this problem. Then give me the likely cause, the one step to change first and the exact words, table or checklist I need for it.', 'how you do it today and where it goes wrong', 'Try it on one real case before you change everything', 'times this problem happens per week', ['claude', 'notebooklm', 'sheets'], ['process-fix', 'process-doc'], ['drive', 'sheets']];
    return job().probs[A.prob];
  }
  /* What each answer changes: the prompt line, a tool and a connector */
  function facts() { return [0, 1].map(function (i) { var v = A.a[i]; if (v == null) return null; var q = job().qs[i], o = q[2].filter(function (x) { return x[0] === v; })[0], u = D.use[v] || []; return { stem: q[0], v: v, fit: o ? o[1] : '', tool: u[0], conn: u[1] }; }).filter(Boolean); }
  function mainAI() { if (A.ai === 'offline') return 'ollama'; if (D.tools[A.ai]) return A.ai; return prob()[5].filter(function (t) { return AI[t]; })[0] || 'chatgpt'; }
  function appList() { var j = job(), l = []; j.probs.forEach(function (p, i) { if (i === A.prob) l = p[7].concat(l); else l = l.concat(p[7]); }); return uniq(facts().map(function (f) { return f.conn; }).concat(l)).slice(0, 9); }
  function say(t) { return A.name ? A.name + ', ' + t : up(t); }

  function choice(v, label, on, cls) { return '<button type="button" class="opt' + (cls || '') + '" data-v="' + e(v) + '"' + (on ? ' aria-pressed="true"' : '') + '>' + e(label) + '</button>'; }
  function other(id, label, val, ph) { return '<details class="other"' + (val ? ' open' : '') + '><summary>' + label + '</summary><form class="ask1 ask-o"><input id="' + id + '" maxlength="90" aria-label="' + label + '" placeholder="' + ph + '" value="' + e(val) + '"><button class="btn">Continue</button></form></details>'; }
  function chip(type, name, v, label, on) { return '<label><input type="' + type + '" name="' + name + '" value="' + e(v) + '"' + (on ? ' checked' : '') + '><span>' + e(label) + '</span></label>'; }
  function profQ(i) {
    return { q: function () { return job().qs[i][1]; }, h: function () { return i ? 'This decides which tools fit you.' : A.job === 'own' ? 'This shapes your prompt.' : 'A question only for ' + (/s$/.test(job().name) ? job().name : 'your work as ' + an(job().name)) + '.'; }, body: function () {
      var o = job().qs[i][2], known = o.some(function (x) { return x[0] === A.a[i]; });
      return '<div class="opts">' + o.map(function (x) { return choice(x[0], up(x[0]), A.a[i] === x[0]); }).join('') + '</div>' + other('a-other', 'Something else', known ? '' : A.a[i] || '', 'Type your answer');
    } };
  }
  var Q = [
    { q: function () { return 'Hi. What should I call you?'; }, h: 'Your first name is enough.', body: function () { return '<form class="ask1"><input id="a-name" maxlength="30" autocomplete="given-name" aria-label="Your first name" placeholder="First name" value="' + e(A.name) + '"><button class="btn">Continue</button></form><button type="button" class="skip" data-skip>Skip this</button>'; } },
    { q: function () { return A.name ? 'Nice to meet you, ' + A.name + '. What do you do?' : 'What do you do?'; }, h: 'The next questions depend on this.', body: function () { return '<input id="a-role" type="search" aria-label="Type your job" placeholder="Type your job" autocomplete="off"><div id="roles"></div>'; } },
    profQ(0), profQ(1),
    { q: function () { return 'What would help you most right now?'; }, h: function () { var f = facts()[0]; return f ? you(f.stem) + ' ' + f.v + '. Pick the problem that costs you the most.' : 'Pick the problem that costs you the most.'; }, body: function () { return '<div class="opts one">' + job().probs.map(function (p, i) { return choice(i, p[0], A.prob === i); }).join('') + '</div>' + other('a-other', 'My problem is different', A.probOwn, 'For example: orders get mixed up'); } },
    { q: function () { return 'What do you use today?'; }, h: 'Your set-up steps will match this.', body: function () {
      return '<form class="ask2" id="f-use"><fieldset><legend>Which AI do you use most?</legend><div class="chips">' + Object.keys(AI).map(function (k) { return chip('radio', 'ai', k, AI[k], (A.ai || 'none') === k); }).join('') + '</div></fieldset><fieldset><legend>Which of these do you already use? Pick any.</legend><div class="chips">' + appList().map(function (k) { return chip('checkbox', 'app', k, D.conns[k][0], A.apps.indexOf(k) > -1); }).join('') + '</div></fieldset><button class="btn">Continue</button></form>'; } },
    { q: function () { return say('tell me one thing only you would know.'); }, h: 'It goes into your prompt, so the answers sound like you. Leave out private details.', body: function () { return '<form class="ask2" id="f-last"><textarea id="a-detail" rows="3" maxlength="240" aria-label="One thing about your work" placeholder="For example: we are near Velachery station, and most people message after 7 pm">' + e(A.detail) + '</textarea><fieldset><legend>Which language should AI reply in?</legend><div class="chips">' + Object.keys(LANG).map(function (l) { return chip('radio', 'lang', l, l, A.lang === l); }).join('') + '</div></fieldset><button class="btn">Build my toolkit</button></form>'; } }];

  function notes() {
    var n = [['Name', A.name], ['Work', A.job != null && job().name]];
    if (A.job != null) facts().forEach(function (f) { n.push([you(f.stem), f.v]); });
    if (A.prob != null) n.push(['Problem', prob()[0]]);
    if (at > 5) n.push(['AI', { none: 'Just starting', offline: 'Offline only' }[A.ai] || AI[A.ai]]);
    n = n.filter(function (x) { return x[1]; });
    $('notes').innerHTML = n.length ? '<h2>' + (at >= LAST ? 'Your answers' : 'What I know so far') + '</h2><dl>' + n.map(function (x) { return '<div><dt>' + e(x[0]) + '</dt><dd>' + e(x[1]) + '</dd></div>'; }).join('') + '</dl>' : '<p class="lede">Tell me your work. I will ask what matters in your job, then pick the AI tools, prompts, skills and connectors that fit. Free, and no sign-up.</p>';
  }
  function roles() {
    var q = $('a-role').value.trim(), t = ' ' + q.toLowerCase();
    var rank = function (p) { return (' ' + p.name + ' ' + p.keys + ' ').toLowerCase().indexOf(t + ' ') > -1 && (' ' + p.name.toLowerCase()).indexOf(t) < 0 ? .5 : (' ' + p.name.toLowerCase()).indexOf(t) > -1 ? 0 : (' ' + p.keys.toLowerCase()).indexOf(t) > -1 ? 1 : (p.name + p.keys).toLowerCase().indexOf(q.toLowerCase()) > -1 ? 2 : 9; };
    var l = q ? D.jobs.map(function (p, i) { return [rank(p), i, p]; }).filter(function (x) { return x[0] < 9; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; }) : COMMON.map(function (n) { return D.jobs.filter(function (p) { return p.name === n; })[0]; });
    var own = q && !l.some(function (p) { return p.name.toLowerCase() === q.toLowerCase(); });
    $('roles').innerHTML = '<div class="opts">' + l.slice(0, 8).map(function (p) { return '<button type="button" class="opt" data-r="' + p.id + '">' + e(p.name) + '</button>'; }).join('') + (own ? '<button type="button" class="opt own" data-own="1">Use “' + e(q) + '”</button>' : '') + '</div>' + (q ? '' : '<details class="other"><summary>See all ' + D.jobs.length + ' jobs</summary><div class="chips all">' + D.jobs.slice().sort(function (a, b) { return a.name < b.name ? -1 : 1; }).map(function (p) { return '<button type="button" class="chip" data-r="' + p.id + '">' + e(p.name) + '</button>'; }).join('') + '</div></details>');
  }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ A: A, at: at })); } catch (x) {} }

  function step(focus) {
    save(); notes(); $('tk').className = 'tk'; $('badger').src = 'badger.webp';
    var s = Q[at];
    $('stage').innerHTML = '<div class="bar-p" role="progressbar" aria-label="Question" aria-valuemin="1" aria-valuemax="' + LAST + '" aria-valuenow="' + (at + 1) + '"><i style="width:' + (at + 1) / LAST * 100 + '%"></i></div><p class="count">Question ' + (at + 1) + ' of ' + LAST + (at ? '<button type="button" class="skip" data-back>Back</button>' : '') + '</p><div class="q"><h2 tabindex="-1" id="q">' + e(s.q()) + '</h2><p class="hint2">' + e(typeof s.h === 'function' ? s.h() : s.h) + '</p>' + s.body() + '</div>';
    if (at === 1) { roles(); $('a-role').addEventListener('input', roles); $('a-role').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); var b = $('roles').querySelector('.opt'); if (b && this.value.trim()) b.click(); } }); }
    if (focus) { $('q').focus({ preventScroll: true }); var t = $('stage').getBoundingClientRect().top; if (t < 0 || t > innerHeight * .6) $('stage').scrollIntoView({ block: 'start' }); }
  }
  function next() { at++; if (at < LAST) step(true); else build(); }
  function build() {
    save(); notes(); $('tk').className = 'tk busy';
    $('stage').innerHTML = '<div class="making" role="status"><h2>' + e(say('putting your toolkit together')) + '</h2><p>' + 'For ' + e(an(job().name)) + ': ' + e(low(prob()[0])) + '</p><div class="bar-p"><i></i></div></div>';
    setTimeout(function () { result(true); }, calm.matches ? 0 : 1300);
  }

  function about() { return 'I am ' + an(job().name) + '. ' + facts().map(function (f) { return f.stem + ' ' + f.v + '. '; }).join('') + (A.detail ? 'About my work: ' + clean(A.detail) + '.' : ''); }
  function prompt(p) {
    var f = facts().filter(function (x) { return x.fit; });
    return about().trim() + '\n\nMy problem: ' + low(p[0]) + '.\n\nWhat I need: ' + p[1] + '\n' + (f.length ? '\nMake it fit my work:\n' + f.map(function (x) { return '- ' + x.fit + '.'; }).join('\n') + '\n' : '') + '\nI will give you: ' + p[2] + '.\nUse only the facts I give you. Mark anything missing as [check]. ' + LANG[A.lang] + '\n\nFirst ask me for what you need, one question at a time. Then give me the finished answer.';
  }
  function copyBtn(t, label, cls) { texts.push(t); return '<button type="button" class="' + cls + '" data-c="' + (texts.length - 1) + '">' + label + '</button>'; }

  /* The visitor's own skill: a small zip file made in the browser */
  function skillName() { return ('my-' + job().name + '-helper').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, ''); }
  function skillText() {
    var p = prob(), f = facts();
    var d = 'Use for my daily work as ' + an(job().name) + ', and most of all when I ask about this problem: ' + low(p[0]) + '.';
    return '---\nname: ' + (skillName().length > 9 ? skillName() : 'my-work-helper') + '\ndescription: ' + JSON.stringify(d.replace(/[<>]/g, '')) + '\n---\n\n# My work\n\n' + about().trim() + '\n\n# My main problem\n\n' + p[0] + '\n\n# What to do\n\n1. Ask for: ' + p[2] + '. Ask one question at a time and skip what I already gave.\n2. ' + p[1] + '\n3. Compare names, numbers and dates with what I gave you. Mark anything missing as [check].\n4. End with this reminder: ' + p[3] + '.\n\n# How I like it\n\n' + f.filter(function (x) { return x.fit; }).map(function (x) { return '- ' + x.fit + '.\n'; }).join('') + '- ' + LANG[A.lang] + '\n- Keep it short and ready to use.\n\n# Never\n\n- Do not invent facts, names, prices, laws or results.\n- Do not ask for passwords, ID numbers or private records.\n\n# Success\n\nOnce a week, ask me for this number: ' + p[4] + '.\n';
  }
  function zip(path, text) {
    var enc = new TextEncoder(), n = enc.encode(path), b = enc.encode(text), c = -1, i, k;
    for (i = 0; i < b.length; i++) { c ^= b[i]; for (k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); } c = (c ^ -1) >>> 0;
    function rec(l) { var o = []; l.forEach(function (x) { for (var j = 0; j < x[1]; j++) o.push(x[0] >>> 8 * j & 255); }); return new Uint8Array(o); }
    var core = [[20, 2], [2048, 2], [0, 2], [0, 2], [0x5D97, 2], [c, 4], [b.length, 4], [b.length, 4], [n.length, 2], [0, 2]];
    var h = rec([[0x04034b50, 4]].concat(core)), t = rec([[0x02014b50, 4], [20, 2]].concat(core, [[0, 2], [0, 2], [0, 2], [0, 4], [0, 4]]));
    return new Blob([h, n, b, t, n, rec([[0x06054b50, 4], [0, 4], [1, 2], [1, 2], [t.length + n.length, 4], [h.length + n.length + b.length, 4], [0, 2]])], { type: 'application/zip' });
  }
  function saveSkill(b) { var t = skillText(), n = /name: (.*)/.exec(t)[1], a = document.createElement('a'); a.href = URL.createObjectURL(zip(n + '/SKILL.md', t)); a.download = n + '.zip'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); flash(b, 'Saved'); }

  var ADDSKILL = {
    claude: ['In Claude, open Settings, then Capabilities, and turn on code execution.', 'Open Customize, then Skills. Choose +, then Create skill, then Upload a skill.', 'Pick the ZIP file you downloaded, and turn it on.'],
    chatgpt: ['In ChatGPT, open Skills, choose Add, then Upload from your computer.', 'Pick the ZIP file you downloaded.', 'No Skills page on your plan? Make a Project and paste the text of SKILL.md into its instructions.'],
    gemini: ['In Gemini, open the Skills page.', 'Choose Upload and pick the file. You can also choose Create manually and paste the text of SKILL.md.', 'It needs a personal Google account.'] };
  var ADDCONN = {
    claude: ['In Claude, open Customize, then Connectors.', 'Search for the app, choose Connect and sign in to it.'],
    chatgpt: ['In ChatGPT, open Plugins in the side menu.', 'Search for the app, choose Connect and sign in. Which apps you see depends on your plan.'],
    gemini: ['In Gemini, open Settings, then Connected Apps.', 'Turn on Google Workspace to use Gmail, Calendar, Drive and Sheets.'] };
  function ol(l) { return '<ol class="how">' + l.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ol>'; }

  function connRow(k, ai) {
    var c = D.conns[k], has = ai === 'claude' ? !!c[1] : ai === 'chatgpt' ? c[2] === '1' : c[3] === '1', used = A.apps.indexOf(k) > -1;
    var url = /^http/.test(c[1]) ? c[1] : 'https://claude.com/marketplace/connectors/' + c[1];
    var where = [c[1] && 'Claude', c[2] === '1' && 'ChatGPT', c[3] === '1' && 'Gemini'].filter(Boolean).join(', ');
    return { has: has, used: used, html: '<li><div><h4>' + e(c[0]) + (used ? ' <em>You use this</em>' : '') + '</h4><p>Then ask: “' + e(c[4]) + '”</p><p class="meta">Works with ' + where + (has ? '' : '. Not found for ' + AI[ai] + ', so export a file from ' + e(c[0]) + ' and upload that') + '</p></div>' + (ai === 'claude' && c[1] ? '<a class="copy-b" href="' + e(url) + '" target="_blank" rel="noopener" aria-label="Add ' + e(c[0]) + ' to Claude">Add</a>' : '') + '</li>' };
  }

  function result(focus) {
    texts = []; $('tk').className = 'tk done'; $('badger').src = 'badger-smile.webp';
    var p = prob(), F = facts(), ai = mainAI(), off = A.ai === 'offline', aiN = D.tools[ai][0], set = AI[ai] && !off ? ai : 'claude', pr = prompt(p), jobN = an(job().name);
    var why = {}; F.forEach(function (f) { if (f.tool) why[f.tool] = 'Because you said ' + f.v; });
    /* First what the answers and the problem call for, then what else suits this job, Indian tools first */
    var rest = function (n) { return job().probs.reduce(function (l, x) { return x === p ? l : l.concat(x[n]); }, []); };
    var india = function (t) { return D.tools[t][4] ? 0 : 1; };
    var first = uniq(F.map(function (f) { return f.tool; }).concat(p[5])).filter(function (t) { return !AI[t]; });
    var market = off ? ['ollama'] : uniq(first.concat(uniq(rest(5)).filter(function (t) { return !AI[t]; }).sort(function (x, y) { return india(x) - india(y); }))).slice(0, Math.max(first.length, 6));
    var conns = off ? [] : uniq(F.map(function (f) { return f.conn; }).concat(p[7].filter(function (k) { return A.apps.indexOf(k) > -1; }), p[7], A.apps, appList())).map(function (k) { return connRow(k, set); });
    conns.sort(function (x, y) { return y.used - x.used || y.has - x.has; }); conns = conns.slice(0, 5);
    var sk = uniq(p[6].concat(rest(6))).slice(0, 4), st = skillText();
    var check = 'Check the answer you just gave me before I use it.\n1. Compare every name, number and date with what I gave you, and list anything that does not match.\n2. List each thing you assumed.\n3. Remember this rule for my work: ' + p[3] + '.\n4. Tell me the one part I must check myself.\nThen give me the corrected version only.';
    var habit = 'We have now worked on this problem: ' + low(p[0]) + '. Turn what worked into a one-page routine for ' + jobN + '.\nInclude: when to do it, the steps, what to paste into AI, what a person must check, and what to do when it goes wrong.\nUse this number to see if it works: ' + p[4] + '.\n' + (F[0] && F[0].fit ? F[0].fit + '.\n' : '') + LANG[A.lang];
    var plan = [['Today', 'Write down this number as it is now: ' + p[4] + '. Then run the first prompt once.'], ['This week', 'Use it on five real cases. ' + p[3] + '.'], ['Next week', 'Check the number again. If it is better, add ' + (off ? 'the routine prompt' : 'your own skill') + ' and make it a habit.']];
    var toolLine = function (t) { var x = D.tools[t]; return x[0] + ': ' + x[2] + ' (' + x[3] + ') ' + x[1]; };
    var all = 'AI TOOLKIT' + (A.name ? ' FOR ' + A.name.toUpperCase() : '') + '\n' + about().trim() + '\nProblem: ' + p[0] + '\n\nMY PROMPT\n' + pr + '\n\nTOOLS FOR MY WORK\n' + uniq([ai].concat(market)).map(toolLine).join('\n') + (sk.length ? '\n\nREADY SKILLS\n' + sk.map(function (k) { var s = D.skills[k]; return s[0] + ': ' + s[1] + ' https://badgermind.in/' + s[4]; }).join('\n') : '') + '\n\nMY PLAN\n' + plan.map(function (x) { return x[0] + ': ' + x[1]; }).join('\n') + '\n\nMade at badgermind.in/toolkit.html';
    var hi = 'Hi Chanakian! ' + (A.name ? 'I am ' + A.name + ', ' : 'I am ') + jobN + '. ' + F.map(function (f) { return f.stem + ' ' + f.v + '.'; }).join(' ') + ' My problem: ' + low(p[0]) + '. I made an AI toolkit on your website. Can you help me set it up?';
    var more = job().probs.filter(function (x) { return x !== p; });
    var legal = sk.some(function (k) { return ['review-contract', 'nda', 'legal-risk', 'case-brief', 'contract-check', 'offer', 'statements', 'journal'].indexOf(k) > -1; });

    $('stage').innerHTML = '<div class="res"><h2 tabindex="-1" id="q">' + e(A.name ? A.name + ', here is your toolkit' : 'Here is your toolkit') + '</h2>' +
      '<p class="lede">Made for ' + e(jobN) + ' facing this: ' + e(low(p[0])) + '.</p>' +
      (F.some(function (f) { return f.fit; }) ? '<ul class="heard">' + F.filter(function (f) { return f.fit; }).map(function (f) { return '<li><b>' + e(you(f.stem) + ' ' + f.v) + '</b><span>So your prompt adds “' + e(f.fit) + '.”</span></li>'; }).join('') + '</ul>' : '') +
      '<nav class="jump" aria-label="In your toolkit"><a href="#t-prompt">Prompts</a><a href="#t-tools">AI tools</a>' + (off ? '' : '<a href="#t-skills">Skills</a><a href="#t-conn">Connectors</a>') + '<a href="#t-plan">Your plan</a></nav>' +
      '<section class="main" id="t-prompt"><h3>Your prompt</h3><p>Paste this into ' + e(aiN) + '. It already knows your work.</p><pre>' + e(pr) + '</pre><div class="acts">' + copyBtn(pr, 'Copy prompt', 'btn sun') + '<a class="btn line" href="' + e(D.tools[ai][1]) + '" target="_blank" rel="noopener">Open ' + e(aiN) + '</a></div></section>' +
      '<section><h3>Two follow-up prompts</h3><details><summary>Check the answer before you use it</summary><pre>' + e(check) + '</pre>' + copyBtn(check, 'Copy prompt', 'copy-b') + '</details><details><summary>Turn it into a routine</summary><pre>' + e(habit) + '</pre>' + copyBtn(habit, 'Copy prompt', 'copy-b') + '</details></section>' +
      '<section id="t-tools"><h3>AI and apps that suit ' + e(jobN) + '</h3><p>' + (off ? 'Since online AI is not allowed, start with one that stays on your computer. Ask your IT team first.' : 'Use ' + e(aiN) + ' for the prompt. These do the special work around it.') + '</p><ul class="rows">' + market.map(function (t) { var x = D.tools[t]; return '<li><div><h4>' + e(x[0]) + '</h4><p>' + e(x[2]) + '</p><p class="meta">' + e(x[3]) + (x[4] ? '. For India' : '') + (why[t] ? '. <b>' + e(why[t]) + '</b>' : p[5].indexOf(t) > -1 ? '. <b>For this problem</b>' : '') + '</p></div><a class="copy-b" href="' + e(x[1]) + '" target="_blank" rel="noopener">Visit</a></li>'; }).join('') + '</ul></section>' +
      (off ? '' : '<section id="t-skills"><h3>Skills to add to ' + AI[set] + '</h3><p>A skill teaches your AI one job, so you do not explain it every time.</p><div class="mine"><div><h4>' + (A.name ? e(A.name) + '’s own skill' : 'Your own skill') + '</h4><p>Written from your answers, to fix this: ' + e(low(p[0])) + '.</p></div><div class="acts"><button type="button" class="btn" data-skill>Download my skill</button>' + copyBtn(st, 'Copy its text', 'btn line') + '</div></div>' +
        (sk.length ? '<h4 class="sub">Free skills from GitHub</h4><ul class="rows">' + sk.map(function (k) { var s = D.skills[k]; return '<li><div><h4>' + e(s[0]) + '</h4><p>' + e(s[1]) + '</p><p class="meta">By ' + e(s[2]) + '. <a href="' + e(s[3]) + '" target="_blank" rel="noopener">See it on GitHub</a></p></div><a class="copy-b" href="' + e(s[4]) + '" download>Download</a></li>'; }).join('') + '</ul>' + (legal ? '<p class="note">These legal, finance and HR skills are written for US rules. Tell the AI to follow Indian law, and have an expert check it.</p>' : '') : '') +
        '<details class="setup"><summary>How to add a skill to ' + AI[set] + '</summary>' + ol(ADDSKILL[set]) + '</details></section>' +
      '<section id="t-conn"><h3>Connectors for ' + AI[set] + '</h3><p>A connector lets AI read or work in an app you already use.</p><ul class="rows">' + conns.map(function (c) { return c.html; }).join('') + '</ul><details class="setup"><summary>How to add a connector to ' + AI[set] + '</summary>' + ol(ADDCONN[set]) + '</details></section>') +
      (off ? '' : '<fieldset class="swap"><legend>Show set-up steps for</legend><div class="chips">' + ['chatgpt', 'claude', 'gemini'].map(function (k) { return chip('radio', 'swap', k, AI[k], set === k); }).join('') + '</div></fieldset>') +
      '<section id="t-plan"><h3>' + (A.name ? e(A.name) + '’s first two weeks' : 'Your first two weeks') + '</h3><ol class="plan">' + plan.map(function (x) { return '<li><b>' + e(x[0]) + '</b>' + e(x[1]) + '</li>'; }).join('') + '</ol></section>' +
      '<section><h3>Prompts for your other problems</h3>' + more.map(function (x) { return '<details><summary>' + e(x[0]) + '</summary><pre>' + e(prompt(x)) + '</pre>' + copyBtn(prompt(x), 'Copy prompt', 'copy-b') + '</details>'; }).join('') + '</section>' +
      '<div class="acts">' + copyBtn(all, 'Copy my toolkit', 'btn line') + '<a class="btn line" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(all) + '">Send to WhatsApp</a><button type="button" class="skip" data-again>Change my answers</button></div>' +
      '<section class="help"><h3>' + e(say('want this set up for you?')) + '</h3><p>Chanakian can connect it to your own apps and show you or your team how to use it.</p><div class="acts"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/918056327917?text=' + encodeURIComponent(hi) + '">Ask Chanakian on WhatsApp</a><a class="btn line" href="contact.html#toolkit">Send an enquiry</a></div></section>' +
      '<p class="note">Never paste passwords, customer or patient records, or confidential files into an AI tool. Check every answer before you use it. Tools and plans were researched in ' + e(D.checked) + ' and can change, so check the price on each site. Your toolkit is chosen from the Badgermind library by your answers.</p></div>';
    /* Used by the "Use it in your own AI" page. The name is left out on purpose. */
    try { sessionStorage.setItem('bm_context', 'What you already know about me: ' + about().trim() + ' My first problem is ' + low(p[0]) + '. The number I want to improve: ' + p[4] + '. ' + LANG[A.lang] + ' Do not ask me these again. Start from here.'); } catch (x) {}
    if (focus) { $('q').focus({ preventScroll: true }); $('tk').scrollIntoView({ block: 'start' }); if (window.gtag) gtag('event', 'toolkit_built', { job: A.job === 'own' ? 'Other' : job().name }); }
  }

  function flash(b, t) { var o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = t; clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = o; }, 1800); }
  function copy(b, t) {
    var old = function () { var x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (er) {} x.remove(); b.focus(); flash(b, ok ? 'Copied' : 'Select and copy'); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { flash(b, 'Copied'); }, old); else old();
  }
  $('stage').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.c) copy(b, texts[d.c]);
    else if ('skill' in d) saveSkill(b);
    else if ('back' in d) { at--; step(true); }
    else if ('again' in d) { at = 0; step(true); $('tk').scrollIntoView({ block: 'start' }); }
    else if ('skip' in d) { A.name = ''; next(); }
    else if (d.r || d.own) { var id = d.own ? 'own' : +d.r, nm = d.own ? $('a-role').value.trim().slice(0, 40) : ''; if (A.job !== id || A.own !== nm) { A.a = [null, null]; A.prob = null; A.probOwn = ''; A.apps = []; } A.job = id; A.own = nm; next(); }
    else if (d.v) { if (at === 4) { A.prob = +d.v; A.probOwn = ''; } else A.a[at - 2] = d.v; next(); }
  });
  $('stage').addEventListener('change', function (ev) { if (ev.target.name === 'swap') { var y = scrollY; A.ai = ev.target.value; save(); notes(); result(); scrollTo(0, y); var r = document.querySelector('input[name=swap]:checked'); r.focus({ preventScroll: true }); } });
  $('stage').addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (at === 0) A.name = $('a-name').value.trim();
    else if (at > 1 && at < 5) { var v = clean($('a-other').value); if (!v) { $('a-other').focus(); return; } if (at === 4) { A.prob = 'own'; A.probOwn = v; } else A.a[at - 2] = v; }
    else if (at === 5) { A.ai = document.querySelector('input[name=ai]:checked').value; A.apps = [].map.call(document.querySelectorAll('input[name=app]:checked'), function (x) { return x.value; }); }
    else { A.detail = clean($('a-detail').value); A.lang = document.querySelector('input[name=lang]:checked').value; }
    next();
  });
  fetch('kit/toolkit.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    D = d;
    try { var o = JSON.parse(sessionStorage.getItem(KEY)); if (o && o.at > 0 && o.at <= LAST) { A = o.A; at = o.at; } } catch (x) {}
    if (at === LAST) { notes(); result(); } else step();
  }).catch(function () { $('stage').innerHTML = '<p class="lede">The toolkit did not load. Refresh the page to try again.</p>'; });
})();

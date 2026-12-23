/* AI toolkit builder. Runs fully in the browser: nothing the visitor picks is sent anywhere. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, D, role, texts = [], openAll = false;
  var SHORT = ['Business owner', 'Sales executive', 'HR executive', 'Digital marketer', 'Accountant', 'Teacher', 'Customer support', 'Dentist & clinic owner'];
  function e(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var ONLINE = { write: ['ChatGPT', 'Google Docs'], mail: ['Gemini', 'Gmail'], research: ['NotebookLM', 'Perplexity'], data: ['Google Sheets', 'Gemini'], plan: ['Google Calendar', 'ChatGPT'], creative: ['Canva', 'ChatGPT'], code: ['GitHub Copilot', 'VS Code'] };
  var OFFLINE = { write: ['Ollama', 'LibreOffice'], mail: ['Ollama', 'LibreOffice'], research: ['Ollama', 'Zotero'], data: ['LibreOffice', 'Ollama'], plan: ['LibreOffice'], creative: ['GIMP', 'Krita'], code: ['VS Code', 'Ollama'] };
  function checked(n) { return [].map.call(document.querySelectorAll('input[name=' + n + ']:checked'), function (i) { return i.value; }); }
  function chip(type, name, value, text, on) { return '<label><input type="' + type + '" name="' + name + '" value="' + e(value) + '"' + (on ? ' checked' : '') + '><span>' + e(text) + '</span></label>'; }
  function prompt(s) {
    return 'You are helping a ' + role.name.toLowerCase() + ' with this task: ' + s.name.toLowerCase() + '.\n\nWhat I will give you: ' + s.input + '.\n\nWhat to do: ' + s.task + '\n\nRules: Use only the facts I give you. If something is missing, ask me or mark it [check]. Use plain language.\n\nTry it with this made-up example first: ' + s.example;
  }
  function copyBtn(t, label, cls) { texts.push(t); return '<button type="button" class="' + (cls || 'copy-b') + '" data-c="' + (texts.length - 1) + '">' + label + '</button>'; }

  function roles() {
    var q = $('find').value.trim().toLowerCase();
    var l = D.professions.filter(function (p) { return !q || (p.name + ' ' + p.keys + ' ' + p.industry).toLowerCase().indexOf(q) > -1; });
    var cut = !q && !openAll;
    $('more').hidden = !!q; $('more').textContent = openAll ? 'Show fewer jobs' : 'Show all ' + D.professions.length + ' jobs';
    if (cut) l = l.filter(function (p) { return SHORT.indexOf(p.name) > -1 || p === role; });
    $('roles').innerHTML = l.map(function (p) { return chip('radio', 'role', p.id, p.name, role && p.id === role.id); }).join('') || '<p class="note">No match. Try a broader word, or choose Business owner.</p>';
  }
  function tasks() { $('tasks').innerHTML = role.skills.map(function (s, i) { return chip('checkbox', 'task', i, s.name, i < 2); }).join(''); }

  function kit() {
    texts = [];
    var offline = checked('where')[0] === 'offline', apps = checked('app');
    var skills = checked('task').map(function (i) { return role.skills[i]; });
    if (!skills.length) { $('kit').innerHTML = '<p class="lede">Choose at least one task to see your toolkit.</p>'; return; }
    var types = skills.map(function (s) { return s.type; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    var names = [];
    [0, 1].forEach(function (n) { types.forEach(function (t) { var x = (offline ? OFFLINE : ONLINE)[t][n]; if (x && names.indexOf(x) < 0) names.push(x); }); });
    var ai = offline ? 'Ollama' : (names.filter(function (n) { return n === 'ChatGPT' || n === 'Gemini'; })[0] || 'ChatGPT');
    names = [ai].concat(names.filter(function (n) { return n !== ai; }));
    var tools = names.slice(0, 5).map(function (n) { return D.tools.filter(function (t) { return t.name === n; })[0]; });
    var autos = D.automations.filter(function (a) { return types.indexOf(a.type) > -1; }).slice(0, 3).concat(D.automations.filter(function (a) { return a.type === 'all'; }));
    var links = offline ? [] : D.connectors.filter(function (c) { return apps.indexOf(c.name) > -1; });
    var first = skills[0].name.toLowerCase(), sheet = offline ? 'LibreOffice Calc' : 'Google Sheets';
    var week = ['Set up ' + tools[0].name + ' and run the ' + first + ' prompt with the made-up example.', 'Run it again with a real but non-confidential task. Note the minutes it took.', 'Correct the prompt: add your tone, length and any rule it missed.',
      skills[1] ? 'Try the ' + skills[1].name.toLowerCase() + ' prompt the same way.' : 'Save the corrected prompt where you can reach it in one click.', 'Add the first spreadsheet formula and test it with sample rows.', 'Show a colleague one result and ask what they would change.', 'Compare your times. Keep what saved time and drop the rest.'];
    var all = 'MY AI TOOLKIT: ' + role.name + '\n\nTOOLS\n' + tools.map(function (t) { return '- ' + t.name + ': ' + t.use + ' ' + t.url + '\n  Limit: ' + t.limit; }).join('\n') +
      '\n\nPROMPTS\n' + skills.map(function (s) { return '## ' + s.name + '\n' + prompt(s); }).join('\n\n') +
      '\n\nSPREADSHEET FORMULAS (cell D2)\n' + autos.map(function (a) { return '- ' + a.name + '\n  Headers: ' + a.headers + '\n  ' + a.formula; }).join('\n') +
      '\n\nYOUR FIRST WEEK\n' + week.map(function (w, i) { return (i + 1) + '. ' + w; }).join('\n') + '\n\nNever paste passwords, customer records or confidential files. Check every result before you use it.\nBuilt with the Badgermind AI toolkit.';

    $('kit').innerHTML = '<div class="kit-top"><h2>Toolkit for a ' + e(role.name.toLowerCase()) + '</h2>' + copyBtn(all, 'Copy whole toolkit', 'btn') + '</div>' +
      '<p class="warn">Never paste passwords, customer or patient records, or confidential files. Check every result before you use it.</p><br>' +
      '<section><h2>Your prompts</h2>' + skills.map(function (s) { return '<div class="item"><div class="row"><h3>' + e(s.name) + '</h3>' + copyBtn(prompt(s), 'Copy prompt') + '</div><pre>' + e(prompt(s)) + '</pre></div>'; }).join('') + '</section>' +
      '<section><h2>Your tools</h2>' + tools.map(function (t) { return '<div class="item"><h3><a href="' + e(t.url || '#') + '" target="_blank" rel="noopener">' + e(t.name) + '</a></h3><p>' + e(t.use) + '</p><details><summary>First steps and limits</summary><p>' + e(t.steps) + '</p><p>' + e(t.limit) + ' Alternative: ' + e(t.alt) + '.</p></details></div>'; }).join('') + '<p class="note">Each has a free option. Plans change, so check the official site before you sign up.</p></section>' +
      '<section><h2>Your spreadsheet helpers</h2><p>Works in ' + sheet + '. Add the headers in row 1 and paste the formula into cell D2.</p>' + autos.map(function (a) { return '<div class="item"><div class="row"><h3>' + e(a.name) + '</h3>' + copyBtn(a.formula, 'Copy formula') + '</div><p>' + e(a.out) + '</p><p class="note">Headers: ' + e(a.headers.split(',').join(', ')) + '</p><pre class="f">' + e(a.formula) + '</pre></div>'; }).join('') + '</section>' +
      (links.length ? '<section><h2>Use your apps safely</h2>' + links.map(function (c) { return '<div class="item"><h3>' + e(c.name) + '</h3><p>Connecting it can expose: ' + e(c.access.charAt(0).toLowerCase() + c.access.slice(1)) + '.</p><p>Without connecting: ' + e(c.manual) + '</p></div>'; }).join('') + '</section>' : '') +
      '<section><h2>Your first week</h2><ol class="week">' + week.map(function (w) { return '<li>' + e(w) + '</li>'; }).join('') + '</ol></section>' +
      '<section><h2>Want this built into your business?</h2><p class="lede" style="margin:10px 0 20px">We can connect these steps to your own tools and train your team to use them.</p><a class="btn" href="contact.html#toolkit">Talk to us</a></section>';
  }

  function flash(b, t) { var o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = t; clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = o; }, 1800); }
  function copy(b, t) {
    var old = function () { var x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (er) {} x.remove(); b.focus(); flash(b, ok ? 'Copied' : 'Select and copy'); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { flash(b, 'Copied'); }, old); else old();
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-c],[data-file]'); if (!b) return;
    if (b.dataset.c) copy(b, texts[b.dataset.c]);
    else if (files[b.dataset.file]) copy(b, files[b.dataset.file]);
  });
  var files = {};
  ['instructions', 'catalogue'].forEach(function (n) { fetch('kit/' + n + '.txt').then(function (r) { return r.text(); }).then(function (t) { files[n] = t; }); });
  fetch('kit/catalogue.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    D = d; role = D.professions.filter(function (p) { return p.name === 'Business owner'; })[0];
    $('apps').innerHTML = D.connectors.map(function (c) { return chip('checkbox', 'app', c.name, c.name); }).join('');
    roles(); tasks(); kit(); $('find').addEventListener('input', roles);
    $('more').addEventListener('click', function () { openAll = !openAll; roles(); });
    $('pick').addEventListener('change', function (ev) {
      if (ev.target.name === 'role') { role = D.professions.filter(function (p) { return p.id === +ev.target.value; })[0]; tasks(); }
      if (ev.target.name) kit();
    });
  }).catch(function () { $('kit').innerHTML = '<p class="lede">The toolkit did not load. Refresh the page to try again.</p>'; });
})();

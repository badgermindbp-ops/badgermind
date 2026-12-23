(function () {
  'use strict';
  var LIVE = /^(www\.)?badgermind\.in$/.test(location.hostname);
  var TO = 'badgermindbusinesspartner@gmail.com';
  function track(n, p) { if (window.gtag) gtag('event', n, p || {}); }

  var m = document.querySelector('.menu'), nav = document.getElementById('nav');
  function toggle(open) { nav.classList.toggle('open', open); m.setAttribute('aria-expanded', open); m.textContent = open ? 'Close' : 'Menu'; }
  m.addEventListener('click', function () { toggle(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; var o = document.querySelector('.drop.open'); if (o) { var inside = o.contains(document.activeElement); show(null); if (inside) o.querySelector('.chev').focus(); } else if (nav.classList.contains('open')) { toggle(false); m.focus(); } });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    if (a.href.indexOf('wa.me/') > -1) track('whatsapp_click'); else if (a.href.indexOf('calendly.com/') > -1) track('book_call_click');
  });

  /* Drop-down menus: hover with a mouse, or press the arrow button by touch or keyboard */
  var drops = [].slice.call(document.querySelectorAll('.drop')), wait, wide = window.matchMedia('(min-width:1181px)');
  function show(d) { clearTimeout(wait); drops.forEach(function (x) { var on = x === d; x.classList.toggle('open', on); x.querySelector('.chev').setAttribute('aria-expanded', on); }); }
  drops.forEach(function (d) {
    var p = d.querySelector('.panel'), b = d.querySelector('.chev'), hovered = 0;
    d.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse' || !wide.matches) return; clearTimeout(wait); wait = setTimeout(function () { hovered = Date.now(); show(d); }, 110); });
    d.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse' || !wide.matches) return; clearTimeout(wait); wait = setTimeout(function () { show(null); }, 220); });
    b.addEventListener('click', function () { if (d.classList.contains('open') && Date.now() - hovered < 500) return; show(d.classList.contains('open') ? null : d); });
    d.addEventListener('focusout', function (e) { if (wide.matches && e.relatedTarget && !d.contains(e.relatedTarget) && d.classList.contains('open')) show(null); });
    p.querySelectorAll('a').forEach(function (a) {
      ['pointerenter', 'focus'].forEach(function (n) { a.addEventListener(n, function () { p.dataset.hi = a.dataset.k; }); });
      ['pointerleave', 'blur'].forEach(function (n) { a.addEventListener(n, function () { delete p.dataset.hi; }); });
      a.addEventListener('click', function () { show(null); if (nav.classList.contains('open')) toggle(false); });
    });
  });
  document.addEventListener('pointerdown', function (e) { if (wide.matches && !e.target.closest('.drop')) show(null); });

  /* AI automation page: example workflows */
  var job = document.getElementById('job');
  if (job) {
    var FLOWS = {
      enquiry: [['A customer sends an enquiry', 'From your website, WhatsApp or Instagram.'], ['The agent replies', 'It answers from your approved price list and FAQs.'], ['It asks two or three questions', 'Need, location and timing.'], ['You take over', 'You get a short summary and call the serious buyers.', 1]],
      follow: [['A quote is sent', 'The deal is recorded in your CRM or sheet.'], ['No reply after two days', 'The agent drafts a follow-up using the last conversation.'], ['You approve the message', 'Edit it, send it or skip it.', 1], ['The record is updated', 'The next follow-up date is set for you.']],
      report: [['Friday, 5 pm', 'The workflow collects numbers from your sheets and CRM.'], ['It compares the week', 'Leads, meetings, wins and overdue deals.'], ['It writes one page', 'What changed, and what needs a decision.'], ['You review it', 'Check the numbers before sharing with the team.', 1]],
      document: [['You finish a client meeting', 'Paste your notes or upload the form.'], ['The agent fills your template', 'Proposal, quotation or onboarding document.'], ['It marks what is missing', 'Prices and terms are never guessed.'], ['You check and send', 'Final approval stays with you.', 1]]
    };
    var draw = function () {
      document.getElementById('flow').innerHTML = FLOWS[job.value].map(function (s) { return '<li' + (s[2] ? ' class="you"' : '') + '><b>' + s[0] + '</b>' + s[1] + '</li>'; }).join('');
    };
    job.addEventListener('change', draw); draw();
  }

  /* Lead form */
  var f = document.getElementById('lead');
  if (f) {
    var want = { consulting: 'Business consulting', automation: 'AI automation', learn: 'AI with Badgermind', toolkit: 'AI toolkit' }[location.hash.slice(1)];
    if (want) f.elements.Service.value = want;
    var msg = document.getElementById('msg'), btn = f.querySelector('button');
    f.addEventListener('submit', function (e) {
      e.preventDefault(); msg.textContent = '';
      var bad = [].filter.call(f.elements, function (x) { var b = x.willValidate && !x.checkValidity(); x.classList.toggle('bad', !!b); return b; });
      if (bad.length) { msg.textContent = 'Please check: ' + bad.map(function (x) { return x.dataset.label; }).join(', ') + '.'; bad[0].focus(); return; }
      if (f.elements._honey.value) return;
      var d = { _subject: 'New Badgermind enquiry: ' + f.elements.Name.value, _template: 'table' };
      new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); });
      var done = function () {
        track('generate_lead', { lead_type: d.Service });
        f.innerHTML = '<div class="done" tabindex="-1"><h2>Thank you</h2><p class="lede"></p></div>';
        f.querySelector('p').textContent = LIVE ? 'Your enquiry is with us. We will contact you by ' + d['Contact by'] + '.' : 'This is a preview, so nothing was sent. On badgermind.in this form emails the enquiry to you.';
        f.querySelector('.done').focus();
      };
      if (!LIVE) return done();
      btn.disabled = true; btn.textContent = 'Sending…';
      fetch('https://formsubmit.co/ajax/' + TO, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) === 'false') throw 0; }); })
        .then(done)
        .catch(function () { btn.disabled = false; btn.textContent = 'Send enquiry'; msg.innerHTML = 'The enquiry was not sent. Try again, or <a href="https://wa.me/918056327917">message us on WhatsApp</a>.'; });
    });
  }
})();

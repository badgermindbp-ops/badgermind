(function () {
  'use strict';
  var LIVE = /^(www\.)?badgermind\.in$/.test(location.hostname);
  /* Old links ending in .html still open; this tidies the address bar */
  if (LIVE && /\.html$/.test(location.pathname)) history.replaceState(history.state, '', location.pathname.replace(/(index)?\.html$/, '') + location.search + location.hash);
  var TO = 'badgermindbusinesspartner@gmail.com';
  function track(n, p) { if (window.gtag) gtag('event', n, p || {}); }

  document.addEventListener('keydown', function (e) {
    var o = document.querySelector('.drop.open'); if (e.key !== 'Escape' || !o) return;
    var inside = o.contains(document.activeElement); show(null); if (inside) o.querySelector('.chev').focus();
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    if (a.href.indexOf('wa.me/') > -1) track('whatsapp_click'); else if (a.href.indexOf('calendly.com/') > -1) track('book_call_click');
  });

  /* Drop-down menus: hover with a mouse, tap by touch, or press the arrow button by keyboard */
  var drops = [].slice.call(document.querySelectorAll('.drop')), wait;
  function show(d) { clearTimeout(wait); drops.forEach(function (x) { var on = x === d; x.classList.toggle('open', on); x.querySelector('.chev').setAttribute('aria-expanded', on); }); }
  drops.forEach(function (d) {
    var p = d.querySelector('.panel'), b = d.querySelector('.chev'), hovered = 0;
    d.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(wait); wait = setTimeout(function () { hovered = Date.now(); show(d); }, 110); });
    d.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(wait); wait = setTimeout(function () { show(null); }, 220); });
    b.addEventListener('click', function () { if (d.classList.contains('open') && Date.now() - hovered < 500) return; show(d.classList.contains('open') ? null : d); });
    /* On touch screens the first tap opens the menu; its last link opens the page */
    var touch = false, t = d.querySelector('.top');
    t.addEventListener('pointerdown', function (e) { touch = e.pointerType !== 'mouse'; });
    t.addEventListener('click', function (e) { if (touch) { e.preventDefault(); touch = false; show(d.classList.contains('open') ? null : d); } });
    d.addEventListener('focusout', function (e) { if (e.relatedTarget && !d.contains(e.relatedTarget) && d.classList.contains('open')) show(null); });
    p.querySelectorAll('a').forEach(function (a) {
      ['pointerenter', 'focus'].forEach(function (n) { a.addEventListener(n, function () { p.dataset.hi = a.dataset.k; }); });
      ['pointerleave', 'blur'].forEach(function (n) { a.addEventListener(n, function () { delete p.dataset.hi; }); });
      a.addEventListener('click', function () { show(null); });
    });
  });
  document.addEventListener('pointerdown', function (e) { if (!e.target.closest('.drop')) show(null); });

  /* Wavy lines: they ripple around the cursor and settle when it stops */
  var calm = window.matchMedia('(prefers-reduced-motion:reduce)');
  document.querySelectorAll('.hero,.me,.contact,.cta').forEach(function (s) {
    var c = document.createElement('canvas'), x = c.getContext('2d'), w = 0, h = 0, power = 0, phase = 0, running = false, last = 0;
    var mx = 0, my = 0, tx = 0, ty = 0, inside = false, rgb = s.classList.contains('cobalt') ? '255,255,255' : '0,48,231';
    if (!x) return;
    s.classList.add('wavy'); c.setAttribute('aria-hidden', 'true'); s.insertBefore(c, s.firstChild);
    function draw() {
      x.clearRect(0, 0, w, h);
      var g = x.createRadialGradient(mx, my, 0, mx, my, 300);
      g.addColorStop(0, 'rgba(' + rgb + ',' + (.09 + .34 * power) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',.09)');
      x.strokeStyle = g; x.lineWidth = 1.5; x.beginPath();
      for (var y = -20, n = 0; y < h + 30; y += 24, n++) {
        for (var i = -10; i <= w + 10; i += 10) {
          var dx = i - mx, dy = y - my, d = dx * dx + dy * dy, v = y + 7 * Math.sin(i * .009 + n * .45 + phase * .35);
          if (power > .004 && d < 160000) v += power * Math.exp(-d / 34000) * 30 * Math.sin(Math.sqrt(d) * .04 - phase * 2.4);
          i < 0 ? x.moveTo(i, v) : x.lineTo(i, v);
        }
      }
      x.stroke();
    }
    function frame(now) {
      var dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      mx += (tx - mx) * Math.min(1, dt * 9); my += (ty - my) * Math.min(1, dt * 9);
      phase += dt * 3.2 * Math.min(1, power * 1.6); power *= Math.exp(-dt * 1.5); draw();
      if (power > .004) requestAnimationFrame(frame); else { running = false; power = 0; }
    }
    s.addEventListener('pointermove', function (e) {
      if (calm.matches) return;
      var b = s.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top;
      if (!inside) { inside = true; if (power < .1) { mx = tx; my = ty; } }
      power = Math.min(1, power + .02 + Math.hypot(e.movementX || 0, e.movementY || 0) * .006);
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    }, { passive: true });
    s.addEventListener('pointerleave', function () { inside = false; });
    new ResizeObserver(function () {
      var r = Math.min(2, window.devicePixelRatio || 1); w = s.clientWidth; h = s.clientHeight;
      c.width = Math.round(w * r); c.height = Math.round(h * r); x.setTransform(r, 0, 0, r, 0, 0); draw();
    }).observe(s);
  });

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
    /* Connect to the email service early, so sending starts faster */
    if (LIVE) f.addEventListener('focusin', function () { var l = document.createElement('link'); l.rel = 'preconnect'; l.href = 'https://formsubmit.co'; l.crossOrigin = ''; document.head.appendChild(l); }, { once: true });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); msg.textContent = '';
      var bad = [].filter.call(f.elements, function (x) { var b = x.willValidate && !x.checkValidity(); x.classList.toggle('bad', !!b); return b; });
      if (bad.length) { msg.textContent = 'Please check: ' + bad.map(function (x) { return x.dataset.label; }).join(', ') + '.'; bad[0].focus(); return; }
      if (f.elements._honey.value) return;
      var d = { _subject: 'New Badgermind enquiry: ' + f.elements.Name.value, _template: 'table' };
      new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); });
      var card = f.nextElementSibling, by = d['Contact by'];
      if (!card || !card.classList.contains('sent')) { card = document.createElement('div'); card.className = 'card sent'; card.tabIndex = -1; f.after(card); }
      card.innerHTML = '<h2></h2><p class="lede"></p><p class="note" role="status"></p>';
      card.querySelector('h2').textContent = 'Thank you, ' + d.Name.split(' ')[0];
      card.querySelector('.lede').textContent = LIVE ? 'Your enquiry is on its way. We will contact you by ' + by + '.' : 'This is a preview, so nothing was sent. On badgermind.in this form emails the enquiry to you.';
      f.hidden = true; card.hidden = false; card.focus({ preventScroll: true });
      if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'center' });
      if (!LIVE) return;
      /* The email service can take many seconds, so it works in the background.
         keepalive lets it finish even if the visitor leaves the page. */
      var note = card.querySelector('.note'), wa = 'https://wa.me/918056327917?text=' + encodeURIComponent('Hi Badgermind, I am ' + d.Name + ' from ' + d.Business + '. I need help with: ' + d.Service + '. ' + d.Need);
      note.textContent = 'Sending…';
      var slow = setTimeout(function () { note.innerHTML = 'Still sending. You can keep browsing, or <a target="_blank" rel="noopener">message us on WhatsApp</a>.'; note.querySelector('a').href = wa; }, 15000);
      var body = JSON.stringify(d);
      fetch('https://formsubmit.co/ajax/' + TO, { method: 'POST', keepalive: body.length < 15000, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: body })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) === 'false') throw 0; }); })
        .then(function () { clearTimeout(slow); note.textContent = 'Sent. We have your enquiry.'; track('generate_lead', { lead_type: d.Service }); }, function () {
          clearTimeout(slow); card.hidden = true; f.hidden = false;
          msg.innerHTML = 'The enquiry was not sent. Your details are still here. Try again, or <a target="_blank" rel="noopener">send them on WhatsApp</a>.'; msg.querySelector('a').href = wa; btn.focus();
        });
    });
  }
})();

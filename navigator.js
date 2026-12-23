/* Copies the guide's instructions, with the visitor's toolkit answers if there are any. */
(function () {
  'use strict';
  var b = document.querySelector('[data-file=instructions]'), text = '', label = b.textContent, t;
  fetch('kit/instructions.txt').then(function (r) { return r.text(); }).then(function (x) { text = x.trim(); });
  function say(m) { b.textContent = m; clearTimeout(t); t = setTimeout(function () { b.textContent = label; }, 1800); }
  b.addEventListener('click', function () {
    if (!text) return say('Try again');
    var c = ''; try { c = sessionStorage.getItem('bm_context') || ''; } catch (e) {}
    var all = text + (c ? '\n\n' + c : '');
    function old() { var x = document.createElement('textarea'); x.value = all; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} x.remove(); b.focus(); say(ok ? 'Copied' : 'Copy failed'); }
    if (navigator.clipboard) navigator.clipboard.writeText(all).then(function () { say('Copied'); }, old); else old();
  });
})();

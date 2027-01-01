/* The tab behind the QR sign. Nothing shows until someone goes for the code.
   Mouse: hover the code and "Print this" slides out; hover the tab and the printable version shows; click it for the file.
   Touch: tap the code and "Share this" slides out; tap the tab and the code comes up big.
   Without this script the tab is a plain link to the printable file. */
(function () {
  var box = document.querySelector('.take');
  if (!box) return;
  var frame = box.parentNode, tab = box.querySelector('.take-print'), note = box.querySelector('.take-note'), code = box.querySelector('.take-code'), share = document.querySelector('.take-share'), open = box.querySelector('.take-open'), card = document.querySelector('.share-card');
  var pic = frame.querySelector('.poster-printable'), kind = 'mouse', wasOut = false, wasOpen = false, tucking, leaving;
  function phone() { return window.matchMedia('(hover: none), (pointer: coarse)').matches; }
  function load() { if (!pic.getAttribute('src')) pic.src = pic.getAttribute('data-src'); }
  // the tab sticks out from the code, or tucks back in
  function out(on) { clearTimeout(tucking); box.classList.toggle('is-out', on); if (!on) show(false); }
  // the printable version lies over the poster, or comes off
  function show(on) { clearTimeout(leaving); if (on) { load(); out(true); } frame.classList.toggle('is-printable', on); tab.setAttribute('aria-expanded', on ? 'true' : 'false'); }
  function soon() { clearTimeout(tucking); tucking = setTimeout(function () { out(false); }, 500); }
  function mouse(el, type, fn) { el.addEventListener(type, function (e) { if (e.pointerType === 'mouse') fn(); }); }
  mouse(code, 'pointerenter', function () { out(true); });
  mouse(code, 'pointerleave', soon);
  [tab, note].forEach(function (p) {
    mouse(p, 'pointerenter', function () { show(true); });
    mouse(p, 'pointerleave', function () { clearTimeout(leaving); leaving = setTimeout(function () { show(false); }, 220); soon(); });
  });
  document.addEventListener('pointerdown', function (e) {
    kind = e.pointerType; wasOut = box.classList.contains('is-out'); wasOpen = frame.classList.contains('is-printable');
    if (![code, tab, open, note].some(function (p) { return p.contains(e.target); })) out(false);
  });
  code.addEventListener('click', function () { out(kind === 'mouse' || !wasOut); });
  // a mouse can hover, so its click goes straight to the file. A finger can't: first tap on the tab shows, the next one opens
  tab.addEventListener('click', function (e) { if (e.detail && kind !== 'mouse' && !wasOpen) { e.preventDefault(); show(true); } else if (e.detail) tab.blur(); });
  box.addEventListener('focusin', function (e) { if (!e.target.matches(':focus-visible')) return; if (phone()) out(true); else show(true); });
  box.addEventListener('focusout', function (e) { if (e.relatedTarget && !box.contains(e.relatedTarget)) out(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') out(false); });
  function showCard() { if (card.showModal) card.showModal(); else card.setAttribute('open', ''); }
  open.addEventListener('click', showCard);
  card.querySelector('.share-x').addEventListener('click', function () { card.close ? card.close() : card.removeAttribute('open'); });
  card.addEventListener('click', function (e) { if (e.target === card) { var r = card.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) card.close(); } });
  // the phone's own share menu. Where there isn't one, copy the address
  share.addEventListener('click', function () {
    var it = { title: 'Mesh That Divide', url: 'https://mTd.2203.fyi/' };
    function copied() { share.textContent = 'Link copied'; setTimeout(function () { share.textContent = 'Share it'; }, 2400); }
    if (navigator.share) navigator.share(it).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(it.url).then(copied, function () { share.textContent = 'mTd.2203.fyi'; });
    else share.textContent = 'mTd.2203.fyi';
  });
  window.addEventListener('load', function () { if (!phone() && !(navigator.connection && navigator.connection.saveData)) setTimeout(load, 1200); });
})();

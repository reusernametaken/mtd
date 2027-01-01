/* /qr/: the tab beside the QR sign. Mouse: Print, with the printable version on hover. Touch: Share, with the code shown big.
   Without this script the tab is a plain link to the printable file. */
(function () {
  var box = document.querySelector('.take');
  if (!box) return;
  var frame = box.parentNode, tab = box.querySelector('.take-print'), code = box.querySelector('.take-code'), share = document.querySelector('.take-share'), open = box.querySelector('.take-open'), card = document.querySelector('.share-card');
  function phone() { return window.matchMedia('(hover: none), (pointer: coarse)').matches; }
  var pic = frame.querySelector('.poster-printable'), parts = [].slice.call(box.querySelectorAll('.take-code, .take-tab, .take-note')), wasOpen = false, leaving;
  function load() { if (!pic.getAttribute('src')) pic.src = pic.getAttribute('data-src'); }
  function isOpen() { return frame.classList.contains('is-printable'); }
  function set(on) { clearTimeout(leaving); if (on) load(); frame.classList.toggle('is-printable', on); tab.setAttribute('aria-expanded', on ? 'true' : 'false'); }
  parts.forEach(function (p) {
    p.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(true); });
    p.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { clearTimeout(leaving); leaving = setTimeout(function () { set(false); }, 220); } });
  });
  // a mouse can hover, so its click goes straight to the file. A finger can't: first tap shows, the next one opens
  document.addEventListener('pointerdown', function (e) { wasOpen = isOpen(); if (wasOpen && !parts.some(function (p) { return p.contains(e.target); })) set(false); });
  tab.addEventListener('click', function (e) { if (e.detail && e.pointerType !== 'mouse' && !wasOpen) { e.preventDefault(); set(true); } });
  code.addEventListener('click', function (e) { if (phone()) showCard(); else if (e.pointerType === 'mouse' || wasOpen) window.open(tab.href, '_blank', 'noopener'); else set(true); });
  box.addEventListener('focusin', function () { if (!phone()) set(true); });
  box.addEventListener('focusout', function (e) { if (e.relatedTarget && !box.contains(e.relatedTarget)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  function showCard() { if (card.showModal) card.showModal(); else card.setAttribute('open', ''); }
  open.addEventListener('click', showCard);
  card.querySelector('.share-x').addEventListener('click', function () { card.close ? card.close() : card.removeAttribute('open'); });
  card.addEventListener('click', function (e) { if (e.target === card) { var r = card.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) card.close(); } });
  // the phone's own share menu. Where there isn't one, copy the address
  share.addEventListener('click', function () {
    var it = { title: 'Mesh That Divide', url: 'https://mtd.2203.fyi/' };
    function copied() { share.textContent = 'Link copied'; setTimeout(function () { share.textContent = 'Share it'; }, 2400); }
    if (navigator.share) navigator.share(it).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(it.url).then(copied, function () { share.textContent = 'mtd.2203.fyi'; });
    else share.textContent = 'mtd.2203.fyi';
  });
  window.addEventListener('load', function () { if (!phone() && !(navigator.connection && navigator.connection.saveData)) setTimeout(load, 1200); });
})();

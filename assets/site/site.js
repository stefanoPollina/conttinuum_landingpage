// Continuum site — hero carousel and Mosaic tour
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function lazy(img) {
    if (img && img.dataset.src && !img.getAttribute('src')) img.setAttribute('src', img.dataset.src);
  }

  var car = document.querySelector('[data-carousel]');
  if (!car) return;
  var slides = Array.prototype.slice.call(car.querySelectorAll('.slide'));
  var dots = Array.prototype.slice.call(car.querySelectorAll('.dots button'));
  var tour = car.querySelector('[data-tour]');
  var views = tour ? Array.prototype.slice.call(tour.querySelectorAll('[data-view]')) : [];
  var pageBtns = tour ? Array.prototype.slice.call(tour.querySelectorAll('[data-page]')) : [];
  var label = tour ? tour.querySelector('[data-label]') : null;
  var count = tour ? tour.querySelector('[data-count]') : null;
  var s = 0, v = 0, timer = null, stopped = reduce;

  function showView(i) {
    v = i;
    views.forEach(function (el, k) {
      var on = k === i;
      el.hidden = !on;
      if (on) {
        lazy(el.tagName === 'IMG' ? el : null);
        if (el.tagName === 'VIDEO') { try { el.currentTime = 0; if (!reduce) el.play(); } catch (e) {} }
      } else if (el.tagName === 'VIDEO') { try { el.pause(); } catch (e) {} }
    });
    // warm the next picture
    var nx = views[i + 1]; if (nx && nx.tagName === 'IMG') lazy(nx);
    var page = views[i] ? views[i].dataset.page : '';
    pageBtns.forEach(function (b) { b.setAttribute('aria-current', b.dataset.page === page ? 'true' : 'false'); });
    if (label) label.textContent = views[i] ? views[i].dataset.label : '';
    if (count) count.textContent = (i + 1) + ' / ' + views.length;
  }

  function showSlide(i) {
    s = i;
    slides.forEach(function (el, k) {
      var on = k === i;
      el.classList.toggle('on', on);
      el.setAttribute('aria-hidden', on ? 'false' : 'true');
      el.querySelectorAll('video').forEach(function (vd) {
        if (on && !reduce && !vd.closest('[data-tour]')) { try { vd.currentTime = 0; vd.play(); } catch (e) {} }
        else if (!on) { try { vd.pause(); } catch (e) {} }
      });
      if (on) {
        el.querySelectorAll('img[data-src]').forEach(function (im) { if (!im.closest('[data-tour]')) lazy(im); });
        var pan = el.querySelector('.rackpan');
        if (pan) { pan.style.animation = 'none'; void pan.offsetWidth; pan.style.animation = ''; }
      }
    });
    dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    if (i === 0 && tour) showView(0);
  }

  function wait() {
    var sl = slides[s];
    if (s === 0 && tour) return v === 0 ? 8800 : 1700;
    return +(sl.dataset.hold || 7000);
  }

  function tick() {
    clearTimeout(timer);
    if (stopped) return;
    timer = setTimeout(function () {
      if (s === 0 && tour && v < views.length - 1) { showView(v + 1); }
      else { showSlide((s + 1) % slides.length); }
      tick();
    }, wait());
  }

  function stop() { stopped = true; clearTimeout(timer); }

  dots.forEach(function (d, k) { d.addEventListener('click', function () { stop(); showSlide(k); }); });
  pageBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      stop();
      var idx = views.findIndex(function (el) { return el.dataset.page === b.dataset.page; });
      if (s !== 0) showSlide(0);
      showView(Math.max(0, idx));
    });
  });
  car.addEventListener('focusin', function (e) { if (e.target.closest('a')) { clearTimeout(timer); } });
  car.addEventListener('focusout', function () { tick(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else tick(); });

  showSlide(0);
  tick();
})();

// The Listener's counter: seconds since 21:20 GMT on 17 November 2026, against all 8^64 rack layouts.
(function () {
  var c = document.getElementById('verify-count'), p = document.getElementById('verify-pct');
  if (!c) return;
  var start = Date.UTC(2026, 10, 17, 21, 20, 0), total = 6.277101735386681e57;
  function tick() {
    var n = Math.max(0, Math.floor((Date.now() - start) / 1000));
    c.textContent = n.toLocaleString('en-GB');
    var pct = n / total * 100;
    p.textContent = n ? pct.toExponential(2).replace('e-', '×10⁻').replace(/(\d+)$/, function (d) { return d.split('').map(function (x) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]; }).join(''); }) : '0';
  }
  tick(); setInterval(tick, 1000);
})();

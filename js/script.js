/* =====================================================
   Maaye Cafe — site behaviour
   ===================================================== */
(function () {
  'use strict';

  /* -------------------------------------------------
     CONFIG — fill these in and the whole site wires up.
     Leave a value as '' and the site degrades politely
     instead of linking somewhere broken.
     ------------------------------------------------- */
  var CAFE = {
    // Full international number, digits only. e.g. '919876543210' for +91 98765 43210
    phone: '',
    // Instagram profile URL, e.g. 'https://instagram.com/maayecafe'
    instagram: '',
    // Street address shown on the Visit card
    address: '',
    // Google Maps link for the "Get directions" button
    mapsUrl: '',
    // Opening hours, 24h local time
    opensAt: 11,
    closesAt: 23
  };

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rupees = function (n) { return '₹' + n; };

  /* ---------- Toast ---------- */
  var toastEl = $('#toast');
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  /* ---------- Mobile nav ---------- */
  var navToggle = $('#navToggle');
  var navLinks  = $('#navLinks');

  function closeNav() {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation');
  }

  navToggle.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });

  $$('#navLinks a').forEach(function (a) { a.addEventListener('click', closeNav); });

  document.addEventListener('click', function (e) {
    if (!navLinks.classList.contains('open')) return;
    if (!e.target.closest('.navbar')) closeNav();
  });

  /* ---------- Header state, scroll progress, back to top ---------- */
  var header   = $('#header');
  var progress = $('#scrollProgress');
  var toTop    = $('#toTop');
  var ticking  = false;

  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;

    header.classList.toggle('scrolled', y > 20);
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    toTop.hidden = y < 600;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Reveal on scroll ---------- */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !reduced) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
    $$('.reveal').forEach(function (el) { revealer.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Scroll spy ---------- */
  var sections = $$('main section[id]');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        $$('#navLinks a').forEach(function (a) {
          a.classList.toggle('current', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50%' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Open / closed status ---------- */
  function refreshStatus() {
    var now  = new Date();
    var mins = now.getHours() * 60 + now.getMinutes();
    var open = mins >= CAFE.opensAt * 60 && mins < CAFE.closesAt * 60;

    var label;
    if (open) {
      var left = CAFE.closesAt * 60 - mins;
      label = left <= 60 ? 'Open · closing in ' + left + ' min' : 'Open now · till 11 PM';
    } else {
      label = mins < CAFE.opensAt * 60 ? 'Closed · opens at 11 AM' : 'Closed · opens 11 AM tomorrow';
    }

    $$('[data-status-pill]').forEach(function (el) {
      el.textContent = label;
      el.classList.toggle('open', open);
      el.classList.toggle('closed', !open);
    });
  }
  refreshStatus();
  setInterval(refreshStatus, 60000);

  /* ---------- Contact details from config ---------- */
  if (CAFE.address) $('#addressText').textContent = CAFE.address;
  if (CAFE.mapsUrl) {
    var dir = $('#directionsLink');
    dir.href = CAFE.mapsUrl;
    dir.target = '_blank';
    dir.rel = 'noopener';
    dir.hidden = false;
  }
  if (CAFE.instagram) {
    var ig = $('#igLink');
    ig.href = CAFE.instagram;
    ig.target = '_blank';
    ig.rel = 'noopener';
  } else {
    $('#igLink').addEventListener('click', function (e) {
      e.preventDefault();
      toast('Instagram coming soon — see you at the cafe!');
    });
  }

  /* ---------- WhatsApp helpers ---------- */
  function waHref(text) {
    return 'https://wa.me/' + CAFE.phone + '?text=' + encodeURIComponent(text);
  }

  function sendWhatsApp(text, fallbackMsg) {
    if (CAFE.phone) {
      window.open(waHref(text), '_blank', 'noopener');
      return;
    }
    // No number configured yet — hand the text to the visitor instead of a dead link.
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { toast(fallbackMsg + ' (copied to your clipboard)'); },
        function () { toast(fallbackMsg); }
      );
    } else {
      toast(fallbackMsg);
    }
  }

  var NO_NUMBER = 'Our WhatsApp number is coming soon — please call in or drop by';

  $('#waLink').addEventListener('click', function (e) {
    e.preventDefault();
    sendWhatsApp('Hi Maaye Cafe! 👋', NO_NUMBER);
  });

  $('#bookLink').addEventListener('click', function (e) {
    e.preventDefault();
    sendWhatsApp('Hi Maaye Cafe! I\'d like to book a table. ', NO_NUMBER);
  });

  ['#waOrder', '#navOrder'].forEach(function (sel) {
    $(sel).addEventListener('click', function (e) {
      if (order.length) { e.preventDefault(); openTray(); return; }
      if (sel === '#waOrder') {
        e.preventDefault();
        document.getElementById('menu').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        toast('Tap any price to build your order');
      }
    });
  });

  /* ---------- Menu: search + category filter ---------- */
  var cards      = $$('.cat-card');
  var chips      = $$('.chip');
  var search     = $('#menuSearch');
  var clearBtn   = $('#searchClear');
  var emptyMsg   = $('#menuEmpty');
  var activeCat  = 'all';

  function applyFilter() {
    var q = search.value.trim().toLowerCase();
    var anyVisible = false;

    cards.forEach(function (card) {
      var catOk = activeCat === 'all' || card.dataset.cat === activeCat;
      var shown = 0;

      $$('.dish', card).forEach(function (dish) {
        if (dish.classList.contains('dish-labels')) return;
        var name = $('.dish-name', dish).textContent.toLowerCase();
        var hit  = !q || name.indexOf(q) !== -1 || card.dataset.cat.indexOf(q) !== -1;
        dish.hidden = !hit;
        if (hit) shown++;
      });

      var visible = catOk && shown > 0;
      card.hidden = !visible;
      if (visible) anyVisible = true;
    });

    emptyMsg.hidden = anyVisible;
    clearBtn.hidden = !search.value;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      activeCat = chip.dataset.cat;
      applyFilter();
    });
  });

  search.addEventListener('input', applyFilter);
  search.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { search.value = ''; applyFilter(); }
  });
  clearBtn.addEventListener('click', function () {
    search.value = '';
    applyFilter();
    search.focus();
  });

  /* ---------- Order tray ---------- */
  var STORE   = 'maaye-order-v1';
  var order   = [];
  var fab     = $('#trayFab');
  var fabCount= $('#fabCount');
  var tray    = $('#orderTray');
  var backdrop= $('#trayBackdrop');
  var list    = $('#trayList');
  var trayEmpty = $('#trayEmpty');
  var totalEl = $('#trayTotal');
  var lastFocus = null;

  try {
    var saved = JSON.parse(localStorage.getItem(STORE));
    if (Array.isArray(saved)) order = saved;
  } catch (err) { /* corrupt or unavailable storage — start empty */ }

  function persist() {
    try { localStorage.setItem(STORE, JSON.stringify(order)); } catch (err) { /* private mode */ }
  }

  function orderTotal() {
    return order.reduce(function (sum, l) { return sum + l.price * l.qty; }, 0);
  }

  function lineLabel(line) {
    return line.variant ? line.name + ' (' + line.variant + ')' : line.name;
  }

  function renderTray() {
    list.innerHTML = '';

    order.forEach(function (line, i) {
      var li = document.createElement('li');
      li.className = 'tray-line';
      li.innerHTML =
        '<div><h5></h5><small></small></div>' +
        '<b></b>' +
        '<div class="qty">' +
          '<button type="button" data-act="dec" aria-label="One less">−</button>' +
          '<span></span>' +
          '<button type="button" data-act="inc" aria-label="One more">+</button>' +
          '<button type="button" class="remove" data-act="del">Remove</button>' +
        '</div>';

      $('h5', li).textContent    = line.name;
      $('small', li).textContent = (line.variant ? line.variant + ' · ' : '') + rupees(line.price) + ' each';
      $('b', li).textContent     = rupees(line.price * line.qty);
      $('.qty span', li).textContent = line.qty;

      $$('button', li).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var act = btn.dataset.act;
          if (act === 'inc') line.qty++;
          if (act === 'dec') line.qty--;
          if (act === 'del' || line.qty < 1) order.splice(i, 1);
          persist();
          renderTray();
        });
      });

      list.appendChild(li);
    });

    var count = order.reduce(function (n, l) { return n + l.qty; }, 0);
    fabCount.textContent = count;
    totalEl.textContent  = rupees(orderTotal());
    trayEmpty.hidden = order.length > 0;
    fab.hidden = order.length === 0;

    if (!order.length && tray.classList.contains('open')) closeTray();
  }

  function openTray() {
    lastFocus = document.activeElement;
    tray.classList.add('open');
    tray.setAttribute('aria-hidden', 'false');
    fab.setAttribute('aria-expanded', 'true');
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#trayClose').focus();
  }

  function closeTray() {
    tray.classList.remove('open');
    tray.setAttribute('aria-hidden', 'true');
    fab.setAttribute('aria-expanded', 'false');
    backdrop.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  function addToOrder(name, variant, price, btn) {
    var existing = order.filter(function (l) {
      return l.name === name && l.variant === variant;
    })[0];

    if (existing) existing.qty++;
    else order.push({ name: name, variant: variant, price: price, qty: 1 });

    persist();
    renderTray();

    btn.classList.remove('added');
    void btn.offsetWidth;          // restart the pop animation
    btn.classList.add('added');

    fab.classList.remove('bump');
    void fab.offsetWidth;
    fab.classList.add('bump');

    toast('Added ' + (variant ? name + ' (' + variant + ')' : name));
  }

  $$('.price').forEach(function (btn) {
    var name    = btn.dataset.item;
    var variant = btn.dataset.variant || '';
    var price   = parseInt(btn.dataset.price, 10);

    btn.setAttribute('type', 'button');
    btn.setAttribute('aria-label',
      'Add ' + (variant ? name + ', ' + variant : name) + ', ' + rupees(price) + ', to your order');

    btn.addEventListener('click', function () { addToOrder(name, variant, price, btn); });
  });

  fab.addEventListener('click', openTray);
  $('#trayClose').addEventListener('click', closeTray);
  backdrop.addEventListener('click', closeTray);

  $('#trayClear').addEventListener('click', function () {
    order = [];
    persist();
    renderTray();
    toast('Order cleared');
  });

  $('#traySend').addEventListener('click', function () {
    if (!order.length) return;

    var lines = order.map(function (l) {
      return '• ' + l.qty + ' × ' + lineLabel(l) + ' — ' + rupees(l.price * l.qty);
    });

    var text = 'Hi Maaye Cafe! I\'d like to order:\n\n' +
               lines.join('\n') +
               '\n\nTotal: ' + rupees(orderTotal());

    sendWhatsApp(text, 'WhatsApp number coming soon — show this order at the counter');
  });

  renderTray();

  /* ---------- Lightbox ---------- */
  var lb     = $('#lightbox');
  var lbImg  = $('#lbImg');
  var lbCap  = $('#lbCap');
  var lbOpener = null;

  function openLightbox(src, caption, alt) {
    lbOpener = document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || caption || '';
    lbCap.textContent = caption || '';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#lbClose').focus();
  }

  function closeLightbox() {
    lb.hidden = true;
    lbImg.src = '';
    document.body.style.overflow = '';
    if (lbOpener && document.contains(lbOpener)) lbOpener.focus();
  }

  $$('.shot').forEach(function (shot) {
    var img = $('img', shot);
    shot.addEventListener('click', function () {
      openLightbox(shot.dataset.src, shot.dataset.caption, img.alt);
    });
  });

  $('#viewPoster').addEventListener('click', function () {
    openLightbox('images/menu-poster.jpg', 'The full Maaye Cafe menu card', 'Full Maaye Cafe printed menu with all categories and prices');
  });

  $('#lbClose').addEventListener('click', closeLightbox);
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.tagName === 'FIGURE') closeLightbox();
  });

  /* ---------- Global keys ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!lb.hidden) closeLightbox();
    else if (tray.classList.contains('open')) closeTray();
    else if (navLinks.classList.contains('open')) closeNav();
  });

  /* ---------- Footer year ---------- */
  $('#year').textContent = new Date().getFullYear();
})();

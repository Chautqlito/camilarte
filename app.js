(function () {
  'use strict';
  var PHONE = '5493781403104';
  var cart = {};
  var $ = function (id) { return document.getElementById(id); };

  var year = $('year');
  if (year) year.textContent = new Date().getFullYear();

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function qtyButton(label, symbol, name, delta) {
    var b = el('button', null, symbol);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.dataset.qty = name;
    b.dataset.delta = String(delta);
    return b;
  }

  function renderCart() {
    var entries = Object.keys(cart).map(function (k) { return [k, cart[k]]; });
    var total = entries.reduce(function (s, e) { return s + e[1]; }, 0);
    $('count').textContent = total;
    document.querySelectorAll('[data-qty-name]').forEach(function (n) {
      n.textContent = cart[n.dataset.qtyName] || 0;
    });
    var box = $('cartItems');
    box.textContent = '';
    if (!entries.length) {
      box.appendChild(el('p', 'empty-cart', 'Todavía no agregaste productos. Elegí algo rico para empezar.'));
      return;
    }
    entries.forEach(function (e) {
      var row = el('div', 'cart-row');
      var info = el('div');
      info.appendChild(el('strong', null, e[0]));
      info.appendChild(el('small', null, 'Precio a confirmar'));
      var q = el('div', 'qty');
      q.appendChild(qtyButton('Quitar uno', '−', e[0], -1));
      q.appendChild(el('span', null, String(e[1])));
      q.appendChild(qtyButton('Agregar uno', '+', e[0], 1));
      row.appendChild(info);
      row.appendChild(q);
      box.appendChild(row);
    });
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pequeño festejo de corazones y florcitas al agregar
  function burst(origin) {
    if (reduceMotion || !origin || !origin.getBoundingClientRect || !document.body.animate) return;
    var r = origin.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var shapes = ['♡', '✿', '✦', '♡', '✧'];
    var colors = ['#2454c6', '#c5a261', '#8ea9e3', '#e6cf9b'];
    for (var i = 0; i < 12; i++) {
      var p = el('span', 'burst', shapes[i % shapes.length]);
      p.setAttribute('aria-hidden', 'true');
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      p.style.color = colors[i % colors.length];
      p.style.fontSize = (12 + Math.random() * 10) + 'px';
      document.body.appendChild(p);
      var angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.5;
      var dist = 45 + Math.random() * 45;
      var dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist - 25;
      var rot = (Math.random() * 120 - 60) + 'deg';
      p.animate([
        { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(1) rotate(' + rot + ')', opacity: 1, offset: 0.7 },
        { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + (dy + 18) + 'px)) scale(.8) rotate(' + rot + ')', opacity: 0 }
      ], { duration: 850 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = (function (n) { return function () { n.remove(); }; })(p);
    }
  }

  // Aviso amable al sumar un producto
  var toastTimer;
  function showToast(name) {
    var t = $('toast');
    if (!t) return;
    t.textContent = '';
    var msg = el('span');
    msg.appendChild(el('span', 'toast-heart', '♡ '));
    msg.appendChild(document.createTextNode('Sumaste ' + name + ' a tu pedido'));
    var b = el('button', null, 'Ver pedido');
    b.type = 'button';
    b.dataset.action = 'open';
    t.appendChild(msg);
    t.appendChild(b);
    t.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-shown'); }, 3200);
  }

  function bumpCount(name) {
    document.querySelectorAll('[data-qty-name]').forEach(function (n) {
      if (n.dataset.qtyName !== name) return;
      n.classList.remove('bump');
      void n.offsetWidth;
      n.classList.add('bump');
    });
  }

  function addToCart(name, origin) {
    cart[name] = (cart[name] || 0) + 1;
    renderCart();
    var btn = document.querySelector('.cart');
    if (btn && btn.animate && !reduceMotion) btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12) rotate(-3deg)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'ease-out' });
    burst(origin);
    bumpCount(name);
    showToast(name);
  }
  function changeQty(name, delta, origin) {
    if (delta > 0 && !$('cartDialog').open) return addToCart(name, origin);
    cart[name] = (cart[name] || 0) + delta;
    if (cart[name] <= 0) delete cart[name];
    renderCart();
    bumpCount(name);
  }
  function openCart() { var d = $('cartDialog'); renderCart(); if (d.showModal) d.showModal(); }
  function closeCart() { var d = $('cartDialog'); if (d.open) d.close(); }
  function sendOrder() {
    var names = Object.keys(cart);
    if (!names.length) { closeCart(); location.hash = '#productos'; return; }
    var lines = names.map(function (n) { return '• ' + cart[n] + ' × ' + n; });
    var msg = '¡Hola Camilarte! Quisiera hacer este pedido:\n' + lines.join('\n') +
      '\n\n¿Me confirman disponibilidad, precio y opciones de envío?';
    window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-add],[data-qty],[data-action]');
    if (!t) return;
    if (t.dataset.add) return addToCart(t.dataset.add, t);
    if (t.dataset.qty) return changeQty(t.dataset.qty, parseInt(t.dataset.delta, 10), t);
    if (t.dataset.action === 'open') { var tt = $('toast'); if (tt) tt.classList.remove('is-shown'); return openCart(); }
    if (t.dataset.action === 'close') return closeCart();
    if (t.dataset.action === 'send') return sendOrder();
  });

  // Evita arrastrar o guardar las fotos con clic derecho (freno básico, no es protección total)
  document.addEventListener('contextmenu', function (ev) {
    if (ev.target.tagName === 'IMG') ev.preventDefault();
  });
  document.addEventListener('dragstart', function (ev) {
    if (ev.target.tagName === 'IMG') ev.preventDefault();
  });

  // Encabezado y barra de progreso al bajar
  var nav = document.querySelector('.nav');
  var bar = $('scrollProgress');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle('is-scrolled', y > 40);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // Las secciones aparecen suavemente a medida que se descubren
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var groups = [
      '.benefit', '.section-head', '.category-title', '.catalog-photo', '.variety-row',
      '.box-photo', '.box-copy', '.price-note', '.story-art', '.story-copy',
      '.insta-tile', '.insta-link', '.order .wrap > *', '.footer-inner > *'
    ];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    groups.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (n, i) {
        n.classList.add('reveal');
        n.style.transitionDelay = Math.min(i, 5) * 90 + 'ms';
        io.observe(n);
      });
    });
    // Tras aparecer, quitamos la demora para que los efectos al pasar el mouse respondan rápido
    document.addEventListener('transitionend', function (ev) {
      if (ev.target.classList && ev.target.classList.contains('is-visible') && ev.propertyName === 'transform') {
        ev.target.style.transitionDelay = '';
        ev.target.classList.remove('reveal', 'is-visible');
      }
    });
  }

  renderCart();
})();

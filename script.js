(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.dish-card').forEach(function (card) {
    var bounds;
    function onMove(e) {
      bounds = bounds || card.getBoundingClientRect();
      var px = (e.clientX - bounds.left) / bounds.width;
      var py = (e.clientY - bounds.top) / bounds.height;
      var rx = (0.5 - py) * 14;
      var ry = (px - 0.5) * 14;
      card.style.transform = 'perspective(700px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px)';
      card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    }
    card.addEventListener('mouseenter', function () { bounds = card.getBoundingClientRect(); card.classList.add('tilting'); });
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', function () {
      card.classList.remove('tilting');
      card.style.transform = '';
      bounds = null;
    });
  });

  var canvas = document.querySelector('.hero-steam');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var hero = document.querySelector('.hero');
    var W, H, particles;

    function resize() {
      W = canvas.width = hero.clientWidth;
      H = canvas.height = hero.clientHeight;
    }
    function spawn() {
      return {
        x: W * (0.62 + Math.random() * 0.36),
        y: H + 20 + Math.random() * 60,
        r: 18 + Math.random() * 30,
        speed: 0.25 + Math.random() * 0.35,
        drift: (Math.random() - 0.5) * 0.4,
        life: 0,
        maxLife: 260 + Math.random() * 160
      };
    }
    resize();
    window.addEventListener('resize', resize);
    particles = Array.from({ length: 14 }, function () {
      var p = spawn();
      p.y = Math.random() * H;
      p.life = Math.random() * p.maxLife;
      return p;
    });

    function tick() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(function (p) {
        p.y -= p.speed;
        p.x += p.drift;
        p.life++;
        var t = p.life / p.maxLife;
        var alpha = Math.sin(Math.PI * t) * 0.16;
        var grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        grad.addColorStop(0, 'rgba(245,197,24,' + alpha + ')');
        grad.addColorStop(1, 'rgba(245,197,24,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.life > p.maxLife || p.y < -40) {
          Object.assign(p, spawn());
        }
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();

(function () {
  var RESTAURANT_EMAIL = "jospinfaleti1@gmail.com";
  var form = document.getElementById("resForm");
  var status = document.getElementById("resStatus");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = new FormData(form);
    var nom = (data.get("nom") || "").toString();
    var tel = (data.get("telephone") || "").toString();
    var email = (data.get("email") || "").toString();
    var personnes = (data.get("personnes") || "").toString();
    var date = (data.get("date") || "").toString();
    var heure = (data.get("heure") || "").toString();
    var message = (data.get("message") || "").toString();

    var subjectDetails = [];
    if (personnes) subjectDetails.push(personnes + " pers.");
    if (date) subjectDetails.push(date);
    if (heure) subjectDetails.push(heure);
    var subject = "Réservation pour " + nom + (subjectDetails.length ? " (" + subjectDetails.join(", ") + ")" : "");
    var body = [
      "Nouvelle demande de réservation pour Pino Restau",
      "",
      "Nom : " + nom,
      "Téléphone : " + tel,
      "Email : " + (email || "non renseigné"),
      "Nombre de personnes : " + (personnes || "non précisé"),
      "Date souhaitée : " + (date || "non précisée"),
      "Heure souhaitée : " + (heure || "non précisée"),
      "Message : " + (message || "aucun")
    ].join("\n");

    var fullText = "À : " + RESTAURANT_EMAIL + String.fromCharCode(10)
      + "Objet : " + subject + String.fromCharCode(10) + String.fromCharCode(10)
      + body;

    function showFallback() {
      status.innerHTML = "Voici votre demande, copiez-la et envoyez-la par email à <strong>" + RESTAURANT_EMAIL + "</strong> :<br><textarea class='email-fallback-text' readonly>" + fullText.replace(/</g, "&lt;") + "</textarea>";
      status.className = "res-status ok";
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fullText).then(function () {
        status.innerHTML = "Demande copiée dans le presse-papiers ! Collez-la dans un email à <strong>" + RESTAURANT_EMAIL + "</strong> (ou dans un SMS, WhatsApp...).";
        status.className = "res-status ok";
      }).catch(showFallback);
    } else {
      showFallback();
    }
  });

  var WHATSAPP_NUMBER = "2290154263266";
  var waBtn = document.getElementById("resWhatsapp");
  if (waBtn) {
    waBtn.addEventListener("click", function () {
      var data = new FormData(form);
      var nom = (data.get("nom") || "").toString();
      var personnes = (data.get("personnes") || "").toString();
      var date = (data.get("date") || "").toString();
      var heure = (data.get("heure") || "").toString();
      var message = (data.get("message") || "").toString();

      var text = [
        "Bonjour Pino Restau, je souhaite réserver une table.",
        "Nom : " + (nom || "non renseigné"),
        personnes ? ("Nombre de personnes : " + personnes) : null,
        date ? ("Date : " + date) : null,
        heure ? ("Heure : " + heure) : null,
        message ? ("Message : " + message) : null
      ].filter(Boolean).join(String.fromCharCode(10));

      var waUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
      var waLink = document.createElement("a");
      waLink.href = waUrl;
      waLink.target = "_blank";
      waLink.rel = "noopener noreferrer";
      document.body.appendChild(waLink);
      waLink.click();
      document.body.removeChild(waLink);

      status.innerHTML = "WhatsApp devrait s'ouvrir dans un nouvel onglet. Rien ne s'est passé ? <a href='" + waUrl + "' target='_blank' rel='noopener noreferrer' class='manual-whatsapp-link'>Cliquez ici pour l'ouvrir manuellement</a>.";
      status.className = "res-status ok";
    });
  }
})();

(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var targets = document.querySelectorAll('.dish-card, .gallery-item, .testimonial-card, .cat-title, .story-art, .story > div, .feature-card, .faq-item, .contact-side');
  if (!('IntersectionObserver' in window) || !targets.length) return;
  targets.forEach(function (el) { el.classList.add('reveal'); });
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  targets.forEach(function (el) { obs.observe(el); });
})();

(function () {
  var tabs = document.querySelectorAll('.category-tabs a');
  var cats = document.querySelectorAll('.menu-category');
  if (!tabs.length || !cats.length || !('IntersectionObserver' in window)) return;

  function setActive(id) {
    tabs.forEach(function (tab) {
      tab.classList.toggle('active', tab.getAttribute('data-cat') === id);
    });
  }

  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: '-140px 0px -60% 0px', threshold: 0 });

  cats.forEach(function (cat) { obs.observe(cat); });
})();

(function () {
  var RESTAURANT_EMAIL = "jospinfaleti1@gmail.com";
  var WHATSAPP_NUMBER = "2290154263266";
  var STORAGE_KEY = "pinoRestauCart";

  var cart = [];
  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved) cart = JSON.parse(saved) || [];
  } catch (e) { cart = []; }

  var fab = document.getElementById("cartFab");
  var badge = document.getElementById("cartBadge");
  var overlay = document.getElementById("cartOverlay");
  var drawer = document.getElementById("cartDrawer");
  var closeBtn = document.getElementById("cartClose");
  var body = document.getElementById("cartBody");
  var emptyMsg = document.getElementById("cartEmpty");
  var summary = document.getElementById("cartSummary");
  var totalEl = document.getElementById("cartTotal");
  var form = document.getElementById("cartForm");
  var modeSelect = document.getElementById("cartMode");
  var addressWrap = document.getElementById("cartAddressWrap");
  var copyBtn = document.getElementById("cartCopy");
  var waBtn = document.getElementById("cartWhatsapp");
  var status = document.getElementById("cartStatus");

  function formatFcfa(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) {}
  }

  function total() {
    return cart.reduce(function (sum, it) { return sum + it.price * it.qty; }, 0);
  }

  function render() {
    badge.textContent = cart.reduce(function (s, it) { return s + it.qty; }, 0);
    badge.classList.toggle("show", cart.length > 0);

    if (!cart.length) {
      emptyMsg.style.display = "block";
      summary.style.display = "none";
      var items0 = body.querySelectorAll(".cart-item");
      items0.forEach(function (el) { el.remove(); });
      return;
    }

    emptyMsg.style.display = "none";
    summary.style.display = "block";

    var items = body.querySelectorAll(".cart-item");
    items.forEach(function (el) { el.remove(); });

    cart.forEach(function (it, idx) {
      var row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML =
        '<div><div class="cart-item-name">' + it.name + '</div>' +
        '<div class="cart-item-price mono">' + formatFcfa(it.price) + ' / unité</div></div>' +
        '<div class="cart-item-total mono">' + formatFcfa(it.price * it.qty) + '</div>' +
        '<div class="cart-item-controls">' +
        '<button type="button" class="qty-btn" data-action="dec" data-idx="' + idx + '">−</button>' +
        '<span class="qty-value mono">' + it.qty + '</span>' +
        '<button type="button" class="qty-btn" data-action="inc" data-idx="' + idx + '">+</button>' +
        '<button type="button" class="cart-item-remove" data-action="remove" data-idx="' + idx + '">Retirer</button>' +
        '</div>';
      body.insertBefore(row, emptyMsg);
    });

    totalEl.textContent = formatFcfa(total());
    save();
  }

  function bump(el) {
    if (!el) return;
    el.classList.remove("bump");
    void el.offsetWidth;
    el.classList.add("bump");
  }

  function addToCart(name, price, btn) {
    var existing = cart.find(function (it) { return it.name === name; });
    if (existing) { existing.qty += 1; } else { cart.push({ name: name, price: price, qty: 1 }); }
    render();
    bump(badge);
    bump(fab);
    var navBadgeEl = document.getElementById("siteNavCartBadge");
    if (navBadgeEl) bump(navBadgeEl);
    if (btn) {
      var original = btn.textContent;
      btn.textContent = "Ajouté ✓";
      btn.classList.add("just-added");
      setTimeout(function () {
        btn.textContent = original;
        btn.classList.remove("just-added");
      }, 1100);
    }
  }

  document.addEventListener("click", function (e) {
    var addBtn = e.target.closest(".add-cart-btn");
    if (addBtn) {
      addToCart(addBtn.getAttribute("data-name"), parseInt(addBtn.getAttribute("data-price"), 10), addBtn);
      return;
    }
    var qtyBtn = e.target.closest(".qty-btn, .cart-item-remove");
    if (qtyBtn) {
      var idx = parseInt(qtyBtn.getAttribute("data-idx"), 10);
      var action = qtyBtn.getAttribute("data-action");
      if (action === "inc") cart[idx].qty += 1;
      if (action === "dec") { cart[idx].qty -= 1; if (cart[idx].qty <= 0) cart.splice(idx, 1); }
      if (action === "remove") cart.splice(idx, 1);
      render();
    }
  });

  function openCart() {
    overlay.classList.add("open");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
  }
  function closeCart() {
    overlay.classList.remove("open");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }
  fab.addEventListener("click", openCart);
  closeBtn.addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);

  modeSelect.addEventListener("change", function () {
    addressWrap.style.display = modeSelect.value === "Livraison" ? "flex" : "none";
  });

  function buildOrderText() {
    var data = new FormData(form);
    var nom = (data.get("nom") || "").toString();
    var tel = (data.get("telephone") || "").toString();
    var mode = (data.get("mode") || "").toString();
    var adresse = (data.get("adresse") || "").toString();
    var notes = (data.get("notes") || "").toString();

    var lines = ["Nouvelle commande pour Pino Restau", ""];
    cart.forEach(function (it) {
      lines.push(it.qty + " x " + it.name + " : " + formatFcfa(it.price * it.qty));
    });
    lines.push("");
    lines.push("Total : " + formatFcfa(total()));
    lines.push("");
    lines.push("Nom : " + nom);
    lines.push("Téléphone : " + tel);
    lines.push("Mode : " + mode);
    if (mode === "Livraison") lines.push("Adresse : " + (adresse || "non renseignée"));
    lines.push("Notes : " + (notes || "aucune"));
    return { nom: nom, tel: tel, text: lines.join(String.fromCharCode(10)) };
  }

  function validate() {
    if (!cart.length) {
      status.textContent = "Votre panier est vide.";
      status.className = "res-status err";
      return false;
    }
    if (!form.reportValidity()) {
      status.textContent = "Merci de renseigner votre nom et téléphone.";
      status.className = "res-status err";
      return false;
    }
    return true;
  }

  copyBtn.addEventListener("click", function () {
    if (!validate()) return;
    var order = buildOrderText();
    var fullText = "À : " + RESTAURANT_EMAIL + String.fromCharCode(10) +
      "Objet : Commande de " + order.nom + String.fromCharCode(10) + String.fromCharCode(10) +
      order.text;

    function showFallback() {
      status.innerHTML = "Voici votre commande, copiez-la et envoyez-la par email à <strong>" + RESTAURANT_EMAIL + "</strong> :<br><textarea class='email-fallback-text email-fallback-text-order' readonly>" + fullText.replace(/</g, "&lt;") + "</textarea>";
      status.className = "res-status ok";
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fullText).then(function () {
        status.innerHTML = "Commande copiée dans le presse-papiers ! Collez-la dans un email à <strong>" + RESTAURANT_EMAIL + "</strong>.";
        status.className = "res-status ok";
      }).catch(showFallback);
    } else {
      showFallback();
    }
  });

  waBtn.addEventListener("click", function () {
    if (!validate()) return;
    var order = buildOrderText();
    var waUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(order.text);
    var waLink = document.createElement("a");
    waLink.href = waUrl;
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    document.body.appendChild(waLink);
    waLink.click();
    document.body.removeChild(waLink);

    status.innerHTML = "WhatsApp devrait s'ouvrir dans un nouvel onglet avec votre commande prête à envoyer.";
    status.className = "res-status ok";
  });

  render();
})();

(function () {
  var dropdown = document.getElementById('menuDropdown');
  var toggle = document.getElementById('menuDropdownToggle');
  if (!dropdown || !toggle) return;

  function close() {
    dropdown.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  function toggleOpen() {
    var isOpen = dropdown.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  toggle.addEventListener('click', function (e) {
    e.preventDefault();
    toggleOpen();
  });

  dropdown.querySelectorAll('.menu-dropdown-list a').forEach(function (link) {
    link.addEventListener('click', close);
  });

  document.addEventListener('click', function (e) {
    if (!dropdown.contains(e.target)) close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
})();

(function () {
  var burger = document.getElementById('siteNavBurger');
  var nav = document.getElementById('siteNav');
  var mobileNav = document.getElementById('siteNavMobile');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('mobile-open');
      burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    if (mobileNav) {
      mobileNav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          nav.classList.remove('mobile-open');
          burger.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }

  var navCartBtn = document.getElementById('siteNavCart');
  var cartFab = document.getElementById('cartFab');
  if (navCartBtn && cartFab) {
    navCartBtn.addEventListener('click', function () { cartFab.click(); });
  }

  var srcBadge = document.getElementById('cartBadge');
  var navBadge = document.getElementById('siteNavCartBadge');
  if (srcBadge && navBadge) {
    var syncBadge = function () {
      navBadge.textContent = srcBadge.textContent;
      navBadge.hidden = !srcBadge.classList.contains('show');
    };
    syncBadge();
    new MutationObserver(syncBadge).observe(srcBadge, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    var onScroll = function () {
      if (window.scrollY > 700) backToTop.classList.add('show');
      else backToTop.classList.remove('show');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();

var lastFocusedBeforeLightbox = null;
  function openLightbox(el) {
    var img = el.querySelector('img');
    var lb = document.getElementById('lightbox');
    var lbImg = document.getElementById('lightboxImg');
    if (!img || !lb || !lbImg) return;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lastFocusedBeforeLightbox = document.activeElement;
    var closeBtn = document.getElementById('lightboxClose');
    if (closeBtn) closeBtn.focus();
  }
  function closeLightbox() {
    var lb = document.getElementById('lightbox');
    if (!lb || !lb.classList.contains('is-open')) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedBeforeLightbox) lastFocusedBeforeLightbox.focus();
  }
  (function () {
    var lb = document.getElementById('lightbox');
    var closeBtn = document.getElementById('lightboxClose');
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (lb) lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLightbox(); });
  })();

  document.querySelectorAll('.gallery-item').forEach(function (item) {
    item.addEventListener('click', function () { openLightbox(item); });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

/**
 * Bodomzor Specialty Coffee & Roastery — Shared UI & Cart Logic
 */

(function () {
  const CART_KEY = 'bodomzor_cart_v1';

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
    renderCartDrawer();
  }

  function formatUZS(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' UZS';
  }

  function parsePrice(text) {
    const digits = (text || '').replace(/[^\d]/g, '');
    return parseInt(digits, 10) || 0;
  }

  function updateCartBadge() {
    const cart = getCart();
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('[data-cart-count]').forEach((badge) => {
      badge.textContent = totalQty;
      if (totalQty > 0) {
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    });
  }

  function showToast(message) {
    let container = document.getElementById('globalToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'globalToastContainer';
      container.className = 'fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className =
      'pointer-events-auto bg-primary text-on-primary px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-sm font-medium transition-all duration-300 translate-y-2 opacity-0';
    toast.innerHTML = `
      <span class="material-symbols-outlined text-secondary-container text-lg">check_circle</span>
      <span>${message}</span>
    `;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
    });

    setTimeout(() => {
      toast.classList.add('translate-y-2', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 2600);
  }

  window.addToCart = function (name, price, img) {
    const cart = getCart();
    const existing = cart.find((i) => i.name === name);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ name, price, img: img || 'assets/img/logo.svg', qty: 1 });
    }
    saveCart(cart);
    showToast(`"${name}" savatga qo'shildi`);
  };

  window.updateCartQty = function (index, delta) {
    const cart = getCart();
    if (!cart[index]) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    saveCart(cart);
  };

  window.clearCart = function () {
    saveCart([]);
  };

  function ensureCartDrawer() {
    if (document.getElementById('cartDrawer')) return;

    const drawer = document.createElement('div');
    drawer.id = 'cartDrawer';
    drawer.className = 'fixed inset-0 z-[90] hidden';
    drawer.innerHTML = `
      <div id="cartBackdrop" class="absolute inset-0 bg-primary/40 backdrop-blur-xs transition-opacity"></div>
      <aside class="absolute top-0 right-0 h-full w-full max-w-md bg-surface shadow-2xl flex flex-col">
        <div class="p-6 border-b border-outline-variant/40 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <span class="material-symbols-outlined text-secondary">shopping_bag</span>
            <h2 class="font-headline-sm text-headline-sm text-primary">Sizning buyurtmangiz</h2>
          </div>
          <button id="closeCartBtn" type="button" aria-label="Savatni yopish" class="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-primary transition-colors">
            <span class="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <div id="cartItemsContainer" class="flex-1 overflow-y-auto p-6 space-y-4"></div>

        <div id="cartFooter" class="p-6 bg-surface-container-low border-t border-outline-variant/40 space-y-4">
          <div class="flex items-center justify-between">
            <span class="font-body-md text-on-surface-variant">Jami summa:</span>
            <span id="cartTotalAmount" class="font-headline-md text-headline-md text-primary">0 UZS</span>
          </div>
          <form id="cartOrderForm" class="space-y-3">
            <div class="grid grid-cols-2 gap-2">
              <input id="orderName" type="text" required placeholder="Ismingiz" class="w-full px-3 py-2.5 bg-surface rounded-lg text-sm text-on-surface border border-outline-variant/50 focus:outline-none focus:ring-1 focus:ring-secondary" />
              <input id="orderPhone" type="tel" required placeholder="+998 90 123 45 67" class="w-full px-3 py-2.5 bg-surface rounded-lg text-sm text-on-surface border border-outline-variant/50 focus:outline-none focus:ring-1 focus:ring-secondary" />
            </div>
            <button type="submit" class="w-full bg-primary hover:bg-secondary text-on-primary py-3 rounded-lg font-label-lg text-label-lg uppercase tracking-wider transition-colors shadow-md">
              Buyurtmani tasdiqlash
            </button>
          </form>
        </div>
      </aside>
    `;
    document.body.appendChild(drawer);

    document.getElementById('cartBackdrop').addEventListener('click', closeCartDrawer);
    document.getElementById('closeCartBtn').addEventListener('click', closeCartDrawer);
    document.getElementById('cartOrderForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const name = document.getElementById('orderName').value.trim();
      if (!name) return;
      clearCart();
      closeCartDrawer();
      showToast(`Rahmat, ${name}! Buyurtmangiz qabul qilindi.`);
      e.target.reset();
    });
  }

  function renderCartDrawer() {
    const container = document.getElementById('cartItemsContainer');
    const totalEl = document.getElementById('cartTotalAmount');
    const footerEl = document.getElementById('cartFooter');
    if (!container || !totalEl || !footerEl) return;

    const cart = getCart();
    if (cart.length === 0) {
      container.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center py-12">
          <span class="material-symbols-outlined text-5xl text-outline-variant mb-3">local_cafe</span>
          <p class="font-headline-sm text-headline-sm text-primary">Savat hozircha bo'sh</p>
          <p class="font-body-sm text-on-surface-variant mt-1 max-w-xs">Menyudan yoqtirgan qahva yoki pishiriqlaringizni tanlab "+" tugmasini bosing.</p>
          <a href="menu.html" class="mt-5 bg-primary hover:bg-secondary text-on-primary px-5 py-2.5 rounded-lg font-label-md uppercase tracking-wider transition-colors">Menyuni ochish</a>
        </div>
      `;
      footerEl.classList.add('hidden');
      return;
    }

    footerEl.classList.remove('hidden');
    let total = 0;
    container.innerHTML = cart
      .map((item, idx) => {
        total += item.price * item.qty;
        return `
          <div class="flex items-center gap-3 bg-surface-container-lowest p-3 rounded-xl shadow-xs">
            <img src="${item.img}" alt="${item.name}" class="w-16 h-16 rounded-lg object-cover bg-surface-container shrink-0" />
            <div class="flex-1 min-w-0">
              <h4 class="font-headline-sm text-base text-primary truncate">${item.name}</h4>
              <p class="font-body-sm text-secondary font-medium">${formatUZS(item.price)}</p>
            </div>
            <div class="flex items-center gap-1.5 bg-surface-container rounded-lg p-1">
              <button type="button" onclick="updateCartQty(${idx}, -1)" class="w-7 h-7 rounded flex items-center justify-center hover:bg-surface text-primary font-bold">-</button>
              <span class="w-6 text-center text-sm font-semibold text-primary">${item.qty}</span>
              <button type="button" onclick="updateCartQty(${idx}, 1)" class="w-7 h-7 rounded flex items-center justify-center hover:bg-surface text-primary font-bold">+</button>
            </div>
          </div>
        `;
      })
      .join('');

    totalEl.textContent = formatUZS(total);
  }

  window.openCartDrawer = function () {
    ensureCartDrawer();
    renderCartDrawer();
    document.getElementById('cartDrawer').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  };

  window.closeCartDrawer = function () {
    const drawer = document.getElementById('cartDrawer');
    if (drawer) drawer.classList.add('hidden');
    document.body.style.overflow = '';
  };

  function setupMobileMenu() {
    const toggleBtn = document.getElementById('mobileMenuToggle');
    const mobileMenu = document.getElementById('mobileMenuDrawer');
    if (!toggleBtn || !mobileMenu) return;

    toggleBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden');
      const icon = toggleBtn.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = isHidden ? 'close' : 'menu';
    });
  }

  function setupCardOrderButtons() {
    // Attach click handlers to all "+" order buttons on Home & Menu cards
    document.querySelectorAll('button[aria-label="Buyurtma qilish"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.group, .menu-card');
        if (!card) return;
        const titleEl = card.querySelector('h3');
        const priceEl = btn.parentElement.querySelector('span');
        const imgEl = card.querySelector('img');
        const name = titleEl ? titleEl.textContent.trim() : 'Bodomzor Mahsuloti';
        const price = priceEl ? parsePrice(priceEl.textContent) : 0;
        const img = imgEl ? imgEl.getAttribute('src') : '';
        window.addToCart(name, price, img);
      });
    });
  }

  function setupNewsletterForms() {
    document.querySelectorAll('footer form').forEach((form) => {
      const input = form.querySelector('input[type="email"]');
      const btn = form.querySelector('button');
      if (!input || !btn) return;

      const handleSubscribe = () => {
        const email = input.value.trim();
        if (!email || !email.includes('@')) {
          showToast('Iltimos, to‘g‘ri elektron pochta kiriting');
          input.focus();
          return;
        }
        input.value = '';
        showToast('Obuna muvaffaqiyatli rasmiylashtirildi!');
      };

      btn.addEventListener('click', handleSubscribe);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSubscribe();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    ensureCartDrawer();
    updateCartBadge();
    setupMobileMenu();
    setupCardOrderButtons();
    setupNewsletterForms();
  });
})();

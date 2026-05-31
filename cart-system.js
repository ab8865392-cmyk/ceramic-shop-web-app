/* ═══════════════════════════════════════════════════════════
   CERAMORIA — Unified Cart & Favorites System
   يجب تضمين هذا الملف في جميع صفحات المنتجات
   ═══════════════════════════════════════════════════════════ */

const CeramoriaCart = (() => {

  /* --- المفاتيح المستخدمة في LocalStorage --- */
  const CART_KEY      = 'ceramoriaCart';
  const FAV_KEY       = 'ceramoriaFavorites';
  const DELIVERY_FEE  = 600;      // رسوم التوصيل بالدينار
  const FREE_THRESHOLD = 15000;   // الحد الذي يصبح فوقه التوصيل مجاناً

  /* ─────────────────── دوال السلة ─────────────────── */

  // جلب محتويات السلة من الذاكرة
  function getCart() {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  }

  // حفظ السلة في الذاكرة
  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  // إضافة منتج للسلة
  function addItem(name, price, imgSrc) {
    const cart = getCart();
    cart.push({ id: Date.now(), name, price, img: imgSrc || '' });
    saveCart(cart);
    updateSummaryUI();   // تحديث الواجهة
    animateSummaryPop(); // تأثير حركي بسيط
    showToast(name, price);
  }

  // حذف منتج من السلة باستخدام الـ id
  function removeItem(id) {
    const cart = getCart().filter(item => item.id !== id);
    saveCart(cart);
    updateSummaryUI();
  }

  // تفريغ السلة بالكامل
  function clearCart() {
    saveCart([]);
    updateSummaryUI();
  }

  // حساب مجموع أسعار المنتجات (بدون التوصيل)
  function getSubtotal() {
    return getCart().reduce((sum, item) => sum + item.price, 0);
  }

  // حساب رسوم التوصيل: مجاني فوق 15000 دج، وإلا 600 دج
  function getDeliveryFee() {
    return getSubtotal() >= FREE_THRESHOLD ? 0 : DELIVERY_FEE;
  }

  // المجموع الكلي شامل التوصيل
  function getTotal() {
    return getSubtotal() + getDeliveryFee();
  }

  // عدد المنتجات في السلة
  function getCount() {
    return getCart().length;
  }

  /* ─────────────────── دوال المفضلة ─────────────────── */

  // جلب المفضلة من الذاكرة
  function getFavorites() {
    return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
  }

  // حفظ المفضلة في الذاكرة
  function saveFavorites(favs) {
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  }

  // إضافة أو إزالة منتج من المفضلة (Toggle)
  function toggleFavorite(name, price, imgSrc) {
    let favs = getFavorites();
    const exists = favs.find(f => f.name === name);

    if (exists) {
      // إذا كان موجوداً، احذفه
      favs = favs.filter(f => f.name !== name);
      showToast(name, null, 'removed from favorites ❌');
    } else {
      // إذا لم يكن موجوداً، أضفه
      favs.push({ name, price, img: imgSrc || '' });
      showToast(name, null, 'added to favorites ❤️');
    }

    saveFavorites(favs);
    updateFavBadge();

    // تحديث شكل زر القلب في الصفحة الحالية
    updateHeartButtons();

    return !exists; // يعيد true إذا تمت الإضافة
  }

  // هل المنتج في المفضلة؟
  function isFavorite(name) {
    return getFavorites().some(f => f.name === name);
  }

  /* ─────────────────── تحديث الواجهة ─────────────────── */

  // تحديث الـ Aside الصغير (عدد المنتجات + المجموع)
  function updateSummaryUI() {
    const countEl    = document.getElementById('item-count');
    const totalEl    = document.getElementById('total-price');
    const deliveryEl = document.getElementById('delivery-fee');

    if (countEl) countEl.innerText = getCount();
    if (totalEl) totalEl.innerText = getSubtotal().toLocaleString();
    if (deliveryEl) {
      // إظهار رسالة التوصيل: مجاني أو 600 دج
      if (getDeliveryFee() === 0) {
        deliveryEl.innerHTML = '<span style="color:#27ae60; font-size:0.75rem;">✅ Free delivery!</span>';
      } else {
        const remaining = FREE_THRESHOLD - getSubtotal();
        deliveryEl.innerHTML = `<span style="color:#A66348; font-size:0.7rem;">+600 DA · add ${remaining.toLocaleString()} DA for free</span>`;
      }
    }

    updateCartBadge();
  }

  // تحديث الشارة الحمراء على أيقونة السلة في الهيدر
  function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (!badge) return;
    const count = getCount();
    badge.innerText = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }

  // تحديث الشارة الحمراء على أيقونة المفضلة في الهيدر
  function updateFavBadge() {
    const badge = document.getElementById('fav-badge');
    if (!badge) return;
    const count = getFavorites().length;
    badge.innerText = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }

  // تأثير اهتزاز بسيط على صندوق السلة
  function animateSummaryPop() {
    const summary = document.querySelector('.cart-summary');
    if (!summary) return;
    summary.style.transition = 'transform 0.15s cubic-bezier(.36,.07,.19,.97)';
    summary.style.transform = 'scale(1.07) translateY(-4px)';
    setTimeout(() => { summary.style.transform = 'scale(1) translateY(0)'; }, 200);
  }

  // تحديث أزرار القلب (❤️) في الصفحة الحالية
  function updateHeartButtons() {
    document.querySelectorAll('.fav-btn').forEach(btn => {
      const name = btn.dataset.name;
      if (name) {
        btn.innerText = isFavorite(name) ? '❤️' : '🤍';
        btn.title = isFavorite(name) ? 'Remove from favorites' : 'Add to favorites';
      }
    });
  }

  /* ─────────────────── إشعار Toast ─────────────────── */
  function showToast(name, price, customMsg) {
    let container = document.getElementById('ceramoria-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'ceramoria-toast-container';
      container.style.cssText = `
        position:fixed; bottom:110px; right:25px;
        display:flex; flex-direction:column; gap:10px;
        z-index:99999; pointer-events:none;
      `;
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.style.cssText = `
      background:#232C42; color:#F8F5F0;
      padding:14px 20px; border-radius:14px;
      font-family:'Poppins','Segoe UI',sans-serif; font-size:0.85rem;
      border-left:4px solid #A66348;
      box-shadow:0 8px 25px rgba(0,0,0,0.3);
      display:flex; align-items:center; gap:10px;
      transform:translateX(120%);
      transition:transform 0.4s cubic-bezier(0.175,0.885,0.32,1.275);
      min-width:220px; pointer-events:none;
    `;

    // محتوى الإشعار
    const msg = customMsg || `${(price || 0).toLocaleString()} DA added to cart`;
    toast.innerHTML = `
      <span style="font-size:1.1rem;">✓</span>
      <div>
        <div style="font-weight:600;color:#A66348;">${name || 'Item'}</div>
        <div style="opacity:0.7;font-size:0.78rem;">${msg}</div>
      </div>
    `;

    container.appendChild(toast);

    // تأثير الظهور
    requestAnimationFrame(() => { toast.style.transform = 'translateX(0)'; });

    // تأثير الاختفاء بعد 2.8 ثانية
    setTimeout(() => {
      toast.style.transform = 'translateX(120%)';
      setTimeout(() => toast.remove(), 400);
    }, 2800);
  }

  /* ─────────────────── تهيئة أولية ─────────────────── */
  function init() {
    updateSummaryUI();
    updateFavBadge();
    updateHeartButtons();
  }

  document.addEventListener('DOMContentLoaded', init);

  // تصدير الدوال للاستخدام الخارجي
  return {
    addItem, removeItem, clearCart,
    getCart, getSubtotal, getDeliveryFee, getTotal, getCount,
    toggleFavorite, getFavorites, isFavorite,
    updateSummaryUI, updateFavBadge
  };

})();

/* ═══════════════════════════════════════════════════════════
   دوال مساعدة عالمية — استخدمها في زر onclick مباشرة
   ═══════════════════════════════════════════════════════════ */

// إضافة للسلة — مثال: addToCart('اسم المنتج', 3000, this)
function addToCart(name, price, btnEl) {
  const imgSrc = btnEl
    ? (btnEl.closest('article')?.querySelector('img')?.src || '')
    : '';
  CeramoriaCart.addItem(name, price, imgSrc);
}

// تبديل المفضلة — مثال: toggleFav('اسم المنتج', 3000, this)
function toggleFav(name, price, btnEl) {
  const imgSrc = btnEl
    ? (btnEl.closest('article')?.querySelector('img')?.src || '')
    : '';
  const added = CeramoriaCart.toggleFavorite(name, price, imgSrc);
  // تحديث شكل الزر الذي ضُغط عليه فوراً
  if (btnEl) {
    btnEl.innerText = added ? '❤️' : '🤍';
  }
}
function toggleMenu(x) {
    // 1. تحويل شكل الخطوط الثلاثة إلى X أو العكس
    x.classList.toggle("change");

    // 2. فتح أو إغلاق القائمة الجانبية
    const nav = document.getElementById("side-nav");
    if (nav.style.width === "280px") {
        nav.style.width = "0";
    } else {
        nav.style.width = "280px";
    }
}
function updateSummaryUI() {
    const cart = getCart();
    const favorites = getFavorites();

    // تحديث عداد السلة في الأعلى
    const cartBadge = document.getElementById('cart-badge');
    if (cartBadge) {
        cartBadge.innerText = cart.length;
    }

    // تحديث عداد المفضلة في الأعلى
    const favBadge = document.getElementById('fav-badge');
    if (favBadge) {
        favBadge.innerText = favorites.length;
    }

    // التحديثات الأخرى للملخص (إذا كانت موجودة في الصفحة)
    const itemCountEl = document.getElementById('item-count');
    const totalPriceEl = document.getElementById('total-price');
    
    if (itemCountEl) itemCountEl.innerText = cart.length;
    if (totalPriceEl) {
        const total = cart.reduce((sum, item) => sum + item.price, 0);
        totalPriceEl.innerText = total;
    }
}
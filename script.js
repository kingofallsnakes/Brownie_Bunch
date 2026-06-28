// ===== BROWNIE BUNCH — CART & WHATSAPP ORDERING =====

// ===== MENU DATA =====
const MENU_ITEMS = {
    'classic': {
        name: 'Classic Brownie',
        price: 70,
        image: 'images/classic_brownie.png',
        category: 'Brownie Bunch'
    },
    'dark-choco': {
        name: 'Dark Chocolate Brownie',
        price: 70,
        image: 'images/dark_chocolate_brownie.png',
        category: 'Brownie Bunch'
    },
    'white-choco': {
        name: 'White Chocolate Brownie',
        price: 80,
        image: 'images/white_chocolate_brownie.png',
        category: 'Brownie Bunch'
    },
    'triple-choco': {
        name: 'Triple Chocolate Brownie',
        price: 80,
        image: 'images/triple_chocolate_brownie.png',
        category: 'Brownie Bunch'
    },
    'dryfruit': {
        name: 'Dry Fruit Brownie',
        price: 180,
        image: 'images/dryfruit_brownie.png',
        category: 'Brownie Bunch'
    },
    'kinder': {
        name: 'Kinder Triple Choco Brownie',
        price: 250,
        image: 'images/kinder_brownie.png',
        category: 'Premium Loaded'
    },
    'biscoff': {
        name: 'Biscoff Loaded Brownie',
        price: 200,
        image: 'images/biscoff_brownie.png',
        category: 'Premium Loaded'
    },
    'oreo-kitkat': {
        name: 'Oreo KitKat Brownie',
        price: 170,
        image: 'images/oreo_kitkat_brownie.png',
        category: 'Premium Loaded'
    },
    'marshmallow': {
        name: 'Loaded Marshmallow Brownie',
        price: 100,
        image: 'images/marshmallow_brownie.png',
        category: 'Premium Loaded'
    },
    'kunafa': {
        name: 'Kunafa Deluxe Brownie',
        price: 200,
        image: 'images/kunafa_brownie.png',
        category: 'Premium Loaded'
    },
    'plain-fries': {
        name: 'Plain Fresh Fries',
        price: 79,
        image: 'images/plain_fries.png',
        category: 'Savoury Bites'
    },
    'peri-fries': {
        name: 'Peri Peri Fresh Fries',
        price: 99,
        image: 'images/peri_peri_fries.png',
        category: 'Savoury Bites'
    },
    'nuggets': {
        name: 'Nuggets',
        price: 129,
        image: 'images/nuggets.png',
        category: 'Savoury Bites'
    },
    'popcorn': {
        name: 'Chicken Pop Corn',
        price: 129,
        image: 'images/chicken_popcorn.png',
        category: 'Savoury Bites'
    }
};

// Admin WhatsApp number (India +91)
const ADMIN_WHATSAPP = '918143994885';

// ===== CART STATE =====
let cart = {};

// Load cart from localStorage if exists
function loadCart() {
    try {
        const saved = localStorage.getItem('brownieBunchCart');
        if (saved) {
            cart = JSON.parse(saved);
            updateCartUI();
        }
    } catch (e) {
        cart = {};
    }
}

// Save cart to localStorage
function saveCart() {
    try {
        localStorage.setItem('brownieBunchCart', JSON.stringify(cart));
    } catch (e) {
        // Silent fail
    }
}

// ===== CART OPERATIONS =====

function addToCart(itemId) {
    if (!MENU_ITEMS[itemId]) return;

    if (cart[itemId]) {
        cart[itemId].qty += 1;
    } else {
        cart[itemId] = { qty: 1 };
    }

    saveCart();
    updateCartUI();
    showToast(`${MENU_ITEMS[itemId].name} added to cart!`);
    animateAddButton(itemId);
}

function removeFromCart(itemId) {
    delete cart[itemId];
    saveCart();
    updateCartUI();
}

function updateQuantity(itemId, delta) {
    if (!cart[itemId]) return;

    cart[itemId].qty += delta;

    if (cart[itemId].qty <= 0) {
        removeFromCart(itemId);
        return;
    }

    saveCart();
    updateCartUI();
}

function getCartTotal() {
    let total = 0;
    for (const [id, item] of Object.entries(cart)) {
        if (MENU_ITEMS[id]) {
            total += MENU_ITEMS[id].price * item.qty;
        }
    }
    return total;
}

function getCartItemCount() {
    let count = 0;
    for (const item of Object.values(cart)) {
        count += item.qty;
    }
    return count;
}

// ===== UI UPDATES =====

function updateCartUI() {
    const count = getCartItemCount();
    const total = getCartTotal();

    // Update badges
    const badges = document.querySelectorAll('.cart-badge');
    badges.forEach(badge => {
        badge.textContent = count;
        if (count > 0) {
            badge.classList.add('show');
            badge.classList.add('pulse');
            setTimeout(() => badge.classList.remove('pulse'), 400);
        } else {
            badge.classList.remove('show');
        }
    });

    // Update cart items list
    renderCartItems();

    // Update footer
    const footer = document.getElementById('cartFooter');
    const itemCountEl = document.getElementById('cartItemCount');
    const totalEl = document.getElementById('cartTotal');

    if (count > 0) {
        footer.style.display = 'block';
        itemCountEl.textContent = count;
        totalEl.textContent = `₹${total}`;
    } else {
        footer.style.display = 'none';
    }
}

function renderCartItems() {
    const container = document.getElementById('cartItems');
    const entries = Object.entries(cart);

    if (entries.length === 0) {
        container.innerHTML = `
            <div class="cart-empty">
                <div class="cart-empty-icon">🛒</div>
                <p class="cart-empty-text">Your cart is empty</p>
                <p class="cart-empty-sub">Browse our menu and add some delicious treats!</p>
            </div>
        `;
        return;
    }

    let html = '';
    for (const [id, item] of entries) {
        const menuItem = MENU_ITEMS[id];
        if (!menuItem) continue;

        const itemTotal = menuItem.price * item.qty;

        html += `
            <div class="cart-item" id="cart-item-${id}">
                <div class="cart-item-image">
                    <img src="${menuItem.image}" alt="${menuItem.name}" loading="lazy">
                </div>
                <div class="cart-item-details">
                    <h4 class="cart-item-name">${menuItem.name}</h4>
                    <p class="cart-item-price">₹${menuItem.price} each</p>
                    <div class="cart-item-controls">
                        <button class="qty-btn" onclick="updateQuantity('${id}', -1)" aria-label="Decrease quantity">−</button>
                        <span class="qty-value">${item.qty}</span>
                        <button class="qty-btn" onclick="updateQuantity('${id}', 1)" aria-label="Increase quantity">+</button>
                    </div>
                </div>
                <div style="display:flex; flex-direction:column; align-items:flex-end; gap:8px;">
                    <button class="cart-item-remove" onclick="removeFromCart('${id}')" aria-label="Remove item">🗑️</button>
                    <span class="cart-item-total">₹${itemTotal}</span>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}

// ===== CART PANEL TOGGLE =====

function openCart() {
    document.getElementById('cartOverlay').classList.add('open');
    document.getElementById('cartPanel').classList.add('open');
    document.body.classList.add('no-scroll');
}

function closeCart() {
    document.getElementById('cartOverlay').classList.remove('open');
    document.getElementById('cartPanel').classList.remove('open');
    document.body.classList.remove('no-scroll');
}

// ===== WHATSAPP ORDERING =====

function sendToWhatsApp() {
    const entries = Object.entries(cart);
    if (entries.length === 0) return;

    const customerName = document.getElementById('customerName').value.trim();
    const customerAddress = document.getElementById('customerAddress').value.trim();
    const total = getCartTotal();

    // Build message
    let message = `🍫 *New Order from Brownie Bunch Website* 🍫\n\n`;

    if (customerName) {
        message += `👤 *Name:* ${customerName}\n`;
    }
    if (customerAddress) {
        message += `📍 *Address:* ${customerAddress}\n`;
    }

    message += `\n📋 *Order Details:*\n`;
    message += `━━━━━━━━━━━━━━━━━━\n`;

    for (const [id, item] of entries) {
        const menuItem = MENU_ITEMS[id];
        if (!menuItem) continue;
        const itemTotal = menuItem.price * item.qty;
        message += `• ${item.qty}x ${menuItem.name} — ₹${itemTotal}\n`;
    }

    message += `━━━━━━━━━━━━━━━━━━\n`;
    message += `💰 *Total: ₹${total}*\n\n`;
    message += `Please confirm availability! 🙏`;

    // Encode and open WhatsApp
    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodedMessage}`;

    window.open(whatsappURL, '_blank');

    // Clear cart after sending
    cart = {};
    saveCart();
    updateCartUI();
    closeCart();
    showToast('Order sent to WhatsApp! 🎉');
}

// ===== TOAST NOTIFICATION =====

let toastTimeout;

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toastText');

    clearTimeout(toastTimeout);

    toastText.textContent = message;
    toast.classList.add('show');

    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// ===== BUTTON ANIMATION =====

function animateAddButton(itemId) {
    // Animate both quick-add and add-to-cart buttons
    const buttons = document.querySelectorAll(`[data-id="${itemId}"]`);
    buttons.forEach(btn => {
        if (btn.classList.contains('add-to-cart-btn')) {
            btn.classList.add('added');
            const originalHTML = btn.innerHTML;
            btn.innerHTML = '<span class="icon">✓</span> Added';
            setTimeout(() => {
                btn.classList.remove('added');
                btn.innerHTML = originalHTML;
            }, 1000);
        }
    });
}

// ===== HEADER SCROLL EFFECT =====

function handleHeaderScroll() {
    const header = document.getElementById('header');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

// ===== SCROLL REVEAL ANIMATION =====

function handleScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    const windowHeight = window.innerHeight;

    reveals.forEach(el => {
        const elementTop = el.getBoundingClientRect().top;
        const revealPoint = 120;

        if (elementTop < windowHeight - revealPoint) {
            el.classList.add('visible');
        }
    });
}

// ===== PAGE LOADER =====

function hideLoader() {
    const loader = document.getElementById('pageLoader');
    setTimeout(() => {
        loader.classList.add('hidden');
    }, 800);
}

// ===== EVENT LISTENERS =====

document.addEventListener('DOMContentLoaded', () => {
    // Load saved cart
    loadCart();

    // Hide page loader
    hideLoader();

    // Header scroll
    window.addEventListener('scroll', handleHeaderScroll, { passive: true });

    // Scroll reveal
    window.addEventListener('scroll', handleScrollReveal, { passive: true });
    handleScrollReveal(); // Initial check

    // Cart button (header)
    document.getElementById('cartBtn').addEventListener('click', openCart);

    // Floating cart button (mobile)
    document.getElementById('floatingCart').addEventListener('click', openCart);

    // Cart close
    document.getElementById('cartClose').addEventListener('click', closeCart);

    // Cart overlay click to close
    document.getElementById('cartOverlay').addEventListener('click', closeCart);

    // WhatsApp button
    document.getElementById('whatsappBtn').addEventListener('click', sendToWhatsApp);

    // Add to cart buttons (event delegation)
    document.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.add-to-cart-btn');
        const quickAdd = e.target.closest('.quick-add');

        if (addBtn) {
            const itemId = addBtn.dataset.id;
            if (itemId) addToCart(itemId);
        }

        if (quickAdd) {
            const itemId = quickAdd.dataset.id;
            if (itemId) addToCart(itemId);
        }
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                const headerHeight = 80;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Keyboard escape to close cart
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeCart();
        }
    });
});

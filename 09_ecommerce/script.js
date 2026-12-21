/**
 * ============================================================================
 * SHOPSPHERE - E-COMMERCE CORE APPLICATION
 * ============================================================================
 * Concepts Covered:
 * 1. State Management: Managing products, cart items, active filters, and totals.
 * 2. Asynchronous API Fetching: Fetching live data from FakeStoreAPI with error handling.
 * 3. Offline Data Resiliency: Automatic fallback dataset if network is down.
 * 4. Client-side Persistence: Syncing cart state with localStorage.
 * 5. Dynamic DOM Manipulation: Rendering product cards, star ratings, and cart items.
 * 6. Interactive UX: Sliding cart drawer, modal checkout, and toast notifications.
 * ============================================================================
 */

// ======================== STATE VARIABLES ========================
let allProducts = [];
let filteredProducts = [];
let activeCategory = 'all';
let searchQuery = '';
let currentSort = 'featured';

// Initialize cart from localStorage, or start with an empty array
let cart = JSON.parse(localStorage.getItem('shopsphere_cart')) || [];

// ======================== DOM SELECTORS ========================
const productsGrid = document.getElementById('products-grid');
const resultsCount = document.getElementById('results-count');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search-btn');
const categoryFilters = document.getElementById('category-filters');
const sortSelect = document.getElementById('sort-select');

// Cart Drawer Selectors
const cartToggleBtn = document.getElementById('cart-toggle-btn');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartItemsContainer = document.getElementById('cart-items');
const cartBadge = document.getElementById('cart-badge');
const drawerCount = document.getElementById('drawer-count');
const summarySubtotal = document.getElementById('summary-subtotal');
const summaryTax = document.getElementById('summary-tax');
const summaryShipping = document.getElementById('summary-shipping');
const summaryTotal = document.getElementById('summary-total');
const clearCartBtn = document.getElementById('clear-cart-btn');
const checkoutBtn = document.getElementById('checkout-btn');

// Checkout Modal Selectors
const checkoutModal = document.getElementById('checkout-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const checkoutForm = document.getElementById('checkout-form');
const previewItemsCount = document.getElementById('preview-items-count');
const previewTotalAmount = document.getElementById('preview-total-amount');
const modalContent = document.getElementById('modal-content');

// Toast Notification Selector
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');
let toastTimer = null;

// ======================== OFFLINE FALLBACK DATA ========================
// Used automatically if FakeStoreAPI is offline or slow
const fallbackProducts = [
  {
    id: 1,
    title: "Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops",
    price: 109.95,
    category: "men's clothing",
    image: "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg",
    rating: { rate: 3.9, count: 120 }
  },
  {
    id: 2,
    title: "Mens Casual Premium Slim Fit T-Shirts",
    price: 22.30,
    category: "men's clothing",
    image: "https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_.jpg",
    rating: { rate: 4.1, count: 259 }
  },
  {
    id: 3,
    title: "John Hardy Women's Legends Naga Gold & Silver Dragon Bracelet",
    price: 695.00,
    category: "jewelery",
    image: "https://fakestoreapi.com/img/71pWzhdJNwL._AC_UL640_QL65_ML3_.jpg",
    rating: { rate: 4.6, count: 400 }
  },
  {
    id: 4,
    title: "Solid Gold Petite Micropave Ring",
    price: 168.00,
    category: "jewelery",
    image: "https://fakestoreapi.com/img/61sbMiUnoGL._AC_UL640_QL65_ML3_.jpg",
    rating: { rate: 3.9, count: 70 }
  },
  {
    id: 5,
    title: "WD 2TB Elements Portable External Hard Drive - USB 3.0",
    price: 64.00,
    category: "electronics",
    image: "https://fakestoreapi.com/img/61IBBVJvSDL._AC_SY879_.jpg",
    rating: { rate: 3.3, count: 203 }
  },
  {
    id: 6,
    title: "SanDisk SSD PLUS 1TB Internal SSD - SATA III 6 Gb/s",
    price: 109.00,
    category: "electronics",
    image: "https://fakestoreapi.com/img/61U7T1koQqL._AC_SX679_.jpg",
    rating: { rate: 2.9, count: 470 }
  },
  {
    id: 7,
    title: "BIYLACLESEN Women's 3-in-1 Snowboard Winter Coat",
    price: 56.99,
    category: "women's clothing",
    image: "https://fakestoreapi.com/img/51Y5NI-I5jL._AC_UX679_.jpg",
    rating: { rate: 2.6, count: 235 }
  },
  {
    id: 8,
    title: "Lock and Love Women's Removable Hooded Faux Leather Moto Jacket",
    price: 29.95,
    category: "women's clothing",
    image: "https://fakestoreapi.com/img/81XH0e8fefL._AC_UY879_.jpg",
    rating: { rate: 3.6, count: 340 }
  }
];

// ======================== INITIALIZATION ========================
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  loadProducts();
  updateCartUI();
});

// ======================== API FETCHING ========================
/**
 * Fetches products from FakeStoreAPI with timeout and fallback support
 */
async function loadProducts() {
  const apiUrl = 'https://fakestoreapi.com/products';

  try {
    // 5-second fetch timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(apiUrl, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();
    allProducts = data;
    console.log(`Loaded ${allProducts.length} products from FakeStoreAPI`);
  } catch (error) {
    console.warn("API unavailable or network slow. Using fallback product dataset:", error.message);
    allProducts = fallbackProducts;
    showToast("Offline mode: Loaded catalog from local data");
  }

  // Render initial list
  applyFiltersAndSort();
}

// ======================== RENDERING ========================
/**
 * Renders the product cards into the DOM grid
 * @param {Array} products - List of product objects to render
 */
function renderProducts(products) {
  if (products.length === 0) {
    productsGrid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try searching for something else or clearing your filters.</p>
      </div>
    `;
    resultsCount.textContent = 'Showing 0 products';
    return;
  }

  resultsCount.textContent = `Showing ${products.length} product${products.length > 1 ? 's' : ''}`;

  productsGrid.innerHTML = products.map(product => {
    const starsHtml = generateStars(product.rating ? product.rating.rate : 4.0);
    const reviewCount = product.rating ? product.rating.count : 0;

    return `
      <article class="product-card" data-id="${product.id}">
        <div class="card-img-wrap">
          <span class="card-badge-category">${escapeHTML(product.category)}</span>
          <img src="${product.image}" alt="${escapeHTML(product.title)}" loading="lazy" onerror="this.src='https://via.placeholder.com/200x200?text=No+Image'">
        </div>
        <div class="card-body">
          <h2 class="card-title" title="${escapeHTML(product.title)}">${escapeHTML(product.title)}</h2>
          <div class="card-rating">
            <span class="stars">${starsHtml}</span>
            <span class="rating-count">(${reviewCount})</span>
          </div>
          <div class="card-footer">
            <span class="card-price">$${Number(product.price).toFixed(2)}</span>
            <div class="card-action">${getCardActionHTML(product.id)}</div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

/**
 * Returns "Add to Cart" button or inline "- qty +" stepper for a product card
 */
function getCardActionHTML(productId) {
  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    return `
      <div class="card-qty-control" aria-label="Quantity selector">
        <button class="card-qty-btn" onclick="updateQuantity(${productId}, -1)" aria-label="Decrease quantity">&minus;</button>
        <span class="card-qty-value">${existingItem.quantity}</span>
        <button class="card-qty-btn" onclick="updateQuantity(${productId}, 1)" aria-label="Increase quantity">+</button>
      </div>
    `;
  }

  return `
    <button class="add-cart-btn" onclick="addToCart(${productId})">
      Add to Cart
    </button>
  `;
}

/**
 * Syncs visible product card action buttons with the current cart without re-rendering images
 */
function syncProductCardButtons() {
  document.querySelectorAll('.product-card[data-id]').forEach(card => {
    const productId = Number(card.getAttribute('data-id'));
    const actionWrap = card.querySelector('.card-action');
    if (actionWrap) {
      actionWrap.innerHTML = getCardActionHTML(productId);
    }
  });
}

/**
 * Generates star rating visual strings (e.g. ★★★★☆)
 */
function generateStars(rating) {
  const rounded = Math.round(rating);
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    stars += i <= rounded ? '★' : '☆';
  }
  return stars;
}

// ======================== FILTERING & SORTING ========================
/**
 * Coordinates Category filtering, Live Search, and Sorting
 */
function applyFiltersAndSort() {
  // 1. Filter by category
  let result = allProducts.filter(item => {
    if (activeCategory === 'all') return true;
    return item.category.toLowerCase() === activeCategory.toLowerCase();
  });

  // 2. Filter by search query
  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase().trim();
    result = result.filter(item => 
      item.title.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q)) ||
      item.category.toLowerCase().includes(q)
    );
  }

  // 3. Apply sorting
  switch (currentSort) {
    case 'price-low':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      result.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
      break;
    case 'name-az':
      result.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'featured':
    default:
      // Keep original order
      break;
  }

  filteredProducts = result;
  renderProducts(filteredProducts);
}

// ======================== CART ENGINE ========================
/**
 * Adds a product to the cart or increments its quantity
 */
function addToCart(productId) {
  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
    showToast(`Updated "${existingItem.title.substring(0, 20)}..." quantity (${existingItem.quantity})`);
  } else {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1
    });

    showToast(`Added "${product.title.substring(0, 20)}..." to cart!`);
  }

  saveCart();
  updateCartUI();
}

/**
 * Updates an item's quantity (+1 or -1)
 */
function updateQuantity(productId, delta) {
  const itemIndex = cart.findIndex(item => item.id === productId);
  if (itemIndex === -1) return;

  cart[itemIndex].quantity += delta;

  // If quantity drops to zero or below, remove item
  if (cart[itemIndex].quantity <= 0) {
    cart.splice(itemIndex, 1);
    showToast("Item removed from cart");
  }

  saveCart();
  updateCartUI();
}

/**
 * Removes an item from the cart entirely
 */
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
  showToast("Item removed from cart");
}

/**
 * Empties the entire cart
 */
function clearCart() {
  if (cart.length === 0) return;
  if (confirm("Are you sure you want to empty your shopping cart?")) {
    cart = [];
    saveCart();
    updateCartUI();
    showToast("Shopping cart cleared");
  }
}

/**
 * Persists the current cart state to browser localStorage
 */
function saveCart() {
  localStorage.setItem('shopsphere_cart', JSON.stringify(cart));
}

/**
 * Updates all Cart UI elements (badge, items list, prices, totals)
 */
function updateCartUI() {
  // 1. Calculate item counts and totals
  const totalItemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const tax = subtotal * 0.05; // 5% tax
  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 5.00; // Free shipping over $50
  const grandTotal = subtotal + tax + shipping;

  // 2. Update Badge & Counts
  cartBadge.textContent = totalItemCount;
  drawerCount.textContent = `${totalItemCount} item${totalItemCount !== 1 ? 's' : ''}`;

  // 3. Update Price Summaries
  summarySubtotal.textContent = `$${subtotal.toFixed(2)}`;
  summaryTax.textContent = `$${tax.toFixed(2)}`;
  summaryShipping.textContent = shipping === 0 ? (subtotal === 0 ? '$0.00' : 'Free') : `$${shipping.toFixed(2)}`;
  summaryTotal.textContent = `$${grandTotal.toFixed(2)}`;

  // Update modal preview totals
  if (previewItemsCount) previewItemsCount.textContent = totalItemCount;
  if (previewTotalAmount) previewTotalAmount.textContent = `$${grandTotal.toFixed(2)}`;

  // Keep product card "Add to Cart" / "- qty +" controls in sync
  syncProductCardButtons();

  // 4. Render Cart Items List
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="empty-cart-view">
        <div class="empty-cart-icon">🛒</div>
        <p>Your shopping cart is empty.</p>
        <button class="primary-btn" onclick="toggleCartDrawer(false)">Start Shopping</button>
      </div>
    `;
    checkoutBtn.disabled = true;
    checkoutBtn.style.opacity = '0.5';
    checkoutBtn.style.cursor = 'not-allowed';
    clearCartBtn.style.display = 'none';
    return;
  }

  checkoutBtn.disabled = false;
  checkoutBtn.style.opacity = '1';
  checkoutBtn.style.cursor = 'pointer';
  clearCartBtn.style.display = 'block';

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <img src="${item.image}" alt="${escapeHTML(item.title)}" class="cart-item-img">
      <div class="cart-item-info">
        <h4 class="cart-item-title" title="${escapeHTML(item.title)}">${escapeHTML(item.title)}</h4>
        <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
        <div class="cart-item-controls">
          <div class="qty-control">
            <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)" aria-label="Decrease quantity">-</button>
            <span class="qty-display">${item.quantity}</span>
            <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)" aria-label="Increase quantity">+</button>
          </div>
          <button class="remove-item-btn" onclick="removeFromCart(${item.id})" title="Remove item">
            🗑️
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// ======================== DRAWER & MODAL UI CONTROLS ========================
function toggleCartDrawer(open) {
  if (open) {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  } else {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function openCheckoutModal() {
  if (cart.length === 0) {
    showToast("Your cart is empty!");
    return;
  }
  toggleCartDrawer(false); // Close drawer
  checkoutModal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCheckoutModal() {
  checkoutModal.classList.remove('active');
  document.body.style.overflow = '';
}

// ======================== TOAST NOTIFICATIONS ========================
function showToast(msg) {
  if (toastTimer) clearTimeout(toastTimer);

  toastMessage.textContent = msg;
  toast.classList.add('show');

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

// Helper to escape HTML characters safely
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

// ======================== EVENT LISTENERS ========================
function setupEventListeners() {
  // 1. Search Bar Input
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    clearSearchBtn.style.display = searchQuery ? 'block' : 'none';
    applyFiltersAndSort();
  });

  // 2. Clear Search Button
  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.style.display = 'none';
    searchInput.focus();
    applyFiltersAndSort();
  });

  // 3. Category Filter Chips
  categoryFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-chip');
    if (!btn) return;

    document.querySelectorAll('.filter-chip').forEach(chip => chip.classList.remove('active'));
    btn.classList.add('active');

    activeCategory = btn.getAttribute('data-category');
    applyFiltersAndSort();
  });

  // 4. Sort Select Dropdown
  sortSelect.addEventListener('change', (e) => {
    currentSort = e.target.value;
    applyFiltersAndSort();
  });

  // 5. Drawer Controls
  cartToggleBtn.addEventListener('click', () => toggleCartDrawer(true));
  closeCartBtn.addEventListener('click', () => toggleCartDrawer(false));
  cartOverlay.addEventListener('click', () => toggleCartDrawer(false));
  clearCartBtn.addEventListener('click', clearCart);

  // 6. Checkout Flow
  checkoutBtn.addEventListener('click', openCheckoutModal);
  closeModalBtn.addEventListener('click', closeCheckoutModal);

  // Close modal when clicking outside modal box
  checkoutModal.addEventListener('click', (e) => {
    if (e.target === checkoutModal) closeCheckoutModal();
  });

  // Handle Checkout Form Submission
  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('cust-name').value;
    const email = document.getElementById('cust-email').value;
    const address = document.getElementById('cust-address').value;
    const orderId = 'SP-' + Math.floor(100000 + Math.random() * 900000);
    const orderTotal = summaryTotal.textContent;

    // Render Order Confirmation screen inside modal
    modalContent.innerHTML = `
      <div class="order-success-box">
        <div class="success-icon">🎉</div>
        <h2>Thank You for Your Order!</h2>
        <p class="modal-desc">Your simulated order has been placed successfully.</p>
        
        <div class="order-preview-box" style="text-align: left;">
          <div class="preview-row">
            <strong>Order ID:</strong>
            <span>#${orderId}</span>
          </div>
          <div class="preview-row">
            <strong>Customer:</strong>
            <span>${escapeHTML(name)}</span>
          </div>
          <div class="preview-row">
            <strong>Email:</strong>
            <span>${escapeHTML(email)}</span>
          </div>
          <div class="preview-row">
            <strong>Delivery Address:</strong>
            <span>${escapeHTML(address)}</span>
          </div>
          <div class="preview-row total-highlight">
            <strong>Amount Paid:</strong>
            <span>${orderTotal}</span>
          </div>
        </div>

        <button class="primary-btn" id="finish-order-btn" style="margin-top: 15px;">
          Continue Shopping
        </button>
      </div>
    `;

    // Clear cart and storage upon successful checkout
    cart = [];
    saveCart();
    updateCartUI();

    document.getElementById('finish-order-btn').addEventListener('click', () => {
      closeCheckoutModal();
      // Reload page to reset modal state for next simulation
      window.location.reload();
    });
  });

  // 7. Keyboard Accessibility (Escape key closes drawer/modal)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleCartDrawer(false);
      closeCheckoutModal();
    }
  });

  // 8. Logo click resets filters and scrolls to top
  document.getElementById('brand-logo').addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.style.display = 'none';
    activeCategory = 'all';
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.classList.toggle('active', chip.getAttribute('data-category') === 'all');
    });
    sortSelect.value = 'featured';
    currentSort = 'featured';
    applyFiltersAndSort();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Make functions available globally for inline onclick handlers
window.addToCart = addToCart;
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.toggleCartDrawer = toggleCartDrawer;

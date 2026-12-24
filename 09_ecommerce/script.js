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

// Track active carousel image index for each product card
const cardImageIndexes = {};

// Track currently open product gallery modal state
let activeModalProductId = null;
let activeModalImageIndex = 0;

// Toast Notification Selector
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');
let toastTimer = null;

// Product Gallery Modal Selectors
const productModal = document.getElementById('product-modal');
const closeProductModalBtn = document.getElementById('close-product-modal-btn');
const galleryMainImg = document.getElementById('gallery-main-img');
const galleryPrevBtn = document.getElementById('gallery-prev-btn');
const galleryNextBtn = document.getElementById('gallery-next-btn');
const galleryCounter = document.getElementById('gallery-counter');
const galleryThumbs = document.getElementById('gallery-thumbs');
const detailCategory = document.getElementById('detail-category');
const detailTitle = document.getElementById('detail-title');
const detailStars = document.getElementById('detail-stars');
const detailReviewCount = document.getElementById('detail-review-count');
const detailPrice = document.getElementById('detail-price');
const detailDescription = document.getElementById('detail-description');
const productModalStock = document.getElementById('product-modal-stock');
const productModalAction = document.getElementById('product-modal-action');

// ======================== OFFLINE FALLBACK DATA ========================
// Used automatically if the live API is offline or slow
// Includes real stock counts (0, 1, 2, 6, 7, ...) and multiple angle photos
const fallbackProducts = [
  {
    id: 83,
    title: "Blue & Black Check Shirt",
    price: 29.99,
    category: "men's clothing",
    stock: 38,
    description: "The Blue & Black Check Shirt is a stylish and comfortable men's shirt featuring a classic check pattern.",
    image: "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/2.webp",
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/3.webp",
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/4.webp"
    ],
    rating: { rate: 3.6, count: 3 }
  },
  {
    id: 86,
    title: "Man Short Sleeve Shirt",
    price: 19.99,
    category: "men's clothing",
    stock: 2,
    description: "The Man Short Sleeve Shirt is a breezy and stylish option for warm days with a comfortable fit.",
    image: "https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/1.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/1.webp",
      "https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/2.webp",
      "https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/3.webp",
      "https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/4.webp"
    ],
    rating: { rate: 2.9, count: 3 }
  },
  {
    id: 177,
    title: "Black Women's Gown",
    price: 129.99,
    category: "women's clothing",
    stock: 25,
    description: "The Black Women's Gown is an elegant and timeless evening gown for formal events and special occasions.",
    image: "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/2.webp",
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/3.webp",
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/4.webp"
    ],
    rating: { rate: 3.6, count: 3 }
  },
  {
    id: 180,
    title: "Dress Pea",
    price: 49.99,
    category: "women's clothing",
    stock: 6,
    description: "The Dress Pea is a stylish and comfortable dress with a pea pattern, perfect for casual outings.",
    image: "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp",
      "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/2.webp",
      "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/3.webp",
      "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/4.webp"
    ],
    rating: { rate: 4.9, count: 3 }
  },
  {
    id: 184,
    title: "Tropical Earring",
    price: 19.99,
    category: "jewelery",
    stock: 1,
    description: "The Tropical Earring is a fun and playful accessory inspired by vibrant tropical elements.",
    image: "https://cdn.dummyjson.com/product-images/womens-jewellery/tropical-earring/1.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/womens-jewellery/tropical-earring/1.webp",
      "https://cdn.dummyjson.com/product-images/womens-jewellery/tropical-earring/2.webp",
      "https://cdn.dummyjson.com/product-images/womens-jewellery/tropical-earring/3.webp"
    ],
    rating: { rate: 4.4, count: 3 }
  },
  {
    id: 132,
    title: "Samsung Galaxy S8",
    price: 499.99,
    category: "electronics",
    stock: 0,
    description: "The Samsung Galaxy S8 is a premium smartphone with an Infinity Display and advanced camera capabilities.",
    image: "https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s8/1.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s8/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s8/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s8/3.webp"
    ],
    rating: { rate: 4.4, count: 3 }
  },
  {
    id: 136,
    title: "Vivo X21",
    price: 499.99,
    category: "electronics",
    stock: 7,
    description: "The Vivo X21 features an in-display fingerprint sensor, high-resolution display, and advanced cameras.",
    image: "https://cdn.dummyjson.com/product-images/smartphones/vivo-x21/1.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/vivo-x21/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/vivo-x21/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/vivo-x21/3.webp"
    ],
    rating: { rate: 4.3, count: 3 }
  },
  {
    id: 78,
    title: "Apple MacBook Pro 14 Inch Space Grey",
    price: 1999.99,
    category: "electronics",
    stock: 24,
    description: "The MacBook Pro 14 Inch in Space Grey features Apple's M1 Pro chip and a stunning Retina display.",
    image: "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp",
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/2.webp",
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/3.webp"
    ],
    rating: { rate: 3.7, count: 3 }
  }
];

// ======================== INITIALIZATION ========================
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  loadProducts();
  updateCartUI();
});

// ======================== API FETCHING ========================
// Map DummyJSON API categories to our existing HTML filter chip values
const CATEGORY_MAP = {
  'mens-shirts': "men's clothing",
  'womens-dresses': "women's clothing",
  'womens-jewellery': 'jewelery',
  'smartphones': 'electronics',
  'laptops': 'electronics'
};

/**
 * Fetches products from DummyJSON API (provides real stock counts + multiple images per product)
 */
async function loadProducts() {
  const categories = Object.keys(CATEGORY_MAP);

  try {
    // 6-second fetch timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const responses = await Promise.all(
      categories.map(cat =>
        fetch(`https://dummyjson.com/products/category/${cat}`, { signal: controller.signal })
      )
    );
    clearTimeout(timeoutId);

    const failed = responses.find(r => !r.ok);
    if (failed) {
      throw new Error(`HTTP Error: ${failed.status}`);
    }

    const payloads = await Promise.all(responses.map(r => r.json()));

    // Flatten and normalize all products into one consistent structure
    allProducts = payloads.flatMap(data =>
      (data.products || []).map(p => {
        const imageList = Array.isArray(p.images) && p.images.length > 0
          ? p.images
          : [p.thumbnail];

        return {
          id: p.id,
          title: p.title,
          price: p.price,
          category: CATEGORY_MAP[p.category] || p.category,
          description: p.description || '',
          stock: typeof p.stock === 'number' ? p.stock : 0,
          image: imageList[0],
          images: imageList,
          rating: {
            rate: typeof p.rating === 'number' ? p.rating : 4.0,
            count: Array.isArray(p.reviews) ? p.reviews.length : 0
          }
        };
      })
    );

    console.log(`Loaded ${allProducts.length} products with stock & multi-angle images from DummyJSON`);
  } catch (error) {
    console.warn("API unavailable or network slow. Using fallback product dataset:", error.message);
    allProducts = fallbackProducts;
    showToast("Offline mode: Loaded catalog from local data");
  }

  // Keep saved localStorage cart valid against real product stock
  reconcileCartWithStock();

  // Render initial list and sync cart UI
  applyFiltersAndSort();
  updateCartUI();
}

/**
 * Ensures saved cart items never exceed available stock (and drops removed/out-of-stock items)
 */
function reconcileCartWithStock() {
  let changed = false;
  const validCart = [];

  for (const item of cart) {
    const product = allProducts.find(p => p.id === item.id);
    if (!product || product.stock <= 0) {
      changed = true;
      continue;
    }

    const clampedQty = Math.min(item.quantity, product.stock);
    if (clampedQty !== item.quantity || item.stock !== product.stock) {
      changed = true;
    }

    validCart.push({
      ...item,
      stock: product.stock,
      image: product.image,
      quantity: clampedQty
    });
  }

  if (changed) {
    cart = validCart;
    saveCart();
  }
}

/**
 * Returns the live stock count for a product ID
 */
function getProductStock(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (product && typeof product.stock === 'number') {
    return product.stock;
  }
  const cartItem = cart.find(item => item.id === productId);
  if (cartItem && typeof cartItem.stock === 'number') {
    return cartItem.stock;
  }
  return 0;
}

/**
 * Returns the normalized array of image URLs for a product
 */
function getProductImages(product) {
  if (Array.isArray(product.images) && product.images.length > 0) {
    return product.images;
  }
  return [product.image];
}

/**
 * Returns readable stock text and CSS class for cards and the gallery modal
 */
function getStockStatus(product, inCartQty) {
  const stock = typeof product.stock === 'number' ? product.stock : 0;

  if (stock <= 0) {
    return { text: 'Out of Stock', className: 'out', badge: 'Out of Stock', badgeClass: 'out-of-stock' };
  }
  if (inCartQty >= stock) {
    return {
      text: `Max limit reached (${inCartQty}/${stock})`,
      className: 'maxed',
      badge: stock <= 5 ? `Only ${stock} left` : '',
      badgeClass: stock <= 5 ? 'low-stock' : ''
    };
  }
  if (stock <= 5) {
    return {
      text: `Only ${stock} left in stock`,
      className: 'low',
      badge: `Only ${stock} left`,
      badgeClass: 'low-stock'
    };
  }
  return { text: `${stock} in stock`, className: '', badge: '', badgeClass: '' };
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
    const images = getProductImages(product);
    const activeIndex = Math.min(cardImageIndexes[product.id] || 0, images.length - 1);
    const existingItem = cart.find(item => item.id === product.id);
    const inCartQty = existingItem ? existingItem.quantity : 0;
    const status = getStockStatus(product, inCartQty);
    const hasMultiple = images.length > 1;

    return `
      <article class="product-card ${product.stock <= 0 ? 'is-out-of-stock' : ''}" data-id="${product.id}">
        <div class="card-img-wrap">
          <span class="card-badge-category">${escapeHTML(product.category)}</span>
          ${status.badge ? `<span class="card-stock-badge ${status.badgeClass}">${status.badge}</span>` : ''}
          ${hasMultiple ? `<button type="button" class="card-nav-btn prev" onclick="changeCardImage(${product.id}, -1)" aria-label="Previous view">&#8249;</button>` : ''}
          <img
            src="${images[activeIndex]}"
            alt="${escapeHTML(product.title)}"
            loading="lazy"
            onclick="openProductModal(${product.id})"
            title="Click to view all angles"
            onerror="this.src='https://via.placeholder.com/200x200?text=No+Image'"
          >
          ${hasMultiple ? `<button type="button" class="card-nav-btn next" onclick="changeCardImage(${product.id}, 1)" aria-label="Next view">&#8250;</button>` : ''}
          ${hasMultiple ? `
            <div class="card-img-dots">
              ${images.map((_, idx) => `
                <button type="button" class="card-dot ${idx === activeIndex ? 'active' : ''}" onclick="changeCardImage(${product.id}, ${idx}, true)" aria-label="View image ${idx + 1}"></button>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <div class="card-body">
          <h2 class="card-title" title="${escapeHTML(product.title)}" onclick="openProductModal(${product.id})" style="cursor: pointer;">${escapeHTML(product.title)}</h2>
          <div class="card-rating">
            <span class="stars">${starsHtml}</span>
            <span class="rating-count">(${reviewCount})</span>
          </div>
          <div class="card-stock-text ${status.className}">${status.text}</div>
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
 * Switches the displayed photo on a product card (arrows or dots)
 */
function changeCardImage(productId, deltaOrIndex, isAbsolute = false) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  const images = getProductImages(product);
  if (images.length <= 1) return;

  const current = cardImageIndexes[productId] || 0;
  const nextIndex = isAbsolute
    ? deltaOrIndex
    : (current + deltaOrIndex + images.length) % images.length;

  cardImageIndexes[productId] = nextIndex;

  const card = document.querySelector(`.product-card[data-id="${productId}"]`);
  if (!card) return;

  const img = card.querySelector('.card-img-wrap img');
  if (img) img.src = images[nextIndex];

  card.querySelectorAll('.card-dot').forEach((dot, idx) => {
    dot.classList.toggle('active', idx === nextIndex);
  });
}

/**
 * Returns "Out of Stock", "Add to Cart", or inline "- qty +" stepper with stock limit
 */
function getCardActionHTML(productId) {
  const stock = getProductStock(productId);
  const existingItem = cart.find(item => item.id === productId);

  if (stock <= 0) {
    return `
      <button class="add-cart-btn out-of-stock-btn" disabled>
        Out of Stock
      </button>
    `;
  }

  if (existingItem) {
    const atMax = existingItem.quantity >= stock;
    return `
      <div class="card-qty-control" aria-label="Quantity selector">
        <button class="card-qty-btn" onclick="updateQuantity(${productId}, -1)" aria-label="Decrease quantity">&minus;</button>
        <span class="card-qty-value">${existingItem.quantity}</span>
        <button class="card-qty-btn" onclick="updateQuantity(${productId}, 1)" aria-label="Increase quantity" ${atMax ? 'disabled title="Maximum stock reached"' : ''}>+</button>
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
 * Syncs visible product cards (and open gallery modal) with current cart & stock limits
 */
function syncProductCardButtons() {
  document.querySelectorAll('.product-card[data-id]').forEach(card => {
    const productId = Number(card.getAttribute('data-id'));
    const product = allProducts.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    const inCartQty = existingItem ? existingItem.quantity : 0;

    const actionWrap = card.querySelector('.card-action');
    if (actionWrap) {
      actionWrap.innerHTML = getCardActionHTML(productId);
    }

    if (product) {
      const stockText = card.querySelector('.card-stock-text');
      if (stockText) {
        const status = getStockStatus(product, inCartQty);
        stockText.textContent = status.text;
        stockText.className = `card-stock-text ${status.className}`;
      }
    }
  });

  // Also keep the open Product Gallery Modal synced
  if (activeModalProductId !== null) {
    const modalProduct = allProducts.find(p => p.id === activeModalProductId);
    if (modalProduct) {
      const existingItem = cart.find(item => item.id === activeModalProductId);
      const status = getStockStatus(modalProduct, existingItem ? existingItem.quantity : 0);
      productModalStock.textContent = status.text;
      productModalStock.className = `detail-stock ${status.className}`;
      productModalAction.innerHTML = getCardActionHTML(activeModalProductId);
    }
  }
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
 * Adds a product to the cart or increments its quantity (enforces stock limit)
 */
function addToCart(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  const maxStock = typeof product.stock === 'number' ? product.stock : 0;

  if (maxStock <= 0) {
    showToast("Sorry, this product is out of stock!");
    return;
  }

  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    if (existingItem.quantity >= maxStock) {
      showToast(`Only ${maxStock} left in stock!`);
      return;
    }
    existingItem.quantity += 1;
    existingItem.stock = maxStock;
    showToast(`Updated "${existingItem.title.substring(0, 20)}..." quantity (${existingItem.quantity}/${maxStock})`);
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      stock: maxStock,
      quantity: 1
    });

    showToast(`Added "${product.title.substring(0, 20)}..." to cart!`);
  }

  saveCart();
  updateCartUI();
}

/**
 * Updates an item's quantity (+1 or -1) while enforcing available stock
 */
function updateQuantity(productId, delta) {
  const itemIndex = cart.findIndex(item => item.id === productId);
  if (itemIndex === -1) return;

  const maxStock = getProductStock(productId);
  const nextQty = cart[itemIndex].quantity + delta;

  // Stop user from adding beyond available stock
  if (delta > 0 && nextQty > maxStock) {
    showToast(`Only ${maxStock} left in stock!`);
    return;
  }

  cart[itemIndex].quantity = nextQty;
  cart[itemIndex].stock = maxStock;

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

  cartItemsContainer.innerHTML = cart.map(item => {
    const maxStock = getProductStock(item.id);
    const atMax = item.quantity >= maxStock;
    return `
    <div class="cart-item" data-id="${item.id}">
      <img src="${item.image}" alt="${escapeHTML(item.title)}" class="cart-item-img">
      <div class="cart-item-info">
        <h4 class="cart-item-title" title="${escapeHTML(item.title)}">${escapeHTML(item.title)}</h4>
        <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
        <div class="cart-item-controls">
          <div class="qty-control">
            <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)" aria-label="Decrease quantity">-</button>
            <span class="qty-display">${item.quantity}</span>
            <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)" aria-label="Increase quantity" ${atMax ? 'disabled title="Maximum stock reached"' : ''}>+</button>
          </div>
          <button class="remove-item-btn" onclick="removeFromCart(${item.id})" title="Remove item">
            🗑️
          </button>
        </div>
      </div>
    </div>
  `;
  }).join('');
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

// ======================== PRODUCT GALLERY MODAL ========================
/**
 * Opens the full multi-angle gallery modal for a product
 */
function openProductModal(productId, startIndex) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  const images = getProductImages(product);
  activeModalProductId = productId;
  activeModalImageIndex = typeof startIndex === 'number'
    ? startIndex
    : (cardImageIndexes[productId] || 0);

  if (activeModalImageIndex >= images.length) activeModalImageIndex = 0;

  detailCategory.textContent = product.category;
  detailTitle.textContent = product.title;
  detailStars.textContent = generateStars(product.rating ? product.rating.rate : 4.0);
  detailReviewCount.textContent = `(${product.rating ? product.rating.count : 0} reviews)`;
  detailPrice.textContent = `$${Number(product.price).toFixed(2)}`;
  detailDescription.textContent = product.description || 'Explore every angle of this product using the gallery thumbnails.';

  const existingItem = cart.find(item => item.id === productId);
  const status = getStockStatus(product, existingItem ? existingItem.quantity : 0);
  productModalStock.textContent = status.text;
  productModalStock.className = `detail-stock ${status.className}`;
  productModalAction.innerHTML = getCardActionHTML(productId);

  // Build clickable thumbnail strip
  galleryThumbs.innerHTML = images.map((url, idx) => `
    <button type="button" class="gallery-thumb ${idx === activeModalImageIndex ? 'active' : ''}" onclick="setGalleryImage(${idx})" aria-label="View angle ${idx + 1}">
      <img src="${url}" alt="${escapeHTML(product.title)} view ${idx + 1}">
    </button>
  `).join('');

  // Show/hide prev & next arrows depending on image count
  const showArrows = images.length > 1;
  galleryPrevBtn.style.display = showArrows ? 'inline-flex' : 'none';
  galleryNextBtn.style.display = showArrows ? 'inline-flex' : 'none';

  setGalleryImage(activeModalImageIndex);

  productModal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function setGalleryImage(index) {
  if (activeModalProductId === null) return;
  const product = allProducts.find(p => p.id === activeModalProductId);
  if (!product) return;

  const images = getProductImages(product);
  activeModalImageIndex = (index + images.length) % images.length;
  galleryMainImg.src = images[activeModalImageIndex];
  galleryMainImg.alt = `${product.title} view ${activeModalImageIndex + 1}`;
  galleryCounter.textContent = `${activeModalImageIndex + 1} / ${images.length}`;

  galleryThumbs.querySelectorAll('.gallery-thumb').forEach((thumb, idx) => {
    thumb.classList.toggle('active', idx === activeModalImageIndex);
  });
}

function stepGalleryImage(delta) {
  setGalleryImage(activeModalImageIndex + delta);
}

function closeProductModal() {
  productModal.classList.remove('active');
  activeModalProductId = null;
  if (!cartDrawer.classList.contains('open') && !checkoutModal.classList.contains('active')) {
    document.body.style.overflow = '';
  }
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

  // 7. Product Gallery Modal Controls
  closeProductModalBtn.addEventListener('click', closeProductModal);
  galleryPrevBtn.addEventListener('click', () => stepGalleryImage(-1));
  galleryNextBtn.addEventListener('click', () => stepGalleryImage(1));
  productModal.addEventListener('click', (e) => {
    if (e.target === productModal) closeProductModal();
  });

  // 8. Keyboard Accessibility (Escape closes overlays; Arrows browse gallery)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleCartDrawer(false);
      closeCheckoutModal();
      closeProductModal();
    } else if (activeModalProductId !== null && e.key === 'ArrowLeft') {
      stepGalleryImage(-1);
    } else if (activeModalProductId !== null && e.key === 'ArrowRight') {
      stepGalleryImage(1);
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
window.changeCardImage = changeCardImage;
window.openProductModal = openProductModal;
window.setGalleryImage = setGalleryImage;
window.stepGalleryImage = stepGalleryImage;

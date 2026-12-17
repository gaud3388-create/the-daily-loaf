const products = [
  {
    id: "sourdough",
    name: "Slow-rise Country Sourdough",
    category: "Bread",
    description: "Naturally leavened · 24-hour rise",
    price: 420,
    badge: "BAKERY FAVOURITE",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=85",
    alt: "Rustic country sourdough loaf with a golden crust"
  },
  {
    id: "croissant",
    name: "All-Butter Morning Croissant",
    category: "Pastries",
    description: "Laminated by hand · Sold individually",
    price: 180,
    badge: "FRESH AT 7AM",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=85",
    alt: "Golden, flaky butter croissants"
  },
  {
    id: "strawberry-cake",
    name: "Strawberry & Cream Cake",
    category: "Cakes",
    description: "Vanilla sponge · Berries & soft cream",
    price: 680,
    badge: "A LITTLE CELEBRATION",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=85",
    alt: "Layered celebration cake decorated with cream"
  },
  {
    id: "chocolate-cookie",
    name: "Big Soft Chocolate Cookie",
    category: "Cookies",
    description: "Dark chocolate · A pinch of sea salt",
    price: 150,
    badge: "AFTERNOON PICK-ME-UP",
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=85",
    alt: "Freshly baked chocolate chip cookies"
  },
  {
    id: "cinnamon-roll",
    name: "Sunday Cinnamon Swirl",
    category: "Pastries",
    description: "Brown sugar · Cream cheese glaze",
    price: 220,
    badge: "A LITTLE MESSY",
    image: "https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=800&q=85",
    alt: "Warm cinnamon roll with a sweet glaze"
  },
  {
    id: "seeded-loaf",
    name: "Toasty Seeded Sandwich Loaf",
    category: "Bread",
    description: "Soft crumb · Sesame, flax & sunflower",
    price: 360,
    badge: "LUNCHBOX HERO",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=85",
    alt: "Fresh artisan bread with a crisp, flour-dusted crust"
  },
  {
    id: "lemon-cake",
    name: "Little Lemon Drizzle Cake",
    category: "Cakes",
    description: "Bright lemon · Lovely with a cup of tea",
    price: 480,
    badge: "A SUNNY SORT OF CAKE",
    image: "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=800&q=85",
    alt: "Homemade lemon cake ready to share"
  },
  {
    id: "shortbread",
    name: "Brown Butter Shortbread",
    category: "Cookies",
    description: "Crisp edges · Box of six",
    price: 320,
    badge: "BEST SHARED",
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=85",
    alt: "Buttery homemade biscuits"
  }
];

const productGrid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#site-search");
const searchForm = document.querySelector(".search-form");
const emptyState = document.querySelector("#empty-state");
const cartDrawer = document.querySelector("#cart-drawer");
const drawerBackdrop = document.querySelector("#drawer-backdrop");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartSummary = document.querySelector("#cart-summary");
const toast = document.querySelector("#toast");
const cart = new Map();
let activeCategory = "All";
let toastTimeout;

const formatPrice = (amount) => `₹${amount.toLocaleString("en-IN")}`;

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  productGrid.innerHTML = filteredProducts.map((product) => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.alt}" loading="lazy" />
        <span class="product-badge">${product.badge}</span>
        <button class="favorite-button" type="button" aria-label="Save ${product.name} for later" aria-pressed="false">♡</button>
      </div>
      <div class="product-info">
        <p class="product-category">${product.category}</p>
        <h3>${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <div class="price-row"><span class="price">${formatPrice(product.price)}</span><span class="unit-note"> / each</span></div>
        <button class="add-to-cart" type="button" data-product-id="${product.id}"><span aria-hidden="true">＋</span> Add to basket</button>
      </div>
    </article>
  `).join("");

  emptyState.hidden = filteredProducts.length > 0;
  productGrid.hidden = filteredProducts.length === 0;
}

function setCategory(category) {
  activeCategory = category;
  document.querySelectorAll(".filter-chip").forEach((button) => {
    const isActive = button.dataset.category === category;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  renderProducts();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function renderCart() {
  const entries = Array.from(cart.values());
  const itemCount = entries.reduce((total, entry) => total + entry.quantity, 0);
  const subtotal = entries.reduce((total, entry) => total + entry.product.price * entry.quantity, 0);
  document.querySelector(".cart-count").textContent = String(itemCount);
  document.querySelector(".drawer-count").textContent = `(${itemCount})`;
  cartEmpty.hidden = itemCount > 0;
  cartItems.hidden = itemCount === 0;
  cartSummary.hidden = itemCount === 0;
  document.querySelector("#cart-subtotal").textContent = formatPrice(subtotal);
  cartItems.innerHTML = entries.map(({ product, quantity }) => `
    <article class="cart-item">
      <img src="${product.image}" alt="" />
      <div class="cart-item-info">
        <h3>${product.name}</h3>
        <p>${formatPrice(product.price)} each</p>
        <div class="quantity-control" aria-label="Quantity for ${product.name}">
          <button type="button" data-cart-action="decrease" data-product-id="${product.id}" aria-label="Decrease quantity">−</button>
          <span>${quantity}</span>
          <button type="button" data-cart-action="increase" data-product-id="${product.id}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <span class="cart-item-price">${formatPrice(product.price * quantity)}</span>
    </article>
  `).join("");
}

function openCart() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  drawerBackdrop.hidden = false;
  document.body.classList.add("cart-open");
  document.querySelector(".drawer-close").focus();
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  drawerBackdrop.hidden = true;
  document.body.classList.remove("cart-open");
  document.querySelector(".cart-button").focus();
}

document.querySelector(".filter-row").addEventListener("click", (event) => {
  const button = event.target.closest(".filter-chip");
  if (button) setCategory(button.dataset.category);
});

searchInput.addEventListener("input", renderProducts);
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#menu").scrollIntoView({ behavior: "smooth" });
});

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-to-cart");
  if (addButton) {
    const product = products.find((item) => item.id === addButton.dataset.productId);
    const existing = cart.get(product.id);
    cart.set(product.id, { product, quantity: existing ? existing.quantity + 1 : 1 });
    renderCart();
    showToast(`${product.name} added to your basket`);
    return;
  }

  const favoriteButton = event.target.closest(".favorite-button");
  if (favoriteButton) {
    const isFavorite = favoriteButton.getAttribute("aria-pressed") !== "true";
    favoriteButton.setAttribute("aria-pressed", String(isFavorite));
    favoriteButton.classList.toggle("is-favorite", isFavorite);
    favoriteButton.textContent = isFavorite ? "♥" : "♡";
    showToast(isFavorite ? "Saved for your next bakery visit" : "Removed from your saved bakes");
  }
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-action]");
  if (!button) return;
  const entry = cart.get(button.dataset.productId);
  if (!entry) return;
  const nextQuantity = entry.quantity + (button.dataset.cartAction === "increase" ? 1 : -1);
  if (nextQuantity < 1) cart.delete(button.dataset.productId);
  else cart.set(button.dataset.productId, { ...entry, quantity: nextQuantity });
  renderCart();
});

document.querySelector(".cart-button").addEventListener("click", openCart);
document.querySelector(".drawer-close").addEventListener("click", closeCart);
document.querySelector(".continue-shopping").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) closeCart();
});
document.querySelector(".checkout-button").addEventListener("click", () => {
  showToast("Thanks for stopping by! Online ordering is coming soon.");
});
document.querySelector(".reset-button").addEventListener("click", () => {
  searchInput.value = "";
  setCategory("All");
});
document.querySelector(".newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const emailInput = document.querySelector("#email-address");
  if (!emailInput.checkValidity()) {
    emailInput.reportValidity();
    return;
  }
  showToast("You're on the list. We'll save you something lovely!");
  event.currentTarget.reset();
});

renderProducts();
renderCart();

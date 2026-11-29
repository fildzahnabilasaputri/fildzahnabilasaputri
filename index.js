// ============ PRODUCT DATA ============
// Images: local assets in project root
const products = [
  { id: 1, name: "Premium Cat Food", category: "Cat Food", emoji: "🐱", price: 89000, priceLabel: "Rp 89.000", img: "premium cat food.jpg" },
  { id: 2, name: "Adult Dog Food", category: "Dog Food", emoji: "🐶", price: 75000, priceLabel: "Rp 75.000", img: "adult dog food.jpg" },
  { id: 3, name: "Dog Tug Toy", category: "Toys", emoji: "🪀", price: 45000, priceLabel: "Rp 45.000", img: "dog tug toy.jpg" },
  { id: 4, name: "Cat Toy Mouse", category: "Toys", emoji: "🎈", price: 35000, priceLabel: "Rp 35.000", img: "cat toy mouse.jpg" },
  { id: 5, name: "Dog Shampoo & Care", category: "Grooming", emoji: "🧴", price: 65000, priceLabel: "Rp 65.000", img: "dog shampoo %26 care.jpg" },
  { id: 6, name: "Cat Feeding Bowl", category: "Accessories", emoji: "🍽️", price: 55000, priceLabel: "Rp 55.000", img: "cat feeding bowl.jpg" },
  { id: 7, name: "Cat Carrier", category: "Accessories", emoji: "🏠", price: 250000, priceLabel: "Rp 250.000", img: "cat carrier.jpg" },
  { id: 8, name: "Dog Treats 500g", category: "Dog Food", emoji: "🦴", price: 40000, priceLabel: "Rp 40.000", img: "dog treats 500g.jpg" },
];

const productGrid = document.getElementById("productGrid");
const searchStatus = document.getElementById("searchStatus");
const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");

let activeCategory = "All";
let cart = []; // { id, qty }

const formatRupiah = (n) => "Rp " + n.toLocaleString("id-ID");

// ============ CATEGORY FILTERS ============
const categories = ["All", ...new Set(products.map((p) => p.category))];

categories.forEach((cat) => {
  const btn = document.createElement("button");
  btn.className = "filter-chip" + (cat === "All" ? " active" : "");
  btn.textContent = cat;
  btn.addEventListener("click", () => {
    activeCategory = cat;
    document
      .querySelectorAll(".filter-chip")
      .forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    applyFilters();
  });
  categoryFilters.appendChild(btn);
});

// ============ PRODUCT RENDER + FILTER ============
function getFilteredProducts() {
  const q = searchInput.value.toLowerCase().trim();
  return products.filter((p) => {
    const matchCategory = activeCategory === "All" || p.category === activeCategory;
    const matchSearch =
      !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });
}

function renderProducts() {
  const list = getFilteredProducts();
  productGrid.innerHTML = "";

  if (list.length === 0) {
    productGrid.innerHTML =
      '<p class="no-results">No products found. Try a different keyword or category!</p>';
    searchStatus.textContent = "0 products found";
    return;
  }

  list.forEach((p) => {
    const inCart = cart.find((c) => c.id === p.id);
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img class="product-img" src="${p.img}" alt="${p.name}" loading="lazy" />
      <span class="category">${p.category}</span>
      <h3>${p.name}</h3>
      <div class="price">${p.priceLabel}</div>
      <button class="btn btn-primary add-to-cart" data-id="${p.id}">
        ${inCart ? "✓ In Cart" : "+ Add to Cart"}
      </button>
    `;
    productGrid.appendChild(card);
  });

  searchStatus.textContent = `${list.length} product${list.length !== 1 ? "s" : ""} found`;

  productGrid.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(Number(btn.dataset.id)));
  });
}

function applyFilters() {
  renderProducts();
}

renderProducts();

// Search: live filter
searchInput.addEventListener("input", renderProducts);
document.getElementById("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  renderProducts();
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});

// ============ CART ============
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartBody = document.getElementById("cartBody");
const cartFooter = document.getElementById("cartFooter");
const cartCount = document.getElementById("cartCount");

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
}
function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
}

document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

function addToCart(id) {
  const item = cart.find((c) => c.id === id);
  if (item) item.qty++;
  else cart.push({ id, qty: 1 });
  updateCartUI();
  renderProducts(); // refresh "In Cart" button state
}

function changeQty(id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((c) => c.id !== id);
  updateCartUI();
  renderProducts();
}

function updateCartUI() {
  const totalQty = cart.reduce((sum, c) => sum + c.qty, 0);
  const totalPrice = cart.reduce((sum, c) => {
    const p = products.find((prod) => prod.id === c.id);
    return sum + p.price * c.qty;
  }, 0);

  cartCount.textContent = totalQty;
  cartCount.style.display = totalQty > 0 ? "inline-block" : "none";

  if (cart.length === 0) {
    cartBody.innerHTML = '<p class="cart-empty">Your cart is empty. Let\'s go shopping! 🐾</p>';
    cartFooter.style.display = "none";
    return;
  }

  cartBody.innerHTML = "";
  cart.forEach((c) => {
    const p = products.find((prod) => prod.id === c.id);
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <img class="cart-item-img" src="${p.img}" alt="${p.name}" loading="lazy" />
      <div class="cart-item-info">
        <div class="cart-item-name">${p.name}</div>
        <div class="cart-item-price">${formatRupiah(p.price * c.qty)}</div>
      </div>
      <div class="cart-item-qty">
        <button data-id="${p.id}" data-delta="-1">−</button>
        <span>${c.qty}</span>
        <button data-id="${p.id}" data-delta="1">+</button>
      </div>
    `;
    cartBody.appendChild(row);
  });

  cartBody.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () =>
      changeQty(Number(btn.dataset.id), Number(btn.dataset.delta))
    );
  });

  document.getElementById("cartTotal").textContent = formatRupiah(totalPrice);
  cartFooter.style.display = "block";
}

updateCartUI();

document.getElementById("checkoutBtn").addEventListener("click", () => {
  alert("Checkout successful! Thank you for shopping at Pawza 🐾");
  cart = [];
  updateCartUI();
  renderProducts();
  closeCart();
});

// ============ MOBILE NAV ============
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");
hamburger.addEventListener("click", () => navLinks.classList.toggle("open"));

// ============ LOGIN MODAL ============
const loginModal = document.getElementById("loginModal");
document.getElementById("loginBtn").addEventListener("click", () =>
  loginModal.classList.add("open")
);
document.getElementById("modalClose").addEventListener("click", () =>
  loginModal.classList.remove("open")
);
loginModal.addEventListener("click", (e) => {
  if (e.target === loginModal) loginModal.classList.remove("open");
});

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  alert("Login successful! Welcome to Pawza 🐾");
  loginModal.classList.remove("open");
  e.target.reset();
});

// ============ SUBSCRIBER OPT-IN ============
document.getElementById("subscribeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = document.getElementById("subscribeMsg");
  const email = document.getElementById("emailInput").value;
  msg.textContent = `Thank you! ${email} has been subscribed. Check your email for the 10% discount code. 🎉`;
  e.target.reset();
});

// ============ LIVE CHAT ============
const chatWindow = document.getElementById("chatWindow");
const chatBody = document.getElementById("chatBody");

document.getElementById("chatToggle").addEventListener("click", () =>
  chatWindow.classList.toggle("open")
);
document.getElementById("chatClose").addEventListener("click", () =>
  chatWindow.classList.remove("open")
);

const botReplies = [
  "Thanks for your message! Our team will get back to you soon. 🐾",
  "All our products are safe for cats and dogs of all ages!",
  "For delivery, Jabodetabek area estimates are 1-2 business days.",
  "Anything else we can help you with? 😊",
];
let replyIndex = 0;

document.getElementById("chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("chatText");
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, "user");
  input.value = "";

  setTimeout(() => {
    addMessage(botReplies[replyIndex % botReplies.length], "bot");
    replyIndex++;
    chatBody.scrollTop = chatBody.scrollHeight;
  }, 800);
});

function addMessage(text, sender) {
  const msg = document.createElement("div");
  msg.className = `chat-msg ${sender}`;
  msg.textContent = text;
  chatBody.appendChild(msg);
  chatBody.scrollTop = chatBody.scrollHeight;
}

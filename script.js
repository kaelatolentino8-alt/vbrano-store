

let products = [];
let cart = [];
let currentCategory = "All";
let currentLanguage = "cs";

const translations = {
  cs: {
    search: "Hledat produkty...",
    add: "Přidat do košíku",
    cart: "Nákupní košík",
    empty: "Váš košík je zatím prázdný.",
    subtotal: "Mezisoučet",
    checkout: "Pokračovat k objednávce",
    noProducts: "Nebyly nalezeny žádné produkty.",
    demo: "Toto je pouze ukázkový obchod. Objednávky zatím nejsou aktivní.",
    loading: "Načítání produktů..."
  },
  en: {
    search: "Search products...",
    add: "Add to cart",
    cart: "Shopping cart",
    empty: "Your cart is currently empty.",
    subtotal: "Subtotal",
    checkout: "Proceed to checkout",
    noProducts: "No products found.",
    demo: "This is a demo store. Orders are not available yet.",
    loading: "Loading products..."
  }
};

const money = amount =>
  Number(amount).toLocaleString("cs-CZ") + " Kč";

function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const search = document.getElementById("searchInput")?.value
    .toLowerCase().trim() || "";

  let filtered = products.filter(product => {
    const matchesCategory =
      currentCategory === "All" ||
      product.category === currentCategory;

    const name = currentLanguage === "cs"
      ? product.name
      : (product.english || product.name);

    const english = product.english || product.name;

    const matchesSearch =
      name.toLowerCase().includes(search) ||
      english.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  const sort = document.getElementById("sortProducts")?.value;

  if (sort === "low") filtered.sort((a, b) => a.price - b.price);
  if (sort === "high") filtered.sort((a, b) => b.price - a.price);
  if (sort === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name, "cs"));
  }

  document.getElementById("productCount").textContent =
    filtered.length;

  document.getElementById("noProducts").style.display =
    filtered.length ? "none" : "block";

  grid.innerHTML = filtered.map(product => {
    const name = currentLanguage === "cs"
      ? product.name
      : (product.english || product.name);

    return `
      <article class="product-card">
        <div class="product-image">
          ${product.image ? `
            <img src="${product.image}" alt="${name}"
              loading="lazy"
              onerror="this.style.display='none'">
          ` : ""}
        </div>
        <div class="product-info">
          <h3>${name}</h3>
          <p>${product.description || ""}</p>
          <div class="product-bottom">
            <strong>${money(product.price)}</strong>
            <button onclick="addToCart('${product.id}')">
              ${translations[currentLanguage].add}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

async function loadProducts() {
  const grid = document.getElementById("productGrid");

  if (grid) {
    grid.innerHTML = `<p>${translations[currentLanguage].loading}</p>`;
  }

  const { data, error } = await supabaseClient
    .from("store_products")
    .select("*");

  if (error) {
    console.error("Could not load products:", error);
    if (grid) {
      grid.innerHTML = "<p>Products could not be loaded. Please try again later.</p>";
    }
    return;
  }

  products = data.map(product => ({
    id: product.id,
    name: product.name,
    english: product.name,
    category: product.category || "Kitchen",
    price: Number(product.selling_price),
    image: product.image_url,
    description: product.description || ""
  }));

  renderProducts();
}

function addToCart(id) {
  const product = products.find(item => String(item.id) === String(id));
  if (!product) return;

  const existing = cart.find(item => String(item.id) === String(id));

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCart();
  openCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => String(item.id) !== String(id));
  updateCart();
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartSubtotal").textContent = money(subtotal);

  const cartItems = document.getElementById("cartItems");

  if (!cart.length) {
    cartItems.innerHTML = `<p>${translations[currentLanguage].empty}</p>`;
    return;
  }

  cartItems.innerHTML = cart.map(item => {
    const name = currentLanguage === "cs"
      ? item.name
      : (item.english || item.name);

    return `
      <div class="cart-item">
        <div>
          <strong>${name}</strong>
          <p>${item.quantity} × ${money(item.price)}</p>
        </div>
        <button onclick="removeFromCart('${item.id}')">×</button>
      </div>
    `;
  }).join("");
}

function openCart() {
  document.getElementById("cartOverlay").classList.add("open");
  document.getElementById("cartDrawer").classList.add("open");
}

function closeCart() {
  document.getElementById("cartOverlay").classList.remove("open");
  document.getElementById("cartDrawer").classList.remove("open");
}

function changeLanguage() {
  currentLanguage = currentLanguage === "cs" ? "en" : "cs";

  document.getElementById("languageToggle").textContent =
    currentLanguage === "cs" ? "EN" : "CZ";

  document.getElementById("searchInput").placeholder =
    translations[currentLanguage].search;

  document.querySelector(".cart-title").textContent =
    translations[currentLanguage].cart;

  document.getElementById("checkoutButton").textContent =
    translations[currentLanguage].checkout;

  renderProducts();
  updateCart();
}

document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  updateCart();

  loadProducts();

  document.getElementById("searchInput")
    .addEventListener("input", renderProducts);

  document.getElementById("searchButton")
    .addEventListener("click", renderProducts);

  document.getElementById("sortProducts")
    .addEventListener("change", renderProducts);

  document.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      currentCategory = button.dataset.category;
      renderProducts();
    });
  });

  document.getElementById("cartButton")
    .addEventListener("click", openCart);

  document.getElementById("closeCart")
    .addEventListener("click", closeCart);

  document.getElementById("cartOverlay")
    .addEventListener("click", closeCart);

  document.getElementById("languageToggle")
    .addEventListener("click", changeLanguage);

  document.getElementById("checkoutButton")
    .addEventListener("click", () => {
      alert(translations[currentLanguage].demo);
    });
});


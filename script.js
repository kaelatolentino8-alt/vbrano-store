
const products = [
  {
    id: 1,
    name: "Horkovzdušná fritéza",
    english: "Air Fryer",
    category: "Kitchen",
    price: 1490,
    image: "https://images.unsplash.com/photo-1648130812605-9d4e4b7f4e1f?auto=format&fit=crop&w=700&q=80",
    description: "Připravujte oblíbená jídla s minimem oleje."
  },
  {
    id: 2,
    name: "Kávovar",
    english: "Coffee Machine",
    category: "Kitchen",
    price: 2290,
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80",
    description: "Užijte si kvalitní kávu každý den."
  },
  {
    id: 3,
    name: "Tyčový vysavač",
    english: "Cordless Vacuum",
    category: "Cleaning",
    price: 3190,
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=700&q=80",
    description: "Praktický pomocník pro každodenní úklid."
  },
  {
    id: 4,
    name: "Rychlovarná konvice",
    english: "Electric Kettle",
    category: "Kitchen",
    price: 690,
    image: "https://images.unsplash.com/photo-1608181831718-c9e8e8f1c7d4?auto=format&fit=crop&w=700&q=80",
    description: "Rychlá příprava horké vody."
  },
  {
    id: 5,
    name: "Čistička vzduchu",
    english: "Air Purifier",
    category: "Comfort",
    price: 1890,
    image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=700&q=80",
    description: "Pomozte udržet vzduch ve své domácnosti čistší."
  },
  {
    id: 6,
    name: "Mixér",
    english: "Blender",
    category: "Kitchen",
    price: 990,
    image: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=700&q=80",
    description: "Ideální na smoothie, polévky i omáčky."
  },
  {
    id: 7,
    name: "Parní mop",
    english: "Steam Mop",
    category: "Cleaning",
    price: 1590,
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=700&q=80",
    description: "Usnadněte si úklid podlah."
  },
  {
    id: 8,
    name: "Zvlhčovač vzduchu",
    english: "Humidifier",
    category: "Comfort",
    price: 890,
    image: "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=700&q=80",
    description: "Příjemnější prostředí pro váš domov."
  }
];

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
    demo: "Toto je pouze ukázkový obchod. Objednávky zatím nejsou aktivní."
  },
  en: {
    search: "Search products...",
    add: "Add to cart",
    cart: "Shopping cart",
    empty: "Your cart is currently empty.",
    subtotal: "Subtotal",
    checkout: "Proceed to checkout",
    noProducts: "No products found.",
    demo: "This is a demo store. Orders are not available yet."
  }
};

const money = amount =>
  amount.toLocaleString("cs-CZ") + " Kč";

function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const search = document.getElementById("searchInput")?.value
    .toLowerCase().trim() || "";

  let filtered = products.filter(product => {
    const matchesCategory =
      currentCategory === "All" ||
      product.category === currentCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.english.toLowerCase().includes(search);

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

  grid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}"
          loading="lazy"
          onerror="this.style.display='none'">
      </div>
      <div class="product-info">
        <h3>${currentLanguage === "cs" ? product.name : product.english}</h3>
        <p>${product.description}</p>
        <div class="product-bottom">
          <strong>${money(product.price)}</strong>
          <button onclick="addToCart(${product.id})">
            ${translations[currentLanguage].add}
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCart();
  openCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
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

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <strong>${currentLanguage === "cs" ? item.name : item.english}</strong>
        <p>${item.quantity} × ${money(item.price)}</p>
      </div>
      <button onclick="removeFromCart(${item.id})">×</button>
    </div>
  `).join("");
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


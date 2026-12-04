

const products = [
  {
    id: 1,
    name: "Horkovzdušná fritéza",
    english: "Air Fryer",
    price: 1490,
    category: "Kitchen",
    image: "https://images.unsplash.com/photo-1648130815882-22c6b7b0c1a8?w=600"
  },
  {
    id: 2,
    name: "Automatický kávovar",
    english: "Coffee Machine",
    price: 2290,
    category: "Kitchen",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600"
  },
  {
    id: 3,
    name: "Bezdrátový vysavač",
    english: "Cordless Vacuum",
    price: 3190,
    category: "Cleaning",
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=600"
  },
  {
    id: 4,
    name: "Rychlovarná konvice",
    english: "Electric Kettle",
    price: 690,
    category: "Kitchen",
    image: "https://images.unsplash.com/photo-1594213114663-d94db9b171e3?w=600"
  },
  {
    id: 5,
    name: "Čistička vzduchu",
    english: "Air Purifier",
    price: 1890,
    category: "Comfort",
    image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600"
  },
  {
    id: 6,
    name: "Stolní mixér",
    english: "Blender",
    price: 990,
    category: "Kitchen",
    image: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=600"
  },
  {
    id: 7,
    name: "Parní mop",
    english: "Steam Mop",
    price: 1590,
    category: "Cleaning",
    image: "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=600"
  },
  {
    id: 8,
    name: "Zvlhčovač vzduchu",
    english: "Humidifier",
    price: 890,
    category: "Comfort",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600"
  }
];

let cart = [];
let english = false;
let selectedCategory = "All";

const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

function money(price) {
  return price.toLocaleString("cs-CZ") + " Kč";
}

function renderProducts() {
  const search = document.getElementById("searchInput")
    .value.toLowerCase().trim();

  const sort = document.getElementById("sortProducts").value;

  let filtered = products.filter(product => {
    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.english.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  if (sort === "low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === "high") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sort === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  document.getElementById("productCount").textContent =
    english
      ? filtered.length + " products found"
      : filtered.length + " produktů nalezeno";

  document.getElementById("noProducts").hidden =
    filtered.length !== 0;

  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <img
        src="${product.image}"
        alt="${product.name}"
        loading="lazy"
        onerror="this.style.display='none'"
      >
      <div class="product-info">
        <h3>${english ? product.english : product.name}</h3>
        <p class="product-price">${money(product.price)}</p>
        <button class="add-button" onclick="addToCart(${product.id})">
          ${english ? "Add to cart" : "Přidat do košíku"}
        </button>
      </div>
    </article>
  `).join("");
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  cart.push(product);
  updateCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCart();
}

function updateCart() {
  cartCount.textContent = cart.length;

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <p>${english ? "Your cart is empty." : "Váš košík je zatím prázdný."}</p>
    `;
  } else {
    cartItems.innerHTML = cart.map((product, index) => `
      <div class="cart-item">
        <span>${english ? product.english : product.name}<br>
        ${money(product.price)}</span>
        <button onclick="removeFromCart(${index})">
          ${english ? "Remove" : "Odebrat"}
        </button>
      </div>
    `).join("");
  }

  const total = cart.reduce((sum, product) => sum + product.price, 0);

  document.getElementById("cartSubtotal").textContent = money(total);
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
}

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.getElementById("searchInput").addEventListener("input", renderProducts);

document.getElementById("searchButton").addEventListener("click", renderProducts);

document.getElementById("sortProducts").addEventListener("change", renderProducts);

document.querySelectorAll(".category-card").forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    renderProducts();
    document.getElementById("products").scrollIntoView({
      behavior: "smooth"
    });
  });
});

document.getElementById("languageToggle").addEventListener("click", () => {
  english = !english;

  document.getElementById("languageToggle").textContent =
    english ? "CZ" : "EN";

  document.querySelectorAll(".main-nav a").forEach((link, index) => {
    link.textContent = english
      ? ["Home", "Categories", "All products", "About us"][index]
      : ["Domů", "Kategorie", "Všechny produkty", "O nás"][index];
  });

  document.getElementById("searchInput").placeholder =
    english ? "What are you looking for?" : "Co právě hledáte?";

  document.querySelector(".hero h1").textContent =
    english
      ? "Choose smarter. Live more comfortably."
      : "Vybírejte chytře. Žijte pohodlněji.";

  document.querySelector(".hero-content > p:not(.eyebrow)").textContent =
    english
      ? "Discover practical appliances that make everyday life easier."
      : "Objevte praktické spotřebiče, které vám usnadní každodenní život.";

  document.querySelector(".primary-button").textContent =
    english ? "Explore products →" : "Prohlédnout nabídku →";

  document.querySelector("#categories h2").textContent =
    english ? "Popular categories" : "Oblíbené kategorie";

  document.querySelector("#products h2").textContent =
    english ? "Discover our products" : "Objevte naše produkty";

  document.querySelector("#about h2").textContent =
    english ? "A selection that makes sense." : "Výběr, který dává smysl.";

  document.querySelector("#about p:last-child").textContent =
    english
      ? "Our goal is to help you discover practical products for modern homes."
      : "Naším cílem je pomáhat vám objevovat praktické produkty pro moderní domácnost.";

  document.querySelectorAll(".category-card h3").forEach((heading, index) => {
    heading.textContent = english
      ? ["Kitchen appliances", "Cleaning appliances", "Home comfort", "All products"][index]
      : ["Kuchyňské spotřebiče", "Úklidové spotřebiče", "Domácí pohodlí", "Všechny produkty"][index];
  });

  document.querySelector(".cart-header h2").textContent =
    english ? "Your cart" : "Váš košík";

  document.getElementById("checkoutButton").textContent =
    english ? "Continue to checkout" : "Pokračovat k objednávce";

  renderProducts();
  updateCart();
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  alert(
    english
      ? "Checkout is not available yet. This is a demo store."
      : "Objednávky zatím nejsou dostupné. Toto je demo obchod."
  );
});

renderProducts();
updateCart();


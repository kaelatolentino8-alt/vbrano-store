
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
    name: "Kávovar",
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
  }
];

let cart = [];
let english = false;

const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");

function renderProducts() {
  productGrid.innerHTML = products.map(product => `
    <article class="product-card">
      <img src="${product.image}" alt="${product.name}"
           onerror="this.style.display='none'">
      <div class="product-info">
        <h3>${english ? product.english : product.name}</h3>
        <p class="product-price">
          ${product.price.toLocaleString("cs-CZ")} Kč
        </p>
        <button class="add-button" onclick="addToCart(${product.id})">
          ${english ? "Add to cart" : "Přidat do košíku"}
        </button>
      </div>
    </article>
  `).join("");
}

function addToCart(id) {
  cart.push(id);
  cartCount.textContent = cart.length;
  alert(english ? "Added to cart!" : "Produkt byl přidán do košíku!");
}

document.getElementById("cartButton").addEventListener("click", () => {
  if (cart.length === 0) {
    alert(english ? "Your cart is empty." : "Váš košík je prázdný.");
    return;
  }

  const items = cart.map(id => {
    const product = products.find(item => item.id === id);
    return product.name + " – " + product.price + " Kč";
  });

  alert(
    (english ? "Your cart:\n" : "Váš košík:\n") +
    items.join("\n")
  );
});

document.getElementById("languageToggle").addEventListener("click", () => {
  english = !english;

  document.getElementById("languageToggle").textContent =
    english ? "CZ" : "EN";

  renderProducts();
});

renderProducts();


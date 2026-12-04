const content = document.getElementById("productContent");

  let currentProduct = null;
  let supabase = null;

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function formatPrice(value) {
    return new Intl.NumberFormat("cs-CZ", {
      style: "currency",
      currency: "CZK",
      maximumFractionDigits: 0
    }).format(Number(value) || 0);
  }

  function getSavedCart() {
    try {
      return JSON.parse(
        localStorage.getItem("vbrano_cart") || "{}"
      );
    } catch (error) {
      return {};
    }
  }

  function updateCartCount() {
    const cart = getSavedCart();

    const count = Object.values(cart).reduce(
      (sum, quantity) => sum + Math.max(0, Number(quantity) || 0),
      0
    );

    document.getElementById("cartCount").textContent = count;
    document.getElementById("floatingCartCount").textContent = count;
  }

  async function showCart() {
    const cart = getSavedCart();

    const ids = Object.keys(cart).filter(
      id => Number(cart[id]) > 0
    );

    const itemsContainer = document.getElementById("cartItems");

    if (!ids.length) {
      itemsContainer.innerHTML =
        '<p class="cart-empty">Váš košík je prázdný.</p>';

      document.getElementById("cartTotal").textContent = "0 Kč";
      document.getElementById("cartDialog").showModal();
      return;
    }

    if (!supabase) {
      itemsContainer.textContent =
        "Košík se nepodařilo načíst.";
      document.getElementById("cartDialog").showModal();
      return;
    }

    const { data, error } = await supabase
      .from("store_products")
      .select("id,name,selling_price")
      .in("id", ids);

    if (error || !data) {
      console.error("Cart loading error:", error);
      itemsContainer.textContent =
        "Košík se nepodařilo načíst.";
      document.getElementById("cartDialog").showModal();
      return;
    }

    let total = 0;

    itemsContainer.innerHTML = data.map(item => {
      const quantity = Number(cart[item.id]) || 0;
      const subtotal =
        quantity * Number(item.selling_price || 0);

      total += subtotal;

      return `
        <div class="cart-item">
          <span class="cart-item-name">
            ${escapeHTML(item.name)} × ${quantity}
          </span>
          <strong>${formatPrice(subtotal)}</strong>
        </div>
      `;
    }).join("");

    document.getElementById("cartTotal").textContent =
      formatPrice(total);

    document.getElementById("cartDialog").showModal();
  }

  function flyToCart() {
    const image = document.getElementById("mainProductImage");
    const cartButton = document.getElementById("floatingCart");

    if (!image || !cartButton) return;

    const start = image.getBoundingClientRect();
    const end = cartButton.getBoundingClientRect();

    const flying = image.cloneNode();
    flying.className = "fly-image";
    flying.style.left = start.left + "px";
    flying.style.top = start.top + "px";
    flying.style.width = start.width + "px";
    flying.style.height = start.height + "px";
    flying.style.transformOrigin = "center center";
    document.body.appendChild(flying);

    const dx = (end.left + end.width / 2) - (start.left + start.width / 2);
    const dy = (end.top + end.height / 2) - (start.top + start.height / 2);

    // Web Animations starts from the measured image position, so the flight
    // remains visible even when the browser batches CSS layout updates.
    const animation = flying.animate([
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: .15 }
    ], {
      duration: 750,
      easing: "cubic-bezier(.2,.8,.3,1)",
      fill: "forwards"
    });

    animation.onfinish = () => flying.remove();

    [cartButton, document.getElementById("headerCart")].forEach(button => {
      button.classList.remove("cart-bounce");
      void button.offsetWidth;
      button.classList.add("cart-bounce");
    });
  }

  function showCartToast() {
    const toast = document.getElementById("cartToast");
    toast.classList.add("visible");
    window.clearTimeout(showCartToast.timeout);
    showCartToast.timeout = window.setTimeout(() => {
      toast.classList.remove("visible");
    }, 1700);
  }
  async function loadProduct() {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    if (!productId) {
      content.textContent = "Produkt nebyl nalezen.";
      return;
    }

    const client = typeof supabaseClient !== "undefined"
      ? supabaseClient
      : window.supabaseClient;

    if (!client) {
      content.textContent =
        "Nepodařilo se připojit k obchodu.";
      return;
    }

    supabase = client;

    try {
      const { data: product, error } = await client
        .from("store_products")
        .select("id, name, description, image_url, selling_price, category")
        .eq("id", productId)
        .single();

      if (error || !product) {
        console.error("Product loading error:", error);
        content.textContent =
          "Produkt se nepodařilo načíst.";
        return;
      }

      currentProduct = product;

      const image = product.image_url ||
        "https://placehold.co/600x500?text=No+image";

      document.title = product.name + " | vbráno.";

      const fullDescription = product.description ||
        "Popis produktu bude brzy doplněn.";

      const descriptionHTML = fullDescription.length > 180
        ? `
          <p class="description">
            ${escapeHTML(fullDescription.substring(0, 180).trim())}…
          </p>

          <details class="description-details">
            <summary>Zobrazit více</summary>
            <p class="description">
              ${escapeHTML(fullDescription)}
            </p>
          </details>
        `
        : `
          <p class="description">
            ${escapeHTML(fullDescription)}
          </p>
        `;

      content.className = "";

      content.innerHTML = `
        <div class="product-layout">

          <div class="image-area">
            <img
              class="main-image"
              id="mainProductImage"
              src="${escapeHTML(image)}"
              alt="${escapeHTML(product.name)}"
            >

            <div class="zoom-hint">
              Klikněte na obrázek pro zvětšení
            </div>

            <div class="description-area">
              <h2>Popis produktu</h2>
              ${descriptionHTML}
            </div>
          </div>

          <div class="product-info">
            <div class="category">
              ${escapeHTML(product.category || "Produkt")}
            </div>

            <h1>${escapeHTML(product.name)}</h1>

            <div class="product-price">
              ${formatPrice(product.selling_price)}
            </div>

            <hr class="section-divider">

            <label class="quantity-label" for="quantity">
              Množství
            </label>

            <input
              class="quantity-input"
              type="number"
              id="quantity"
              value="1"
              min="1"
              max="99"
            >

            <button
              class="buy-button"
              type="button"
              id="addToCartButton"
            >
              Přidat do košíku
            </button>
          </div>

        </div>

        <div class="extra-sections">
          <h2>Fotografie a videa</h2>

          <p class="coming-soon">
            Další fotografie a produktová videa budou doplněna.
          </p>

          <hr class="section-divider">

          <h2>Hodnocení zákazníků</h2>

          <p class="coming-soon">
            Zákaznické recenze budou brzy k dispozici.
          </p>
        </div>
      `;

      document.getElementById("mainProductImage")
        .addEventListener("click", () => openZoom(image));

      document.getElementById("addToCartButton")
        .addEventListener("click", () => {
          if (!currentProduct) return;

          const quantityInput =
            document.getElementById("quantity");

          const quantity = Math.min(99, Math.max(1,
            parseInt(quantityInput.value, 10) || 1
          ));

          try {
            const cart = getSavedCart();

            cart[currentProduct.id] =
              (Number(cart[currentProduct.id]) || 0) + quantity;

            localStorage.setItem(
              "vbrano_cart",
              JSON.stringify(cart)
            );

            updateCartCount();
            flyToCart();
            showCartToast();

            const button =
              document.getElementById("addToCartButton");

            button.textContent = "Přidáno do košíku ✓";
            button.disabled = true;

            setTimeout(() => {
              button.textContent = "Přidat do košíku";
              button.disabled = false;
            }, 1400);

          } catch (error) {
            console.error("Cart storage error:", error);
            alert("Produkt se nepodařilo přidat do košíku.");
          }
        });

    } catch (error) {
      console.error("Unexpected product loading error:", error);
      content.textContent =
        "Produkt se nepodařilo načíst.";
    }
  }

  /* Cart button */

  document.getElementById("headerCart")
    .addEventListener("click", showCart);

  document.getElementById("floatingCart")
    .addEventListener("click", showCart);

  /* Image zoom */

  const zoomOverlay =
    document.getElementById("zoomOverlay");

  const zoomImage =
    document.getElementById("zoomImage");

  function openZoom(image) {
    zoomImage.src = image;
    zoomImage.classList.remove("zoomed");
    zoomOverlay.classList.add("active");
  }

  function closeZoom() {
    zoomOverlay.classList.remove("active");
    zoomImage.classList.remove("zoomed");
  }

  document.getElementById("zoomClose")
    .addEventListener("click", closeZoom);

  zoomOverlay.addEventListener("click", event => {
    if (event.target === zoomOverlay) closeZoom();
  });

  zoomImage.addEventListener("click", () => {
    zoomImage.classList.toggle("zoomed");
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeZoom();
  });

  /* Keep cart count updated */

  window.addEventListener("storage", event => {
    if (event.key === "vbrano_cart") {
      updateCartCount();
    }
  });

  updateCartCount();
  loadProduct();

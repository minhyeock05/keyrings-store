const cartCount = document.querySelector(".cart-count");
const drawerCount = document.querySelector(".drawer-count");
const cartDrawer = document.querySelector(".cart-drawer");
const cartOverlay = document.querySelector(".cart-overlay");
const cartItems = document.querySelector(".cart-items");
const cartEmpty = document.querySelector(".cart-empty");
const cartTotal = document.querySelector(".cart-total strong");
const cart = new Map();

const openCart = () => {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartOverlay.setAttribute("aria-hidden", "false");
};

const closeCart = () => {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.setAttribute("aria-hidden", "true");
};

const formatWon = (value) => `${value.toLocaleString("ko-KR")}원`;

const renderCart = () => {
  const entries = [...cart.values()];
  const quantity = entries.reduce((sum, item) => sum + item.quantity, 0);
  const total = entries.reduce((sum, item) => sum + item.price * item.quantity, 0);

  cartCount.textContent = quantity;
  drawerCount.textContent = quantity;
  cartTotal.textContent = formatWon(total);
  cartEmpty.classList.toggle("hidden", entries.length > 0);

  cartItems.innerHTML = entries.map((item) => `
    <div class="cart-item" data-name="${item.name}">
      <div class="cart-item-thumb">${item.icon}</div>
      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <strong>${formatWon(item.price)}</strong>
        <div class="quantity-control">
          <button class="quantity-minus" aria-label="${item.name} 수량 감소">−</button>
          <span>${item.quantity}</span>
          <button class="quantity-plus" aria-label="${item.name} 수량 증가">+</button>
          <button class="remove-item">삭제</button>
        </div>
      </div>
    </div>
  `).join("");
};

document.querySelectorAll(".add-cart").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    const name = card.querySelector("h3").textContent;
    const price = Number(card.querySelector(".product-info strong").textContent.replace(/[^0-9]/g, ""));
    const icon = card.querySelector(".product-toy, .daily-toy")?.textContent || "♢";

    if (cart.has(name)) cart.get(name).quantity += 1;
    else cart.set(name, { name, price, icon, quantity: 1 });

    renderCart();
    openCart();
    button.textContent = "담김 ✓";
    window.setTimeout(() => { button.textContent = "담기"; }, 900);
  });
});

cartItems.addEventListener("click", (event) => {
  const itemElement = event.target.closest(".cart-item");
  if (!itemElement) return;
  const item = cart.get(itemElement.dataset.name);

  if (event.target.closest(".quantity-plus")) item.quantity += 1;
  if (event.target.closest(".quantity-minus")) item.quantity -= 1;
  if (event.target.closest(".remove-item")) cart.delete(item.name);
  if (item.quantity <= 0) cart.delete(item.name);
  renderCart();
});

document.querySelector(".cart-toggle").addEventListener("click", openCart);
document.querySelector(".cart-close").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCart();
});

const searchPanel = document.querySelector(".search-panel");
const searchInput = document.querySelector(".search-input");

const openSearch = () => {
  searchPanel.classList.add("open");
  searchPanel.setAttribute("aria-hidden", "false");
  window.setTimeout(() => searchInput.focus(), 150);
};

const closeSearch = () => {
  searchPanel.classList.remove("open");
  searchPanel.setAttribute("aria-hidden", "true");
};

document.querySelector(".search-toggle").addEventListener("click", openSearch);
document.querySelector(".search-close").addEventListener("click", closeSearch);

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLocaleLowerCase("ko-KR");
  document.querySelectorAll(".product-card").forEach((card) => {
    const name = card.querySelector("h3").textContent.toLocaleLowerCase("ko-KR");
    const description = card.querySelector(".product-info p").textContent.toLocaleLowerCase("ko-KR");
    card.classList.toggle("hidden", Boolean(query) && !`${name} ${description}`.includes(query));
  });

  if (query) document.querySelector("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSearch();
});

document.querySelectorAll(".filters button").forEach((filterButton) => {
  filterButton.addEventListener("click", () => {
    document.querySelector(".filters button.active")?.classList.remove("active");
    filterButton.classList.add("active");
    const filter = filterButton.dataset.filter;

    document.querySelectorAll(".product-card").forEach((card) => {
      card.classList.toggle("hidden", filter !== "all" && card.dataset.category !== filter);
    });
  });
});

renderCart();

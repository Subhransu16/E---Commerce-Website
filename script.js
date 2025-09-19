// =========================
// GLOBAL HELPERS
// =========================
function showToast(message, type = "success") {
  let toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// =========================
// NAVBAR TOGGLE (Mobile)
// =========================
const menuToggle = document.querySelector("#menu-toggle");
const hiddenNav = document.querySelector(".hidden-nav-items");
if (menuToggle && hiddenNav) {
  menuToggle.addEventListener("change", () => {
    hiddenNav.style.display = menuToggle.checked ? "flex" : "none";
  });
}

// =========================
// DARK / LIGHT MODE
// =========================
const body = document.body;
const themeToggle = document.createElement("button");
themeToggle.className = "themeToggle";
themeToggle.textContent = "🌙";
document.body.appendChild(themeToggle);

let darkMode = localStorage.getItem("darkMode") === "true";
applyTheme();

themeToggle.addEventListener("click", () => {
  darkMode = !darkMode;
  localStorage.setItem("darkMode", darkMode);
  applyTheme();
});

function applyTheme() {
  if (darkMode) {
    body.classList.add("dark");
    themeToggle.textContent = "☀️";
  } else {
    body.classList.remove("dark");
    themeToggle.textContent = "🌙";
  }
}

// =========================
// PRODUCT SEARCH & PAGINATION
// =========================
const productContainer = document.querySelector(".product-container");
if (productContainer) {
  const products = Array.from(document.querySelectorAll(".products-card"));
  const searchBar = document.createElement("input");
  searchBar.type = "text";
  searchBar.placeholder = "Search products...";
  searchBar.className = "searchBar";
  productContainer.parentElement.insertBefore(searchBar, productContainer);

  let currentPage = 1;
  const productsPerPage = 8;

  function renderProducts() {
    productContainer.innerHTML = "";
    let filtered = products.filter(p =>
      p.querySelector(".product-title").textContent
        .toLowerCase()
        .includes(searchBar.value.toLowerCase())
    );

    const start = (currentPage - 1) * productsPerPage;
    const end = start + productsPerPage;
    filtered.slice(start, end).forEach(p => productContainer.appendChild(p));

    renderPagination(filtered.length);
  }

  function renderPagination(totalProducts) {
    const pages = Math.ceil(totalProducts / productsPerPage);
    let paginationContainer = document.querySelector(".paginationButtonContainer");
    if (!paginationContainer) {
      paginationContainer = document.createElement("div");
      paginationContainer.className = "paginationButtonContainer";
      productContainer.parentElement.appendChild(paginationContainer);
    }
    paginationContainer.innerHTML = "";
    for (let i = 1; i <= pages; i++) {
      let btn = document.createElement("span");
      btn.className = `paginationButton ${i === currentPage ? "active" : ""}`;
      btn.textContent = i;
      btn.addEventListener("click", () => {
        currentPage = i;
        renderProducts();
      });
      paginationContainer.appendChild(btn);
    }
  }

  searchBar.addEventListener("input", () => {
    currentPage = 1;
    renderProducts();
  });

  renderProducts();
}

// =========================
// PRODUCT IMAGE SWITCHER
// =========================
const bigImage = document.querySelector(".product-details-big-image");
const smallImages = document.querySelectorAll(".product-small-img-container img");
if (bigImage && smallImages.length) {
  smallImages.forEach(img => {
    img.addEventListener("click", () => {
      bigImage.src = img.src;
    });
  });
}

// =========================
// WISHLIST FEATURE
// =========================
document.querySelectorAll(".products-card").forEach(card => {
  let heart = document.createElement("span");
  heart.className = "wishlist-heart";
  heart.innerHTML = "🤍";
  card.appendChild(heart);

  heart.addEventListener("click", () => {
    let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    const title = card.querySelector(".product-title").textContent;
    const img = card.querySelector("img").src;

    if (wishlist.find(item => item.title === title)) {
      wishlist = wishlist.filter(item => item.title !== title);
      heart.innerHTML = "🤍";
      showToast("Removed from Wishlist", "error");
    } else {
      wishlist.push({ title, img });
      heart.innerHTML = "❤️";
      showToast("Added to Wishlist");
    }

    localStorage.setItem("wishlist", JSON.stringify(wishlist));
  });
});

// =========================
// ADD TO CART FUNCTIONALITY
// =========================
const addToCartBtn = document.querySelector(".addtoCartButton");
if (addToCartBtn) {
  addToCartBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const qty = parseInt(document.querySelector(".addToCartButtonWrapper input").value);
    const name = document.querySelector(".product-details-text-content h1").textContent;
    const price = parseFloat(document.querySelector(".product-details-text-content h4").textContent.replace("₹",""));
    const img = bigImage ? bigImage.src : "";

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.push({ name, price, qty, img });
    localStorage.setItem("cart", JSON.stringify(cart));

    showToast("✅ Added to Cart");
    window.location.href = "carts.html";
  });
}

// =========================
// DISPLAY CART ITEMS
// =========================
if (window.location.pathname.includes("carts.html")) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const table = document.querySelector(".cartsSectionsWrapper table");
  const totalContainer = document.querySelector(".totalPrice table");

  if (cart.length && table) {
    table.innerHTML = `
      <tr><th>Products</th><th>Quantity</th><th>Subtotal</th></tr>
    `;

    let subtotal = 0;
    cart.forEach((item, index) => {
      let row = document.createElement("tr");
      row.innerHTML = `
        <td>
          <div class="cart-info">
            <img src="${item.img}" />
            <div class="cart-info-details">
              <p>${item.name}</p>
              <small>Price: ₹${item.price}</small>
              <a href="#" data-index="${index}" class="removeBtn">Remove</a>
            </div>
          </div>
        </td>
        <td><input type="number" value="${item.qty}" min="1" class="cartQty" data-index="${index}"/></td>
        <td>₹${(item.price * item.qty).toFixed(2)}</td>
      `;
      table.appendChild(row);
      subtotal += item.price * item.qty;
    });

    let discount = 0;
    const couponInput = document.createElement("input");
    couponInput.placeholder = "Enter Coupon Code";
    couponInput.className = "couponInput";
    const couponBtn = document.createElement("button");
    couponBtn.textContent = "Apply";
    couponBtn.className = "couponBtn";

    couponBtn.addEventListener("click", () => {
      if (couponInput.value === "SAVE10") {
        discount = subtotal * 0.1;
        showToast("✅ Coupon Applied");
        updateTotals();
      } else {
        showToast("❌ Invalid Coupon", "error");
      }
    });

    totalContainer.parentElement.appendChild(couponInput);
    totalContainer.parentElement.appendChild(couponBtn);

    updateTotals();

    function updateTotals() {
      const tax = (subtotal - discount) * 0.18;
      const total = subtotal - discount + tax;
      totalContainer.innerHTML = `
        <tr><td>Subtotal</td><td>₹${subtotal.toFixed(2)}</td></tr>
        <tr><td>Discount</td><td>-₹${discount.toFixed(2)}</td></tr>
        <tr><td>Tax</td><td>₹${tax.toFixed(2)}</td></tr>
        <tr><td><b>Total</b></td><td><b>₹${total.toFixed(2)}</b></td></tr>
      `;
    }

    // REMOVE ITEMS
    document.querySelectorAll(".removeBtn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const index = btn.dataset.index;
        cart.splice(index, 1);
        localStorage.setItem("cart", JSON.stringify(cart));
        location.reload();
      });
    });

    // UPDATE QTY
    document.querySelectorAll(".cartQty").forEach(input => {
      input.addEventListener("input", () => {
        const index = input.dataset.index;
        cart[index].qty = parseInt(input.value);
        localStorage.setItem("cart", JSON.stringify(cart));
        location.reload();
      });
    });
  }
}

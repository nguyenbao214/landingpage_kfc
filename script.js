document.addEventListener("DOMContentLoaded", () => {
  const FALLBACK_MENU_CSV = `id,name,category,price,unit,description,image,is_featured,in_stock
ga-ran,Gà rán,Gà rán,40000,,"Gà rán giòn rụm bên ngoài, thịt mềm mọng bên trong cùng công thức gia vị trứ danh.",images/ga-ran-minh-hoa.webp,TRUE,TRUE
ga-ran-cay,Gà rán giòn cay,Gà rán,42000,/miếng,Gà tẩm bột chiên giòn đậm vị cay nồng kích thích vị giác.,images/ảnh gà rán.webp,TRUE,TRUE
ga-khong-xuong,Gà không xương (3 miếng),Gà rán,45000,/phần,"Ức gà phi lê rút xương chiên giòn vàng rụm, tiện lợi dễ ăn.",images/ga-ran-minh-hoa.webp,FALSE,TRUE
canh-ga-hot-wings,Cánh gà Hot Wings (3 cái),Gà rán,49000,/phần,"Cánh gà tẩm ướp gia vị cay đặc trưng, lớp vỏ giòn tan hấp dẫn.",images/ảnh gà rán.webp,FALSE,TRUE
ga-vien-popcorn,Gà viên Popcorn,Gà rán,38000,/hộp,"Những viên gà nhỏ chiên giòn vừa miệng, thích hợp ăn vặt hoặc dùng kèm sốt.",images/ga-ran.svg,FALSE,TRUE
burger-zinger,Burger Zinger,Burger & Cơm,55000,/cái,Burger phi lê gà giòn cay kết hợp rau xà lách tươi và sốt mayonnaise béo ngậy.,images/burger-zinger.svg,TRUE,TRUE
burger-tom,Burger Tôm,Burger & Cơm,48000,/cái,Nhân tôm chiên giòn thơm ngọt kẹp cùng bánh mì mềm và sốt tartar chua dịu.,images/burger-tom.svg,FALSE,TRUE
com-ga-ran,Cơm Gà Rán,Burger & Cơm,48000,/phần,Cơm trắng dẻo thơm ăn kèm 1 miếng gà rán giòn tan và nước sốt đậm đà.,images/com-ga-ran.svg,FALSE,TRUE
khoai-tay-chien,Khoai tây chiên,Món ăn kèm,20000,,"Khoai tây tươi chiên vàng giòn, thơm bùi nóng hổi, ăn kèm tương ớt hoặc tương cà.",images/khoaitaychien.jpg,TRUE,TRUE
khoai-tay-nghien,Khoai tây nghiền (Vừa),Món ăn kèm,18000,/phần,Khoai tây nghiền mịn béo ngậy phủ sốt gravy đậm đà chuẩn vị KFC.,images/khoai-tay-chien.svg,FALSE,TRUE
salad-bap-cai,Salad bắp cải Coleslaw,Món ăn kèm,18000,/phần,Bắp cải và cà rốt thái sợi giòn mát trộn sốt chua ngọt thanh vị.,images/salad-bap-cai.svg,FALSE,TRUE
banh-trung-egg-tart,Bánh trứng Egg Tart,Tráng miệng,20000,/cái,Vỏ bánh ngàn lớp giòn xốp ôm trọn nhân kem trứng nướng thơm béo.,images/egg-tart.svg,FALSE,TRUE
pepsi 0 calo,Pepsi 0 calo,Đồ uống,10000,/ly,"Thức uống có ga mát lạnh sảng khoái, giúp bữa tiệc gà rán thêm trọn vẹn.",images/Pepsi.png,TRUE,TRUE
7up-mat-lanh,7Up chanh mát lạnh,Đồ uống,12000,/ly,Nước ngọt vị chanh tươi mát giúp cân bằng vị béo của món chiên.,images/pepsi.svg,FALSE,TRUE
combo-ga-ran-1-nguoi,Combo Gà Rán 1 Người,Combo,65000,/combo,"Gồm 1 miếng gà rán, 1 phần khoai tây chiên vừa và 1 ly Pepsi mát lạnh.",images/combo-1-nguoi.svg,TRUE,TRUE
Sprite,Sprite,Đồ uống,12000,/ly,Nước ngọt vị chanh tươi mát giúp cân bằng vị béo của món chiên.,images/pepsi.svg,FALSE,TRUE
Cơm chiên,Cơm chiên,Burger & Cơm,48000,/phần,Cơm trắng dẻo thơm ăn kèm 1 miếng gà rán giòn tan và nước sốt đậm đà.,images/com-ga-ran.svg,FALSE,TRUE`;

  const cart = new Map();
  let menuItems = [];
  let activeCategory = "Tất cả";

  const menuFiltersEl = document.getElementById("menuFilters");
  const menuGridEl = document.getElementById("menuGrid");
  const cartCountEl = document.getElementById("cartCount");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartTotalEl = document.getElementById("cartTotal");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const orderAlert = document.getElementById("orderAlert");
  const toastEl = document.getElementById("cartToast");
  const toastBodyEl = document.getElementById("cartToastBody");
  const cartToast = new bootstrap.Toast(toastEl, { delay: 2200 });

  const formatVnd = (amount) => `${amount.toLocaleString("vi-VN")} VND`;

  const escapeHtml = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const parseCsvRows = (csvText) => {
    const cleanText = csvText.replace(/^\uFEFF/, "");
    const rows = [];
    let currentRow = [];
    let currentField = "";
    let inQuotes = false;

    for (let i = 0; i < cleanText.length; i += 1) {
      const char = cleanText[i];
      const nextChar = cleanText[i + 1];

      if (inQuotes) {
        if (char === '"' && nextChar === '"') {
          currentField += '"';
          i += 1;
        } else if (char === '"') {
          inQuotes = false;
        } else {
          currentField += char;
        }
      } else if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        currentRow.push(currentField);
        currentField = "";
      } else if (char === "\r" && nextChar === "\n") {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
        i += 1;
      } else if (char === "\n" || char === "\r") {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
      } else {
        currentField += char;
      }
    }

    if (currentField.length > 0 || currentRow.length > 0) {
      currentRow.push(currentField);
      rows.push(currentRow);
    }

    return rows.filter((row) => row.some((cell) => cell.trim() !== ""));
  };

  const parseMenuCsv = (csvText) => {
    const rows = parseCsvRows(csvText);
    if (rows.length < 2) return [];

    const headers = rows[0].map((header) => header.trim());
    return rows.slice(1).map((cells) => {
      const record = {};
      headers.forEach((header, idx) => {
        record[header] = (cells[idx] ?? "").trim();
      });

      return {
        id: record.id,
        name: record.name,
        category: record.category || "Khác",
        price: Number(record.price) || 0,
        unit: record.unit || "",
        description: record.description || "",
        image: record.image || "images/KFC_logo-image.png",
        isFeatured: (record.is_featured || "").toLowerCase() === "true",
        inStock: (record.in_stock || "").toLowerCase() !== "false",
      };
    });
  };

  const renderFilters = () => {
    const categories = ["Tất cả", ...new Set(menuItems.map((item) => item.category))];

    menuFiltersEl.innerHTML = categories
      .map((category) => {
        const isActive = category === activeCategory;
        return `
          <button
            type="button"
            class="btn menu-filter-btn${isActive ? " active" : ""}"
            data-category="${escapeHtml(category)}"
            aria-pressed="${isActive ? "true" : "false"}"
          >
            ${escapeHtml(category)}
          </button>
        `;
      })
      .join("");
  };

  const renderMenu = () => {
    const filteredItems =
      activeCategory === "Tất cả"
        ? menuItems
        : menuItems.filter((item) => item.category === activeCategory);

    if (filteredItems.length === 0) {
      menuGridEl.innerHTML = `
        <div class="col-12 text-center text-muted py-4">
          Không có sản phẩm nào trong danh mục này.
        </div>
      `;
      return;
    }

    menuGridEl.innerHTML = filteredItems
      .map((item) => {
        const formattedPrice = `${formatVnd(item.price)}${escapeHtml(item.unit)}`;
        const featuredBadge = item.isFeatured
          ? '<span class="product-featured-badge">Nổi bật</span>'
          : "";
        const buttonLabel = item.inStock ? "+ Thêm vào giỏ" : "Tạm hết hàng";
        const disabledAttr = item.inStock ? "" : "disabled";

        return `
          <div class="col-md-6 col-lg-4">
            <article class="card product-card h-100 border-0 shadow-sm">
              <div class="product-img-wrap">
                ${featuredBadge}
                <img
                  src="${escapeHtml(item.image)}"
                  class="card-img-top product-img"
                  alt="${escapeHtml(item.name)}"
                  loading="lazy"
                  onerror="this.onerror=null;this.src='images/KFC_logo-image.png';"
                >
              </div>
              <div class="card-body d-flex flex-column p-4">
                <div class="mb-2">
                  <span class="product-category-tag">${escapeHtml(item.category)}</span>
                </div>
                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <h3 class="h5 fw-bold mb-0">${escapeHtml(item.name)}</h3>
                  <span class="price-pill">${formattedPrice}</span>
                </div>
                <p class="card-text text-muted small mb-4">
                  ${escapeHtml(item.description)}
                </p>
                <button
                  type="button"
                  class="btn btn-outline-kfc w-100 mt-auto fw-semibold add-to-cart-btn"
                  data-id="${escapeHtml(item.id)}"
                  ${disabledAttr}
                >
                  ${buttonLabel}
                </button>
              </div>
            </article>
          </div>
        `;
      })
      .join("");
  };

  const loadMenu = async () => {
    try {
      const response = await fetch("data/menu.csv", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const csvText = await response.text();
      menuItems = parseMenuCsv(csvText);
    } catch {
      menuItems = parseMenuCsv(FALLBACK_MENU_CSV);
    }

    renderFilters();
    renderMenu();
  };

  const updateActiveNavLink = () => {
    const sections = document.querySelectorAll("section[id], footer[id]");
    const navLinks = document.querySelectorAll(".navbar .nav-link");
    let currentId = "hero";

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 120) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("active", isMatch);
    });
  };

  const renderCart = () => {
    let totalItems = 0;
    let totalPrice = 0;

    cart.forEach((item) => {
      totalItems += item.qty;
      totalPrice += item.price * item.qty;
    });

    cartCountEl.textContent = String(totalItems);
    cartTotalEl.textContent = formatVnd(totalPrice);
    checkoutBtn.disabled = totalItems === 0;
    clearCartBtn.disabled = totalItems === 0;

    if (totalItems === 0) {
      cartItemsContainer.innerHTML =
        '<p class="text-muted text-center py-3 mb-0">Giỏ hàng đang trống. Hãy chọn món ăn từ thực đơn!</p>';
      return;
    }

    const list = document.createElement("ul");
    list.className = "list-group list-group-flush";

    cart.forEach((item) => {
      const li = document.createElement("li");
      li.className =
        "list-group-item d-flex justify-content-between align-items-center px-0";

      li.innerHTML = `
        <div>
          <div class="fw-semibold">${escapeHtml(item.name)}</div>
          <small class="text-muted">${formatVnd(item.price)}${escapeHtml(item.unit)}</small>
        </div>
        <div class="d-flex align-items-center gap-2">
          <button type="button" class="btn btn-sm btn-outline-secondary qty-btn" data-action="dec" data-id="${escapeHtml(item.id)}" aria-label="Giảm số lượng ${escapeHtml(item.name)}">-</button>
          <span class="fw-bold px-1">${item.qty}</span>
          <button type="button" class="btn btn-sm btn-outline-secondary qty-btn" data-action="inc" data-id="${escapeHtml(item.id)}" aria-label="Tăng số lượng ${escapeHtml(item.name)}">+</button>
        </div>
      `;

      list.appendChild(li);
    });

    cartItemsContainer.innerHTML = "";
    cartItemsContainer.appendChild(list);
  };

  menuFiltersEl.addEventListener("click", (event) => {
    const filterBtn = event.target.closest(".menu-filter-btn");
    if (!filterBtn) return;

    activeCategory = filterBtn.dataset.category || "Tất cả";
    renderFilters();
    renderMenu();
  });

  menuGridEl.addEventListener("click", (event) => {
    const button = event.target.closest(".add-to-cart-btn");
    if (!button || button.disabled) return;

    const { id } = button.dataset;
    const product = menuItems.find((item) => item.id === id);
    if (!product || !product.inStock) return;

    orderAlert.classList.add("d-none");

    if (cart.has(product.id)) {
      cart.get(product.id).qty += 1;
    } else {
      cart.set(product.id, {
        id: product.id,
        name: product.name,
        price: product.price,
        unit: product.unit,
        qty: 1,
      });
    }

    renderCart();
    toastBodyEl.textContent = `Đã thêm "${product.name}" vào giỏ hàng!`;
    cartToast.show();
  });

  cartItemsContainer.addEventListener("click", (event) => {
    const btn = event.target.closest(".qty-btn");
    if (!btn) return;

    const { id, action } = btn.dataset;
    const item = cart.get(id);
    if (!item) return;

    if (action === "inc") {
      item.qty += 1;
    } else if (action === "dec") {
      item.qty -= 1;
      if (item.qty <= 0) {
        cart.delete(id);
      }
    }

    renderCart();
  });

  clearCartBtn.addEventListener("click", () => {
    cart.clear();
    orderAlert.classList.add("d-none");
    renderCart();
  });

  checkoutBtn.addEventListener("click", () => {
    if (cart.size === 0) return;
    cart.clear();
    renderCart();
    orderAlert.classList.remove("d-none");
  });

  // Close mobile navbar after clicking a link
  document.querySelectorAll(".navbar .nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      const navbarCollapse = document.getElementById("mainNavbar");
      if (navbarCollapse.classList.contains("show")) {
        bootstrap.Collapse.getOrCreateInstance(navbarCollapse).hide();
      }
    });
  });

  window.addEventListener("scroll", updateActiveNavLink, { passive: true });
  renderCart();
  loadMenu();
});

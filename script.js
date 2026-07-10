const customerInput = document.querySelector("#customerInput");
const discountInput = document.querySelector("#discountInput");
const noteInput = document.querySelector("#noteInput");
const itemsList = document.querySelector("#itemsList");

const subtotalText = document.querySelector("#subtotalText");
const discountText = document.querySelector("#discountText");
const totalText = document.querySelector("#totalText");
const receiptNo = document.querySelector("#receiptNo");
const receiptDate = document.querySelector("#receiptDate");
const customerPreview = document.querySelector("#customerPreview");
const receiptItems = document.querySelector("#receiptItems");
const subtotalPreview = document.querySelector("#subtotalPreview");
const discountPreview = document.querySelector("#discountPreview");
const totalPreview = document.querySelector("#totalPreview");
const notePreview = document.querySelector("#notePreview");

const addItemButton = document.querySelector("#addItemButton");
const clearButton = document.querySelector("#clearButton");
const saveProductsButton = document.querySelector("#saveProductsButton");
const printButton = document.querySelector("#printButton");
const copyButton = document.querySelector("#copyButton");
const productStorageKey = "hexiProductPrices";

const text = {
  receiptNo: "\u5355\u636e\u7f16\u53f7\uff1a",
  pending: "\u5f85\u586b\u5199",
  none: "\u65e0",
  copied: "\u5df2\u590d\u5236",
  copyReceipt: "\u590d\u5236\u5355\u636e\u6587\u5b57",
  salesReceipt: "\u8377\u897f\u673a\u7535\u9500\u552e\u5355\u636e",
  createdAt: "\u5f00\u5355\u65f6\u95f4\uff1a",
  customer: "\u5ba2\u6237\uff1a",
  handler: "\u7ecf\u624b\u4eba\uff1a\u5468\u6cb3\u6c34",
  phone: "\u8054\u7cfb\u7535\u8bdd\uff1a13959639180",
  productDetails: "\u5546\u54c1\u660e\u7ec6\uff1a",
  product: "\u5546\u54c1",
  item: "\u5546\u54c1",
  quantity: "\u6570\u91cf",
  price: "\u5355\u4ef7",
  amount: "\u91d1\u989d",
  subtotal: "\u5546\u54c1\u5c0f\u8ba1\uff1a",
  discount: "\u4f18\u60e0\u91d1\u989d\uff1a",
  total: "\u5e94\u6536\u603b\u989d\uff1a",
  note: "\u5907\u6ce8\uff1a",
  delete: "\u5220\u9664",
  rememberedPrice: "\u4e0a\u6b21\u5355\u4ef7",
  minus: "\u2212",
  plus: "+",
  saved: "\u5df2\u4fdd\u5b58",
  savePrices: "\u4fdd\u5b58 / \u66f4\u65b0\u5546\u54c1\u5355\u4ef7",
  productPlaceholder: "\u5546\u54c1\u540d\u79f0",
  quantityPlaceholder: "\u6570\u91cf",
  pricePlaceholder: "\u5355\u4ef7"
};

let itemId = 0;

function money(value) {
  return `\u00a5 ${Number(value || 0).toLocaleString("zh-CN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })}`;
}

function cleanText(value, fallback) {
  const cleanValue = value.trim();
  return cleanValue.length > 0 ? cleanValue : fallback;
}

function numberValue(value) {
  const number = Number(value || 0);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function integerValue(value) {
  const number = parseInt(value || "0", 10);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function keepInteger(field) {
  const digitsOnly = field.value.replace(/\D/g, "");
  if (field.value !== digitsOnly) {
    field.value = digitsOnly;
  }
}

function getProductPrices() {
  try {
    return JSON.parse(localStorage.getItem(productStorageKey)) || {};
  } catch (error) {
    return {};
  }
}

function setProductPrices(products) {
  localStorage.setItem(productStorageKey, JSON.stringify(products));
}

function fillRememberedPrice(row) {
  const name = row.querySelector(".item-name").value.trim();
  const priceInput = row.querySelector(".item-price");
  const products = getProductPrices();
  if (name && Object.prototype.hasOwnProperty.call(products, name)) {
    priceInput.value = products[name];
  }
}

function matchingProducts(query) {
  const products = getProductPrices();
  const keyword = query.trim().toLowerCase();
  return Object.keys(products)
    .filter((name) => !keyword || name.toLowerCase().includes(keyword))
    .sort((a, b) => a.localeCompare(b, "zh-CN"))
    .slice(0, 8)
    .map((name) => ({ name, price: products[name] }));
}

function hideSuggestions(row) {
  row.querySelector(".product-suggestions").hidden = true;
}

function positionSuggestions(row) {
  const input = row.querySelector(".item-name");
  const panel = row.querySelector(".product-suggestions");
  const rect = input.getBoundingClientRect();
  const viewportPadding = 12;
  const panelWidth = Math.min(430, window.innerWidth - viewportPadding * 2);
  const left = Math.min(
    Math.max(rect.left, viewportPadding),
    window.innerWidth - panelWidth - viewportPadding
  );

  panel.style.left = `${left}px`;
  panel.style.top = `${rect.bottom + 6}px`;
  panel.style.width = `${panelWidth}px`;
}

function renderSuggestions(row) {
  const input = row.querySelector(".item-name");
  const panel = row.querySelector(".product-suggestions");
  const matches = matchingProducts(input.value);

  if (matches.length === 0) {
    panel.hidden = true;
    panel.innerHTML = "";
    return;
  }

  panel.innerHTML = "";
  matches.forEach((product) => {
    const item = document.createElement("div");
    item.className = "suggestion-item";
    item.innerHTML = `
      <button class="suggestion-pick" type="button">
        <span>${product.name}</span>
        <small>${text.rememberedPrice} ${money(product.price)}</small>
      </button>
      <button class="suggestion-delete" type="button">${text.delete}</button>
    `;

    item.querySelector(".suggestion-pick").addEventListener("mousedown", (event) => {
      event.preventDefault();
      row.querySelector(".item-name").value = product.name;
      row.querySelector(".item-price").value = product.price;
      hideSuggestions(row);
      updateReceipt();
    });

    item.querySelector(".suggestion-delete").addEventListener("mousedown", (event) => {
      event.preventDefault();
      const products = getProductPrices();
      delete products[product.name];
      setProductPrices(products);
      renderSuggestions(row);
    });

    panel.appendChild(item);
  });
  positionSuggestions(row);
  panel.hidden = false;
}

function nowInfo() {
  const now = new Date();
  const pad = (number) => String(number).padStart(2, "0");
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const no = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return { date, time, no };
}

function addItem(defaults = {}) {
  itemId += 1;

  const row = document.createElement("div");
  row.className = "item-row";
  row.dataset.itemId = String(itemId);
  row.innerHTML = `
    <label class="product-field">
      <span>${text.product}</span>
      <input class="item-name" type="text" placeholder="${text.productPlaceholder}" autocomplete="off">
      <div class="product-suggestions" hidden></div>
    </label>
    <label>
      <span>${text.quantity}</span>
      <div class="quantity-control">
        <button class="quantity-button decrease-quantity" type="button">${text.minus}</button>
        <input class="item-quantity" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="${text.quantityPlaceholder}">
        <button class="quantity-button increase-quantity" type="button">${text.plus}</button>
      </div>
    </label>
    <label>
      <span>${text.price}</span>
      <input class="item-price" type="text" inputmode="decimal" placeholder="${text.pricePlaceholder}">
    </label>
    <button class="remove-item" type="button">${text.delete}</button>
  `;

  row.querySelector(".item-name").value = defaults.name || "";
  row.querySelector(".item-quantity").value = defaults.quantity || "1";
  row.querySelector(".item-price").value = defaults.price || "";

  const nameInput = row.querySelector(".item-name");
  const priceInput = row.querySelector(".item-price");

  nameInput.addEventListener("change", () => {
    fillRememberedPrice(row);
    updateReceipt();
  });

  nameInput.addEventListener("input", () => {
    fillRememberedPrice(row);
    renderSuggestions(row);
    updateReceipt();
  });

  nameInput.addEventListener("focus", () => {
    renderSuggestions(row);
  });

  nameInput.addEventListener("blur", () => {
    setTimeout(() => hideSuggestions(row), 120);
  });

  row.querySelector(".item-quantity").addEventListener("input", (event) => {
    keepInteger(event.target);
    if (event.target.value === "0") {
      event.target.value = "1";
    }
    updateReceipt();
  });

  row.querySelector(".decrease-quantity").addEventListener("click", () => {
    const quantityInput = row.querySelector(".item-quantity");
    const quantity = Math.max(integerValue(quantityInput.value) - 1, 1);
    quantityInput.value = String(quantity);
    updateReceipt();
  });

  row.querySelector(".increase-quantity").addEventListener("click", () => {
    const quantityInput = row.querySelector(".item-quantity");
    quantityInput.value = String(integerValue(quantityInput.value) + 1);
    updateReceipt();
  });

  priceInput.addEventListener("input", updateReceipt);

  row.querySelector(".remove-item").addEventListener("click", () => {
    if (itemsList.children.length === 1) {
      row.querySelectorAll("input").forEach((field) => {
        field.value = "";
      });
    } else {
      row.remove();
    }
    updateRemoveButtons();
    updateReceipt();
  });

  itemsList.appendChild(row);
  updateRemoveButtons();
  updateReceipt();
}

function saveProductPrices() {
  const products = getProductPrices();
  [...itemsList.querySelectorAll(".item-row")].forEach((row) => {
    const name = row.querySelector(".item-name").value.trim();
    const price = numberValue(row.querySelector(".item-price").value);
    if (name && price > 0) {
      products[name] = price;
    }
  });

  setProductPrices(products);
  saveProductsButton.textContent = text.saved;
  setTimeout(() => {
    saveProductsButton.textContent = text.savePrices;
  }, 1200);
}

function updateRemoveButtons() {
  const rows = [...itemsList.querySelectorAll(".item-row")];
  rows.forEach((row) => {
    const button = row.querySelector(".remove-item");
    button.disabled = rows.length === 1;
  });
}

function getItems() {
  return [...itemsList.querySelectorAll(".item-row")].map((row, index) => {
    const name = row.querySelector(".item-name").value;
    const quantity = integerValue(row.querySelector(".item-quantity").value);
    const price = numberValue(row.querySelector(".item-price").value);
    return {
      name: cleanText(name, `${text.item}${index + 1}`),
      quantity,
      price,
      amount: quantity * price
    };
  });
}

function getTotals() {
  const subtotal = getItems().reduce((sum, item) => sum + item.amount, 0);
  const discount = Math.min(numberValue(discountInput.value), subtotal);
  const total = Math.max(subtotal - discount, 0);
  return { subtotal, discount, total };
}

function renderReceiptItems(items) {
  receiptItems.innerHTML = "";

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "receipt-item-row";
    row.innerHTML = `
      <span>${item.name}</span>
      <span>${item.quantity || 0}</span>
      <span>${money(item.price)}</span>
      <strong>${money(item.amount)}</strong>
    `;
    receiptItems.appendChild(row);
  });
}

function updateReceipt() {
  const info = nowInfo();
  const items = getItems();
  const totals = getTotals();

  receiptNo.textContent = `${text.receiptNo}${info.no}`;
  receiptDate.textContent = `${info.date} ${info.time}`;
  customerPreview.textContent = cleanText(customerInput.value, text.pending);

  renderReceiptItems(items);

  subtotalText.textContent = money(totals.subtotal);
  discountText.textContent = money(totals.discount);
  totalText.textContent = money(totals.total);
  subtotalPreview.textContent = money(totals.subtotal);
  discountPreview.textContent = `-${money(totals.discount)}`;
  totalPreview.textContent = money(totals.total);
  notePreview.textContent = cleanText(noteInput.value, text.none);
}

function clearForm() {
  customerInput.value = "";
  discountInput.value = "";
  noteInput.value = "";
  itemsList.innerHTML = "";
  addItem();
  customerInput.focus();
  updateReceipt();
}

function receiptText() {
  const items = getItems()
    .map((item, index) => `${index + 1}. ${item.name} / ${text.quantity} ${item.quantity || 0} / ${text.price} ${money(item.price)} / ${text.amount} ${money(item.amount)}`)
    .join("\n");
  const totals = getTotals();

  return [
    text.salesReceipt,
    receiptNo.textContent,
    `${text.createdAt}${receiptDate.textContent}`,
    `${text.customer}${customerPreview.textContent}`,
    text.handler,
    text.phone,
    text.productDetails,
    items,
    `${text.subtotal}${money(totals.subtotal)}`,
    `${text.discount}${money(totals.discount)}`,
    `${text.total}${money(totals.total)}`,
    `${text.note}${notePreview.textContent}`
  ].join("\n");
}

customerInput.addEventListener("input", updateReceipt);
discountInput.addEventListener("input", updateReceipt);
noteInput.addEventListener("input", updateReceipt);
addItemButton.addEventListener("click", () => addItem());
clearButton.addEventListener("click", clearForm);
saveProductsButton.addEventListener("click", saveProductPrices);
printButton.addEventListener("click", () => {
  if (window.AndroidBridge && typeof window.AndroidBridge.printPage === "function") {
    window.AndroidBridge.printPage();
  } else {
    window.print();
  }
});
copyButton.addEventListener("click", async () => {
  if (window.AndroidBridge && typeof window.AndroidBridge.copyText === "function") {
    window.AndroidBridge.copyText(receiptText());
    copyButton.textContent = text.copied;
    setTimeout(() => {
      copyButton.textContent = text.copyReceipt;
    }, 1200);
    return;
  }

  try {
    await navigator.clipboard.writeText(receiptText());
    copyButton.textContent = text.copied;
    setTimeout(() => {
      copyButton.textContent = text.copyReceipt;
    }, 1200);
  } catch (error) {
    alert(receiptText());
  }
});

window.addEventListener("resize", () => {
  document.querySelectorAll(".product-suggestions:not([hidden])").forEach((panel) => {
    positionSuggestions(panel.closest(".item-row"));
  });
});

window.addEventListener("scroll", () => {
  document.querySelectorAll(".product-suggestions:not([hidden])").forEach((panel) => {
    positionSuggestions(panel.closest(".item-row"));
  });
}, true);

addItem();

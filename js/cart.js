const CART_STORAGE_KEY = "hcmue_book_cart";

const SAMPLE_CATALOG = [
    {
        id: "book1",
        name: "Giáo trình toán rời rạc",
        price: 105000,
        img: "../assets/images/book1.png",
        origin: "NXB ĐHSPTPHCM",
        year: "2024",
        author: "Khoa Công nghệ Thông tin - HCMUE",
        qty: 1
    },
    {
        id: "book2",
        name: "Giáo trình đại số sơ cấp",
        price: 75000,
        img: "../assets/images/book2.png",
        origin: "NXB ĐHSPTPHCM",
        year: "2023",
        author: "Khoa Toán - Tin học - HCMUE",
        qty: 1
    },
    {
        id: "book3",
        name: "Giáo trình hình học tuyến tính",
        price: 75000,
        img: "../assets/images/book3.png",
        origin: "NXB ĐHSPTPHCM",
        year: "2023",
        author: "Khoa Toán - Tin học - HCMUE",
        qty: 1
    }
];

function getCart() {
    try {
        const data = localStorage.getItem(CART_STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function formatVND(amount) {
    return amount.toLocaleString("vi-VN") + " ₫";
}

document.addEventListener("DOMContentLoaded", () => {
    const emptyState = document.getElementById("empty-cart-state");
    const filledState = document.getElementById("filled-cart-state");
    const cartTbody = document.getElementById("cart-tbody");
    const headerBadge = document.getElementById("header-cart-badge");

    const itemCountEl = document.getElementById("cart-item-count");
    const subtotalEl = document.getElementById("subtotal-display");
    const discountEl = document.getElementById("discount-display");
    const grandTotalEl = document.getElementById("grand-total-display");

    const voucherInput = document.getElementById("voucher-code");
    const applyVoucherBtn = document.getElementById("btn-apply-voucher");
    const voucherMsg = document.getElementById("voucher-msg");
    const clearCartBtn = document.getElementById("btn-clear-cart");
    const loadSampleBtn = document.getElementById("btn-load-sample");

    const shippingForm = document.getElementById("shipping-form");
    const sidebarActionBtn = document.getElementById("btn-sidebar-action");
    const confirmStep3Btn = document.getElementById("btn-confirm-step3");

    const stepItems = document.querySelectorAll(".step-item");
    const stepPanels = document.querySelectorAll(".step-panel");

    let currentStep = 1;
    let discountRate = 0;
    function goToStep(stepNumber) {
        // Kiểm tra nhập thông tin bắt buộc nếu người dùng nhảy từ bước 2 sang bước 3
        if (stepNumber === 3 && currentStep === 2 && shippingForm) {
            if (!shippingForm.reportValidity()) {
                return;
            }
        }

        currentStep = stepNumber;
        stepItems.forEach((btn) => {
            const btnStep = parseInt(btn.dataset.step, 10);
            btn.classList.toggle("is-active", btnStep === currentStep);
        });
        stepPanels.forEach((panel) => {
            const panelStep = parseInt(panel.dataset.step, 10);
            panel.hidden = panelStep !== currentStep;
        });
        if (sidebarActionBtn) {
            if (currentStep === 1) {
                sidebarActionBtn.textContent = "Tiến hành đặt hàng";
            } else if (currentStep === 2) {
                sidebarActionBtn.textContent = "Tiếp tục thanh toán";
            } else {
                sidebarActionBtn.textContent = "Đặt hàng";
            }
        }
    }
    stepItems.forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetStep = parseInt(btn.dataset.step, 10);
            goToStep(targetStep);
        });
    });
    document.querySelectorAll("[data-goto]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetStep = parseInt(btn.dataset.goto, 10);
            goToStep(targetStep);
        });
    });
    function completeOrder() {
        if (shippingForm && !shippingForm.reportValidity()) {
            goToStep(2);
            shippingForm.reportValidity();
            return;
        }
        alert(`Đặt hàng thành công!\nTổng đơn giá thanh toán: ${grandTotalEl.textContent}`);
        saveCart([]);
        discountRate = 0;
        if (shippingForm) shippingForm.reset();
        goToStep(1);
        renderCartPage();
    }
    if (sidebarActionBtn) {
        sidebarActionBtn.addEventListener("click", () => {
            if (currentStep === 1) {
                goToStep(2);
            } else if (currentStep === 2) {
                goToStep(3);
            } else {
                completeOrder();
            }
        });
    }

    if (confirmStep3Btn) {
        confirmStep3Btn.addEventListener("click", completeOrder);
    }
    function updateHeaderBadge(cart) {
        if (!headerBadge) return;
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        headerBadge.textContent = totalQty;
        headerBadge.hidden = totalQty === 0;
    }

    function renderCartPage() {
        const cart = getCart();
        updateHeaderBadge(cart);

        if (cart.length === 0) {
            emptyState.hidden = false;
            filledState.hidden = true;
            return;
        }

        emptyState.hidden = true;
        filledState.hidden = false;

        let totalQty = 0;
        let subtotal = 0;

        cartTbody.innerHTML = cart
            .map((item, index) => {
                const lineTotal = item.price * item.qty;
                totalQty += item.qty;
                subtotal += lineTotal;
                const imgSrc = item.img.startsWith("../") ? item.img : `../${item.img}`;

                return `
                    <tr class="cart-row" data-index="${index}">
                        <td class="col-product">
                            <img src="${imgSrc}" alt="${item.name}" class="thumb">
                            <div class="product-meta">
                                <h2 class="product-name">${item.name}</h2>
                                <p class="product-sub">${item.origin || "NXB ĐHSPTPHCM"} • Năm ${item.year || "2024"}</p>
                                <p class="product-sub">Tác giả: ${item.author || "HCMUE"}</p>
                            </div>
                        </td>
                        <td class="col-price">${formatVND(item.price)}</td>
                        <td class="col-qty">
                            <div class="qty-stepper">
                                <button type="button" class="btn-qty minus" aria-label="Giảm">−</button>
                                <input type="number" class="input-qty" value="${item.qty}" min="1" readonly>
                                <button type="button" class="btn-qty plus" aria-label="Tăng">+</button>
                            </div>
                        </td>
                        <td class="col-subtotal">${formatVND(lineTotal)}</td>
                        <td class="col-remove">
                            <button type="button" class="btn-delete" title="Xóa sách" aria-label="Xóa sách">✕</button>
                        </td>
                    </tr>
                `;
            })
            .join("");

        const discountAmount = Math.round(subtotal * discountRate);
        const grandTotal = subtotal - discountAmount;

        itemCountEl.textContent = totalQty;
        subtotalEl.textContent = formatVND(subtotal);
        discountEl.textContent = discountAmount > 0 ? `- ${formatVND(discountAmount)}` : "0 ₫";
        grandTotalEl.textContent = formatVND(grandTotal);
    }

    if (loadSampleBtn) {
        loadSampleBtn.addEventListener("click", () => {
            saveCart(SAMPLE_CATALOG.map((item) => ({ ...item })));
            goToStep(1);
            renderCartPage();
        });
    }

    cartTbody.addEventListener("click", (e) => {
        const row = e.target.closest(".cart-row");
        if (!row) return;

        const index = parseInt(row.dataset.index, 10);
        const cart = getCart();

        if (e.target.classList.contains("plus")) {
            cart[index].qty += 1;
        } else if (e.target.classList.contains("minus")) {
            if (cart[index].qty > 1) {
                cart[index].qty -= 1;
            } else {
                cart.splice(index, 1);
            }
        } else if (e.target.classList.contains("btn-delete")) {
            cart.splice(index, 1);
        } else {
            return;
        }

        saveCart(cart);
        renderCartPage();
    });

    if (clearCartBtn) {
        clearCartBtn.addEventListener("click", () => {
            saveCart([]);
            discountRate = 0;
            goToStep(1);
            renderCartPage();
        });
    }

    if (applyVoucherBtn) {
        applyVoucherBtn.addEventListener("click", () => {
            const code = voucherInput.value.trim().toUpperCase();
            if (code === "HCMUE10") {
                discountRate = 0.1;
                voucherMsg.style.color = "#15803d";
                voucherMsg.textContent = "Đã áp dụng mã HCMUE10 (Giảm 10%).";
            } else if (code === "") {
                discountRate = 0;
                voucherMsg.style.color = "#CF373D";
                voucherMsg.textContent = "Vui lòng nhập mã giảm giá.";
            } else {
                discountRate = 0;
                voucherMsg.style.color = "#CF373D";
                voucherMsg.textContent = "Mã không hợp lệ (Thử nhập: HCMUE10).";
            }
            renderCartPage();
        });
    }
    const addressInput = document.getElementById("address");
    const mapFrame = document.getElementById("google-map-frame");
    const mapLink = document.getElementById("link-google-maps");
    let mapTimer;

    if (addressInput && mapFrame && mapLink) {
        addressInput.addEventListener("input", () => {
            clearTimeout(mapTimer);
            mapTimer = setTimeout(() => {
                const query = addressInput.value.trim() || "Trường Đại học Sư phạm TP.HCM 280 An Dương Vương";
                const encoded = encodeURIComponent(query);
                mapFrame.src = `https://maps.google.com/maps?q=${encoded}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
                mapLink.href = `https://www.google.com/maps/search/?api=1&query=${encoded}`;
            }, 600);
        });
    }

    goToStep(1);
    renderCartPage();
});
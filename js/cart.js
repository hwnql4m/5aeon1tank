/* ==========================================================================
   CART.JS — Logic giỏ hàng, mã giảm giá (SALE10) & trang cart.html / checkout.html
   ========================================================================== */
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});
    const { CONFIG, Storage, UI, Validate } = SketchShop;

    function addToCart(productId, qty = 1) {
        const product = Storage.getProductById(productId);
        if (!product) {
            UI.toast('Không tìm thấy sản phẩm này.', 'error');
            return false;
        }
        const stock = Number(product.stock) || 0;
        if (stock <= 0) {
            UI.toast(`"${product.name}" hiện đã hết hàng.`, 'warning');
            return false;
        }

        const cart = Storage.getCart();
        const existing = cart.items.find(i => i.productId === productId);
        const currentQty = existing ? Number(existing.quantity) || 0 : 0;
        const addQty = Math.max(1, Number(qty) || 1);

        if (currentQty >= stock) {
            UI.toast(`Bạn đã chọn tối đa ${stock} sản phẩm sẵn có trong kho.`, 'warning');
            return false;
        }

        const nextQty = Math.min(stock, currentQty + addQty);
        if (existing) {
            existing.quantity = nextQty;
        } else {
            cart.items.push({ productId, quantity: nextQty });
        }

        Storage.saveCart(cart);
        UI.updateCartBadge(true);
        UI.toast(`Đã thêm "${product.name}" vào giỏ hàng!`, 'success');
        return true;
    }

    function updateQuantity(productId, qty) {
        const cart = Storage.getCart();
        const product = Storage.getProductById(productId);
        const idx = cart.items.findIndex(i => i.productId === productId);
        if (idx === -1) return;

        const targetQty = Number(qty) || 0;
        if (targetQty <= 0 || !product) {
            cart.items.splice(idx, 1);
        } else {
            const maxStock = Math.max(1, Number(product.stock) || 1);
            if (targetQty > maxStock) {
                UI.toast(`Tồn kho chỉ còn ${maxStock} sản phẩm.`, 'warning');
            }
            cart.items[idx].quantity = Math.min(targetQty, maxStock);
        }

        Storage.saveCart(cart);
        UI.updateCartBadge(false);
    }

    function removeFromCart(productId) {
        const cart = Storage.getCart();
        const product = Storage.getProductById(productId);
        cart.items = cart.items.filter(i => i.productId !== productId);
        if (cart.items.length === 0) {
            cart.couponCode = null;
        }
        Storage.saveCart(cart);
        UI.updateCartBadge(false);
        UI.toast(product ? `Đã xóa "${product.name}" khỏi giỏ hàng.` : 'Đã xóa sản phẩm khỏi giỏ hàng.', 'info');
    }

    function clearCart() {
        Storage.saveCart({ items: [], couponCode: null });
        UI.updateCartBadge(false);
    }

    function applyCoupon(rawCode) {
        const code = String(rawCode || '').trim().toUpperCase();
        if (!code) {
            return { ok: false, message: 'Vui lòng nhập mã giảm giá (vd: SALE10).' };
        }
        const coupon = CONFIG.COUPONS[code];
        if (!coupon) {
            return { ok: false, message: 'Mã giảm giá không hợp lệ. Hãy thử SALE10 hoặc HCMUE10.' };
        }
        const cart = Storage.getCart();
        cart.couponCode = coupon.code;
        Storage.saveCart(cart);
        return { ok: true, coupon };
    }

    function removeCoupon() {
        const cart = Storage.getCart();
        cart.couponCode = null;
        Storage.saveCart(cart);
    }

    function getCartSummary() {
        const cart = Storage.getCart();
        const products = Storage.getProducts();
        const productMap = Object.fromEntries(products.map(p => [p.id, p]));

        let dirty = false;
        const resolvedItems = [];

        for (const entry of cart.items) {
            const prod = productMap[entry.productId];
            if (!prod || (Number(prod.stock) || 0) <= 0) {
                dirty = true;
                continue;
            }
            const maxStock = Number(prod.stock);
            const qty = Math.max(1, Math.min(maxStock, Number(entry.quantity) || 1));
            if (qty !== entry.quantity) dirty = true;

            const unitPrice = Storage.getEffectivePrice(prod);
            const lineTotal = unitPrice * qty;
            resolvedItems.push({
                product: prod,
                productId: prod.id,
                name: prod.name,
                image: prod.image,
                unitPrice,
                originalPrice: Number(prod.price) || unitPrice,
                quantity: qty,
                stock: maxStock,
                lineTotal
            });
        }

        if (dirty) {
            Storage.saveCart({
                items: resolvedItems.map(i => ({ productId: i.productId, quantity: i.quantity })),
                couponCode: resolvedItems.length ? cart.couponCode : null
            });
        }

        const totalQty = resolvedItems.reduce((s, i) => s + i.quantity, 0);
        const subtotal = resolvedItems.reduce((s, i) => s + i.lineTotal, 0);
        const shippingFee = subtotal === 0 || subtotal >= CONFIG.FREE_SHIP_THRESHOLD ? 0 : CONFIG.SHIPPING_FEE;

        const coupon = cart.couponCode ? CONFIG.COUPONS[cart.couponCode] || null : null;
        let discountAmount = 0;
        if (coupon && subtotal > 0) {
            if (coupon.percent) {
                discountAmount = Math.round(subtotal * (coupon.percent / 100));
            } else if (coupon.fixed) {
                discountAmount = Math.min(coupon.fixed, shippingFee || subtotal);
            }
        }

        const total = Math.max(0, subtotal - discountAmount + shippingFee);

        return {
            items: resolvedItems,
            totalQty,
            subtotal,
            coupon,
            discountAmount,
            shippingFee,
            total
        };
    }

    // ---------- TRANG GIỎ HÀNG (CART.HTML) ----------
    function initCartPage() {
        const root = document.getElementById('cart-app');
        if (!root) return;

        function render() {
            const summary = getCartSummary();
            UI.updateCartBadge(false);

            if (summary.items.length === 0) {
                root.innerHTML = `
                    <div class="empty-sketch-box">
                        <img src="assets/doodles/book-doodle.svg" alt="" aria-hidden="true">
                        <h2>Giỏ hàng của bạn đang trống</h2>
                        <p>Hãy dạo quanh bản đồ tư duy hoặc cửa hàng để chọn giáo trình và sổ tay ưng ý nhé!</p>
                        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
                            <a class="btn btn-accent" href="shop.html">Khám phá cửa hàng</a>
                            <a class="btn btn-secondary" href="index.html">Về bản đồ sách</a>
                        </div>
                    </div>
                `;
                return;
            }

            const itemsHtml = summary.items.map(item => `
                <article class="cart-item-card" data-cart-row="${UI.escapeHtml(item.productId)}">
                    <img class="cart-item-thumb" src="${UI.escapeHtml(item.image)}" alt="${UI.escapeHtml(item.name)}">
                    <div class="cart-item-info">
                        <h3><a href="product.html?id=${encodeURIComponent(item.productId)}">${UI.escapeHtml(item.name)}</a></h3>
                        <p class="cart-item-unit">${UI.formatVND(item.unitPrice)} / sản phẩm • Còn ${item.stock}</p>
                    </div>
                    <div class="qty-stepper" aria-label="Điều chỉnh số lượng ${UI.escapeHtml(item.name)}">
                        <button type="button" data-qty-minus="${UI.escapeHtml(item.productId)}" aria-label="Giảm số lượng">−</button>
                        <input type="number" min="1" max="${item.stock}" value="${item.quantity}" data-qty-input="${UI.escapeHtml(item.productId)}" aria-label="Số lượng">
                        <button type="button" data-qty-plus="${UI.escapeHtml(item.productId)}" aria-label="Tăng số lượng">+</button>
                    </div>
                    <div class="cart-item-total">${UI.formatVND(item.lineTotal)}</div>
                    <button type="button" class="btn btn-sm btn-ghost" data-remove-item="${UI.escapeHtml(item.productId)}" aria-label="Xóa ${UI.escapeHtml(item.name)}">✕</button>
                </article>
            `).join('');

            const freeShipRemaining = Math.max(0, CONFIG.FREE_SHIP_THRESHOLD - summary.subtotal);

            root.innerHTML = `
                <div class="cart-layout">
                    <section class="sketch-panel" aria-label="Danh sách sản phẩm trong giỏ">
                        <div class="sketch-panel-head">
                            <h1>Giỏ hàng (${summary.totalQty} sản phẩm)</h1>
                            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                                <button type="button" class="btn btn-sm btn-secondary" id="btn-clear-cart">Xóa giỏ hàng</button>
                                <a class="btn btn-sm btn-ghost" href="shop.html">← Tiếp tục mua sắm</a>
                            </div>
                        </div>
                        <div class="cart-items-list">${itemsHtml}</div>
                    </section>

                    <aside class="summary-note" aria-label="Tóm tắt đơn hàng">
                        <h2>Tóm tắt đơn hàng</h2>
                        <form class="form-group" id="coupon-form" novalidate>
                            <label class="field-label" for="coupon-code-input">Mã giảm giá</label>
                            <div class="coupon-row">
                                <input class="field-input" id="coupon-code-input" type="text" placeholder="Nhập SALE10..." value="${UI.escapeHtml(summary.coupon ? summary.coupon.code : '')}">
                                <button type="submit" class="btn btn-secondary btn-sm">Áp dụng</button>
                            </div>
                            <p class="field-error" id="coupon-error"></p>
                            <small style="color:var(--ink-muted);">Gợi ý: dùng <strong>SALE10</strong> hoặc <strong>HCMUE10</strong> để giảm 10%.</small>
                        </form>

                        ${summary.coupon ? `
                            <div class="coupon-chip">
                                <span>Đã áp dụng: ${UI.escapeHtml(summary.coupon.code)} (${UI.escapeHtml(summary.coupon.label)})</span>
                                <button type="button" id="btn-remove-coupon" class="toast-close" aria-label="Gỡ mã giảm giá">✕</button>
                            </div>
                        ` : ''}

                        <div class="summary-lines">
                            <div class="summary-line">
                                <span>Tạm tính</span>
                                <strong class="price-num">${UI.formatVND(summary.subtotal)}</strong>
                            </div>
                            <div class="summary-line">
                                <span>Giảm giá</span>
                                <strong class="price-num" style="color:var(--success);">${summary.discountAmount > 0 ? '-' + UI.formatVND(summary.discountAmount) : '0₫'}</strong>
                            </div>
                            <div class="summary-line">
                                <span>Phí vận chuyển</span>
                                <strong class="price-num">${summary.shippingFee === 0 ? 'Miễn phí' : UI.formatVND(summary.shippingFee)}</strong>
                            </div>
                            ${freeShipRemaining > 0 ? `<small style="color:var(--ink-muted);">Mua thêm ${UI.formatVND(freeShipRemaining)} để được miễn phí vận chuyển.</small>` : ''}
                        </div>

                        <div class="summary-total">
                            <span>Tổng cộng</span>
                            <strong id="cart-grand-total">${UI.formatVND(summary.total)}</strong>
                        </div>

                        <a class="btn btn-accent btn-block" href="checkout.html" id="btn-go-checkout">Tiến hành thanh toán →</a>
                    </aside>
                </div>
            `;

            wireEvents();
        }

        function wireEvents() {
            root.querySelectorAll('[data-qty-minus]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.dataset.qtyMinus;
                    const item = getCartSummary().items.find(i => i.productId === id);
                    if (item && item.quantity > 1) {
                        updateQuantity(id, item.quantity - 1);
                        render();
                    } else if (item) {
                        removeFromCart(id);
                        render();
                    }
                });
            });

            root.querySelectorAll('[data-qty-plus]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.dataset.qtyPlus;
                    const item = getCartSummary().items.find(i => i.productId === id);
                    if (item) {
                        updateQuantity(id, item.quantity + 1);
                        render();
                    }
                });
            });

            root.querySelectorAll('[data-qty-input]').forEach(input => {
                input.addEventListener('change', () => {
                    const id = input.dataset.qtyInput;
                    updateQuantity(id, Math.max(1, parseInt(input.value, 10) || 1));
                    render();
                });
            });

            root.querySelectorAll('[data-remove-item]').forEach(btn => {
                btn.addEventListener('click', () => {
                    removeFromCart(btn.dataset.removeItem);
                    render();
                });
            });

            const clearBtn = document.getElementById('btn-clear-cart');
            if (clearBtn) {
                clearBtn.addEventListener('click', async () => {
                    const ok = await UI.confirmModal({
                        title: 'Xóa toàn bộ giỏ hàng',
                        message: 'Bạn có chắc muốn bỏ hết các sản phẩm đang chọn trong giỏ hàng?',
                        confirmText: 'Xóa hết',
                        danger: true
                    });
                    if (ok) {
                        clearCart();
                        UI.toast('Đã làm trống giỏ hàng.', 'info');
                        render();
                    }
                });
            }

            const couponForm = document.getElementById('coupon-form');
            const couponInput = document.getElementById('coupon-code-input');
            const couponErr = document.getElementById('coupon-error');
            if (couponForm) {
                couponForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const res = applyCoupon(couponInput.value);
                    if (res.ok) {
                        UI.toast(`Đã áp dụng mã ${res.coupon.code}!`, 'success');
                        render();
                    } else {
                        couponInput.classList.add('is-invalid');
                        couponErr.textContent = res.message;
                    }
                });
            }

            const rmCoupon = document.getElementById('btn-remove-coupon');
            if (rmCoupon) {
                rmCoupon.addEventListener('click', () => {
                    removeCoupon();
                    UI.toast('Đã gỡ mã giảm giá.', 'info');
                    render();
                });
            }
        }

        render();
    }

    // ---------- TRANG THANH TOÁN (CHECKOUT.HTML) ----------
    function initCheckoutPage() {
        const root = document.getElementById('checkout-app');
        if (!root) return;

        // Yêu cầu đăng nhập trước khi thanh toán
        if (SketchShop.Auth && !SketchShop.Auth.requireLogin('checkout.html')) {
            return;
        }

        const currentUser = Storage.getCurrentUser();
        const storedProfile = currentUser.role === 'admin' ? currentUser : (Storage.getUserById(currentUser.id) || currentUser);
        const summary = getCartSummary();

        if (summary.items.length === 0) {
            root.innerHTML = `
                <div class="empty-sketch-box">
                    <img src="assets/doodles/book-doodle.svg" alt="" aria-hidden="true">
                    <h2>Chưa có sản phẩm để thanh toán</h2>
                    <p>Giỏ hàng của bạn đang trống. Hãy chọn thêm giáo trình trước khi đặt hàng nhé.</p>
                    <a class="btn btn-accent" href="shop.html">Tới cửa hàng</a>
                </div>
            `;
            return;
        }

        root.innerHTML = `
            <div class="checkout-layout">
                <section class="sketch-panel" aria-labelledby="checkout-heading">
                    <h1 id="checkout-heading" style="margin-bottom:16px;">Thông tin giao hàng &amp; Thanh toán</h1>
                    <form id="checkout-form" class="auth-form" novalidate>
                        <div class="form-group">
                            <label class="field-label" for="ship-name">Họ và tên người nhận <span class="req-star">*</span></label>
                            <input class="field-input" id="ship-name" name="name" type="text" required value="${UI.escapeHtml(storedProfile.name || '')}" aria-describedby="ship-name-error">
                            <p class="field-error" id="ship-name-error"></p>
                        </div>

                        <div class="form-group">
                            <label class="field-label" for="ship-phone">Số điện thoại liên hệ <span class="req-star">*</span></label>
                            <input class="field-input" id="ship-phone" name="phone" type="tel" required placeholder="09xxxxxxxx" value="${UI.escapeHtml(storedProfile.phone || '')}" aria-describedby="ship-phone-error">
                            <p class="field-error" id="ship-phone-error"></p>
                        </div>

                        <div class="form-group">
                            <label class="field-label" for="ship-address">Địa chỉ giao hàng <span class="req-star">*</span></label>
                            <input class="field-input" id="ship-address" name="address" type="text" required placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành..." value="${UI.escapeHtml(storedProfile.address || '')}" aria-describedby="ship-address-error">
                            <p class="field-error" id="ship-address-error"></p>
                        </div>

                        <div class="form-group">
                            <label class="field-label" for="ship-note">Ghi chú đơn hàng (tùy chọn)</label>
                            <textarea class="field-textarea" id="ship-note" name="note" placeholder="Ví dụ: Giao giờ hành chính tại cổng 280 An Dương Vương..."></textarea>
                        </div>

                        <div class="form-group">
                            <span class="field-label">Phương thức thanh toán</span>
                            <div class="payment-cards">
                                <label class="payment-card">
                                    <input type="radio" name="paymentMethod" value="cod" checked>
                                    <div>
                                        <strong>Thanh toán khi nhận hàng (COD)</strong>
                                        <p style="font-size:0.84rem;color:var(--ink-soft);">Kiểm tra giáo trình trước khi thanh toán tiền mặt cho bưu tá.</p>
                                    </div>
                                </label>
                                <label class="payment-card">
                                    <input type="radio" name="paymentMethod" value="bank">
                                    <div>
                                        <strong>Chuyển khoản ngân hàng</strong>
                                        <p style="font-size:0.84rem;color:var(--ink-soft);">Chuyển khoản nhanh theo thông tin tài khoản Tủ sách HCMUE.</p>
                                    </div>
                                </label>
                            </div>
                            <div class="bank-qr-box" id="bank-info-panel" hidden>
                                <svg width="78" height="78" viewBox="0 0 80 80" aria-hidden="true">
                                    <rect width="80" height="80" rx="8" fill="#FFFDF8" stroke="#1E1B18" stroke-width="2"/>
                                    <rect x="8" y="8" width="22" height="22" fill="none" stroke="#1E1B18" stroke-width="4"/>
                                    <rect x="14" y="14" width="10" height="10" fill="#1E1B18"/>
                                    <rect x="50" y="8" width="22" height="22" fill="none" stroke="#1E1B18" stroke-width="4"/>
                                    <rect x="56" y="14" width="10" height="10" fill="#1E1B18"/>
                                    <rect x="8" y="50" width="22" height="22" fill="none" stroke="#1E1B18" stroke-width="4"/>
                                    <rect x="14" y="56" width="10" height="10" fill="#1E1B18"/>
                                    <path d="M38 12h6v12h-6zM38 34h14v8H38zM54 38h16v12H54zM38 52h10v18H38zM56 58h14v12H56z" fill="#1E1B18"/>
                                </svg>
                                <div>
                                    <strong>${UI.escapeHtml(CONFIG.BANK_INFO.bankName)}</strong>
                                    <p>Số TK: <strong>${UI.escapeHtml(CONFIG.BANK_INFO.accountNo)}</strong></p>
                                    <p>Chủ TK: <strong>${UI.escapeHtml(CONFIG.BANK_INFO.accountName)}</strong></p>
                                    <p>Nội dung: <code>TUSACH ${UI.escapeHtml(storedProfile.phone || 'SDT')}</code></p>
                                </div>
                            </div>
                        </div>

                        <button type="submit" class="btn btn-accent btn-block" id="btn-place-order">Xác nhận đặt hàng (${UI.formatVND(summary.total)})</button>
                    </form>
                </section>

                <aside class="summary-note" aria-label="Chi tiết đơn thanh toán">
                    <h2>Đơn hàng của bạn (${summary.totalQty})</h2>
                    <div class="summary-lines">
                        ${summary.items.map(i => `
                            <div class="summary-line">
                                <span>${UI.escapeHtml(i.name)} × <strong>${i.quantity}</strong></span>
                                <span class="price-num">${UI.formatVND(i.lineTotal)}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="summary-lines">
                        <div class="summary-line">
                            <span>Tạm tính</span>
                            <span>${UI.formatVND(summary.subtotal)}</span>
                        </div>
                        ${summary.discountAmount > 0 ? `
                            <div class="summary-line">
                                <span>Mã ${UI.escapeHtml(summary.coupon.code)}</span>
                                <span style="color:var(--success);">-${UI.formatVND(summary.discountAmount)}</span>
                            </div>
                        ` : ''}
                        <div class="summary-line">
                            <span>Phí giao hàng</span>
                            <span>${summary.shippingFee === 0 ? 'Miễn phí' : UI.formatVND(summary.shippingFee)}</span>
                        </div>
                    </div>
                    <div class="summary-total">
                        <span>Thanh toán</span>
                        <strong>${UI.formatVND(summary.total)}</strong>
                    </div>
                    <a class="btn btn-secondary btn-sm btn-block" href="cart.html">← Quay lại chỉnh sửa giỏ hàng</a>
                </aside>
            </div>
        `;

        const form = document.getElementById('checkout-form');
        const bankPanel = document.getElementById('bank-info-panel');
        form.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
            radio.addEventListener('change', () => {
                bankPanel.hidden = radio.value !== 'bank' || !radio.checked;
            });
        });

        const nameInput = document.getElementById('ship-name');
        const phoneInput = document.getElementById('ship-phone');
        const addressInput = document.getElementById('ship-address');

        [nameInput, phoneInput, addressInput].forEach(el => {
            el.addEventListener('input', () => Validate.clearFieldError(el));
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            Validate.clearFormErrors(form);

            const errName = Validate.validateName(nameInput.value);
            const errPhone = Validate.validatePhone(phoneInput.value);
            const errAddr = Validate.validateRequired(addressInput.value, 'địa chỉ giao hàng');

            if (errName) Validate.showFieldError(nameInput, errName);
            if (errPhone) Validate.showFieldError(phoneInput, errPhone);
            if (errAddr) Validate.showFieldError(addressInput, errAddr);

            if (errName || errPhone || errAddr) {
                UI.toast('Vui lòng kiểm tra lại thông tin giao hàng.', 'error');
                return;
            }

            const paymentMethod = form.querySelector('input[name="paymentMethod"]:checked')?.value || 'cod';
            const nowIso = new Date().toISOString();
            const orderId = Storage.generateOrderId();

            const newOrder = {
                id: orderId,
                userId: currentUser.id,
                customerName: nameInput.value.trim(),
                customerEmail: currentUser.email,
                phone: phoneInput.value.trim(),
                address: addressInput.value.trim(),
                note: document.getElementById('ship-note').value.trim(),
                paymentMethod,
                items: summary.items.map(i => ({
                    productId: i.productId,
                    name: i.name,
                    image: i.image,
                    unitPrice: i.unitPrice,
                    quantity: i.quantity,
                    lineTotal: i.lineTotal
                })),
                subtotal: summary.subtotal,
                couponCode: summary.coupon ? summary.coupon.code : null,
                discountAmount: summary.discountAmount,
                shippingFee: summary.shippingFee,
                total: summary.total,
                status: 'pending',
                statusHistory: [{ status: 'pending', at: nowIso }],
                createdAt: nowIso
            };

            // Lưu đơn hàng mới
            const orders = Storage.getOrders();
            orders.unshift(newOrder);
            Storage.saveOrders(orders);

            // Trừ tồn kho & tăng lượt bán
            const products = Storage.getProducts();
            for (const item of newOrder.items) {
                const target = products.find(p => p.id === item.productId);
                if (target) {
                    target.stock = Math.max(0, (Number(target.stock) || 0) - item.quantity);
                    target.soldCount = (Number(target.soldCount) || 0) + item.quantity;
                }
            }
            Storage.saveProducts(products);

            // Lưu địa chỉ vào hồ sơ người dùng nếu chưa có
            if (currentUser.role !== 'admin') {
                const users = Storage.getUsers();
                const u = users.find(x => x.id === currentUser.id);
                if (u && !u.address) {
                    u.address = newOrder.address;
                    Storage.saveUsers(users);
                }
            }

            clearCart();
            UI.toast(`Đặt hàng thành công! Mã đơn ${orderId}`, 'success', 4500);

            root.innerHTML = `
                <section class="order-success-card" aria-live="polite">
                    <img src="assets/doodles/mascot.svg" alt="" width="88" style="margin:0 auto 10px;">
                    <h1>Đặt hàng thành công!</h1>
                    <p style="color:var(--ink-soft);margin-top:6px;">Cảm ơn <strong>${UI.escapeHtml(newOrder.customerName)}</strong> đã ủng hộ Tủ sách HCMUE.</p>
                    <div class="order-id-pill" id="placed-order-id">${UI.escapeHtml(orderId)}</div>
                    <div class="sketch-panel" style="text-align:left;margin-bottom:20px;">
                        <p><strong>Người nhận:</strong> ${UI.escapeHtml(newOrder.customerName)} (${UI.escapeHtml(newOrder.phone)})</p>
                        <p><strong>Địa chỉ:</strong> ${UI.escapeHtml(newOrder.address)}</p>
                        <p><strong>Thanh toán:</strong> ${paymentMethod === 'bank' ? 'Chuyển khoản ngân hàng' : 'Thanh toán khi nhận hàng (COD)'}</p>
                        <p><strong>Tổng thanh toán:</strong> <strong style="color:var(--cat-1);">${UI.formatVND(newOrder.total)}</strong></p>
                    </div>
                    <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
                        <a class="btn btn-accent" href="account.html#orders">Theo dõi đơn hàng</a>
                        <a class="btn btn-secondary" href="shop.html">Tiếp tục mua sắm</a>
                    </div>
                </section>
            `;
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const page = document.body.dataset.page;
        if (page === 'cart') initCartPage();
        if (page === 'checkout') initCheckoutPage();
    });

    SketchShop.Cart = {
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        getCartSummary
    };
})(window);

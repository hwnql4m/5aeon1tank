// cart.js - Giỏ hàng, mã giảm giá và đặt hàng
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
        if (!Object.hasOwn(CONFIG.COUPONS, code)) {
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

    function priceOrder(subtotal, coupon, pickup = false) {
        const shippingFee = pickup || subtotal === 0 || subtotal >= CONFIG.FREE_SHIP_THRESHOLD ? 0 : CONFIG.SHIPPING_FEE;
        const discountAmount = coupon?.percent
            ? Math.round(subtotal * coupon.percent / 100)
            : Math.min(coupon?.fixed || 0, shippingFee);
        return { shippingFee, discountAmount, total: subtotal - discountAmount + shippingFee };
    }

    // Hàm thuần dùng chung cho giỏ thường và Mua ngay; không lưu trạng thái.
    function summarize(cart, products = Storage.getProducts()) {
        const productMap = new Map(products.map(p => [p.id, p]));
        const items = cart.items.map(({ productId, quantity }) => {
            const product = productMap.get(productId);
            const unitPrice = Storage.getEffectivePrice(product);
            const stock = product?.stock || 0;
            return {
                product, productId, quantity, stock, unitPrice,
                name: product?.name || 'Sản phẩm đã ngừng bán',
                image: product?.image || 'assets/doodles/book-doodle.svg',
                originalPrice: product?.price || unitPrice,
                lineTotal: quantity <= stock ? quantity * unitPrice : 0
            };
        });
        const totalQty = items.reduce((s, i) => s + i.quantity, 0);
        const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
        const dirty = items.some(i => i.quantity > i.stock) || !Number.isSafeInteger(subtotal);
        const coupon = CONFIG.COUPONS[cart.couponCode] || null;
        return { items, totalQty, subtotal, coupon, dirty, ...priceOrder(subtotal, coupon) };
    }

    function getCartSummary() {
        // Mua ngay có thể dùng hết tồn kho của sách trong giỏ. Chỉ người mua mới sửa giỏ.
        return summarize(Storage.getCart());
    }

    // Trang giỏ hàng (cart.html)
    function initCartPage() {
        const root = document.getElementById('cart-app');
        if (!root) return;

        function render() {
            const summary = getCartSummary();
            const guest = !Storage.getCurrentUser();
            UI.updateCartBadge(false);

            if (summary.items.length === 0) {
                root.innerHTML = `
                    <div class="empty-sketch-box">
                        <img src="${CONFIG.assetUrl('assets/doodles/book-doodle.svg')}" alt="" aria-hidden="true">
                        <h2>Giỏ hàng của bạn đang trống</h2>
                        <p>Hãy dạo quanh trang chủ hoặc cửa hàng để chọn giáo trình và sổ tay ưng ý nhé!</p>
                        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
                            <a class="btn btn-accent" href="${CONFIG.pageUrl('shop.html')}">Khám phá cửa hàng</a>
                            <a class="btn btn-secondary" href="${CONFIG.pageUrl('index.html')}">Về trang chủ</a>
                        </div>
                    </div>
                `;
                return;
            }

            const itemsHtml = summary.items.map(item => `
                <article class="cart-item-card" data-cart-row="${UI.escapeHtml(item.productId)}">
                    <img class="cart-item-thumb" src="${UI.escapeHtml(CONFIG.assetUrl(item.image))}" alt="${UI.escapeHtml(item.name)}">
                    <div class="cart-item-info">
                        <h3><a href="${CONFIG.pageUrl(`product.html?id=${encodeURIComponent(item.productId)}`)}">${UI.escapeHtml(item.name)}</a></h3>
                        <p class="cart-item-unit">${item.stock ? UI.formatVND(item.unitPrice) + ' / sản phẩm • Còn ' + item.stock : 'Hết hàng'}</p>
                    </div>
                    <div class="qty-stepper" aria-label="Điều chỉnh số lượng ${UI.escapeHtml(item.name)}">
                        <button type="button" data-qty-minus="${UI.escapeHtml(item.productId)}" aria-label="Giảm số lượng" ${item.stock ? '' : 'disabled'}>−</button>
                        <input type="number" min="1" max="${item.stock}" value="${item.quantity}" data-qty-input="${UI.escapeHtml(item.productId)}" aria-label="Số lượng" ${item.stock ? '' : 'disabled'}>
                        <button type="button" data-qty-plus="${UI.escapeHtml(item.productId)}" aria-label="Tăng số lượng" ${item.quantity >= item.stock ? 'disabled' : ''}>+</button>
                    </div>
                    <div class="cart-item-total">${item.quantity > item.stock ? 'Chưa tính' : UI.formatVND(item.lineTotal)}</div>
                    <button type="button" class="btn btn-sm btn-ghost" data-remove-item="${UI.escapeHtml(item.productId)}" aria-label="Xóa ${UI.escapeHtml(item.name)}">✕</button>
                </article>
            `).join('');

            const freeShipRemaining = summary.shippingFee ? CONFIG.FREE_SHIP_THRESHOLD - summary.subtotal : 0;

            root.innerHTML = `
                <div class="cart-layout">
                    <section class="sketch-panel" aria-label="Danh sách sản phẩm trong giỏ">
                        <div class="sketch-panel-head">
                            <h1>Giỏ hàng (${summary.totalQty} sản phẩm)</h1>
                            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                                <button type="button" class="btn btn-sm btn-secondary" id="btn-clear-cart">Xóa giỏ hàng</button>
                                <a class="btn btn-sm btn-ghost" href="${CONFIG.pageUrl('shop.html')}">← Tiếp tục mua sắm</a>
                            </div>
                        </div>
                        <div class="cart-items-list">${itemsHtml}</div>
                    </section>

                    <aside class="summary-note" aria-label="Tóm tắt đơn hàng">
                        <h2>Tóm tắt đơn hàng</h2>
                        <small>Nhận tại trường miễn phí. Chọn điểm nhận và khung giờ khi thanh toán.</small>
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

                        ${summary.subtotal && summary.coupon?.fixed && !summary.shippingFee ? '<small>Đơn đã được miễn phí giao hàng. Mã vận chuyển không trừ vào tiền sách.</small>' : ''}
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
                                <strong class="price-num">${!summary.subtotal ? 'Chưa tính' : summary.shippingFee ? UI.formatVND(summary.shippingFee) : 'Miễn phí'}</strong>
                            </div>
                            ${freeShipRemaining > 0 ? `<small style="color:var(--ink-muted);">Mua thêm ${UI.formatVND(freeShipRemaining)} để được miễn phí vận chuyển.</small>` : ''}
                        </div>

                        <div class="summary-total">
                            <span>Tổng cộng</span>
                            <strong id="cart-grand-total">${UI.formatVND(summary.total)}</strong>
                        </div>

                        ${summary.dirty ? '<p class="field-error" role="alert">Giỏ vẫn giữ số lượng đã chọn. Hãy giảm số lượng hoặc bỏ sách không đủ hàng trước khi thanh toán.</p>'
                            : `<a class="btn btn-accent btn-block" href="${CONFIG.pageUrl('checkout.html')}" id="btn-go-checkout">${guest ? 'Mua không cần đăng nhập' : 'Tiến hành thanh toán →'}</a>
                                ${!guest ? '' : `
                                    <small>Khách vãng lai cần cọc ${CONFIG.DEPOSIT_PERCENT}% (mô phỏng). Bạn cũng có thể đăng nhập để chọn COD.</small>
                                    <a class="btn btn-secondary btn-block" href="login.html?redirect=checkout.html">Đăng nhập để mua</a>
                                `}`}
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

        global.addEventListener('storage', event => {
            if ([CONFIG.STORAGE_KEYS.products, CONFIG.STORAGE_KEYS.cart, CONFIG.STORAGE_KEYS.currentUser].includes(event.key)) render();
        });
        render();
    }

    function renderLookup(root) {
        document.title = 'Tra cứu đơn khách | Tủ sách HCMUE';
        document.querySelector('.breadcrumb [aria-current]').textContent = 'Tra cứu đơn';
        root.innerHTML = `
            <section class="sketch-panel lookup-panel">
                <h1>Tra cứu đơn khách</h1>
                <p>Đơn không cần đăng nhập chỉ tra được trên trình duyệt đã đặt hàng. Nếu đã đăng nhập khi mua, hãy xem <a href="account.html#orders">lịch sử tài khoản</a>.</p>
                <form id="lookup-form" class="auth-form" novalidate>
                    <label class="field-label">Mã đơn hàng
                        <input id="lookup-code" class="field-input" placeholder="DH-…" maxlength="50" required autocomplete="off">
                    </label>
                    <label class="field-label">Số điện thoại khi đặt hàng
                        <input id="lookup-phone" class="field-input" type="tel" maxlength="24" autocomplete="tel" required>
                    </label>
                    <p class="field-error" id="lookup-error" role="alert"></p>
                    <button type="submit" class="btn btn-accent">Tra cứu đơn</button>
                </form>
            </section>`;
        const code = document.getElementById('lookup-code');
        const phone = document.getElementById('lookup-phone');
        document.getElementById('lookup-form').addEventListener('submit', event => {
            event.preventDefault();
            const order = Storage.getOrderById(code.value.trim().toUpperCase());
            if (!order?.isGuest || order.userId !== null || Validate.validatePhone(phone.value)
                || Validate.normalizePhone(phone.value) !== order.phone) {
                document.getElementById('lookup-error').textContent = 'Không tìm thấy đơn khách khớp với mã đơn và số điện thoại.';
                return;
            }
            renderReceipt(root, order);
        });
    }

    function guestActions(order) {
        if (order.cancellation?.state === 'pending') return '<p role="status">Đang chờ quản trị viên duyệt hủy. Tiền cọc chưa được hoàn.</p>';
        if (order.cancellation?.state === 'rejected' && order.status !== 'cancelled') {
            return `<p>Yêu cầu hủy bị từ chối: ${UI.escapeHtml(order.cancellation.reason)}</p>`;
        }
        if (!['pending', 'confirmed'].includes(order.status)) return '';
        return '<button class="btn btn-ghost btn-sm" type="button" id="request-cancel">Yêu cầu hủy và hoàn cọc</button>';
    }

    function renderReceipt(root, order, justPlaced = false) {
        const back = document.getElementById('checkout-back');
        const guest = order.isGuest ? { id: order.id, phone: order.phone } : null;
        const feedback = SketchShop.Feedback.list();
        back.href = guest ? 'checkout.html?lookup=1' : CONFIG.pageUrl('account.html#orders');
        back.textContent = guest ? 'Tra cứu đơn' : 'Đơn hàng';
        document.querySelector('.breadcrumb [aria-current]').textContent = 'Chi tiết đơn';
        root.innerHTML = `
            <section class="order-success-card">
                <img src="${CONFIG.assetUrl('assets/doodles/mascot.svg')}" alt="" width="88" style="margin:0 auto 10px;">
                <h1 tabindex="-1">${justPlaced ? 'Đặt hàng thành công!' : 'Thông tin đơn hàng'}</h1>
                <div class="order-id-pill" id="placed-order-id">${UI.escapeHtml(order.id)}</div>
                ${guest ? `
                    <button class="btn btn-secondary btn-sm" type="button" id="copy-order">Sao chép mã đơn</button>
                    <p class="guest-hint">Giữ mã đơn để tra cứu cùng số điện thoại trên trình duyệt này.</p>
                ` : ''}
                <div class="sketch-panel receipt-info">
                    <p><strong>Trạng thái:</strong> ${UI.getStatusInfo(order.status, order).label}</p>
                    <p><strong>Người nhận:</strong> ${UI.escapeHtml(order.customerName)} (${UI.escapeHtml(order.phone)})</p>
                    ${UI.deliveryInfo(order)}
                    ${order.note ? `<p><strong>Ghi chú:</strong> ${UI.escapeHtml(order.note)}</p>` : ''}
                    <p><strong>Thanh toán:</strong> ${UI.paymentLabel(order)}</p>
                    <p><strong>Tổng đơn:</strong> ${UI.formatVND(order.total)}</p>
                    <details class="receipt-lines">
                        <summary>Sản phẩm và tiến trình đơn</summary>
                        ${order.items.map(i => `<p>${UI.escapeHtml(i.name)} × ${i.quantity} · ${UI.formatVND(i.lineTotal)}</p>`).join('')}
                        <p>Giảm giá: ${UI.formatVND(order.discountAmount)} · Phí giao: ${UI.formatVND(order.shippingFee)}</p>
                        ${(Array.isArray(order.statusHistory) ? order.statusHistory : []).filter(h => h?.status).map(h =>
                            `<p>${UI.formatDateTime(h.at)} · ${UI.getStatusInfo(h.status, order).label}</p>`).join('')}
                    </details>
                </div>
                <div class="receipt-actions">
                    <a class="btn btn-accent" href="${back.getAttribute('href')}">${guest ? 'Tra cứu đơn khách' : 'Theo dõi đơn hàng'}</a>
                    <a class="btn btn-secondary" href="${CONFIG.pageUrl('shop.html')}">Tiếp tục mua sắm</a>
                </div>
                ${guest ? guestActions(order) : ''}
                ${SketchShop.Feedback.editor(order, null, feedback, guest)}
                ${guest && order.status === 'delivered' ? order.items.map(item =>
                    SketchShop.Feedback.editor(order, item, feedback, guest)).join('') : ''}
            </section>`;
        SketchShop.Feedback.wire(root, guest);
        root.querySelector('h1').focus();
        root.querySelector('#copy-order')?.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(order.id);
                UI.toast('Đã sao chép mã đơn.', 'success');
            } catch {
                global.getSelection().selectAllChildren(document.getElementById('placed-order-id'));
                UI.toast('Đã chọn mã. Hãy dùng lệnh Sao chép của thiết bị.', 'info');
            }
        });
        root.querySelector('#request-cancel')?.addEventListener('click', async () => {
            const ok = await UI.confirmModal({
                title: 'Gửi yêu cầu hủy đơn?',
                message: 'Cửa hàng sẽ kiểm tra và hoàn cọc mô phỏng khi duyệt hủy.',
                confirmText: 'Gửi yêu cầu', cancelText: 'Giữ đơn'
            });
            if (!ok) return;
            const orders = Storage.getOrders();
            const target = orders.find(o => o.id === guest.id);
            if (!target?.isGuest || target.userId !== null || target.phone !== guest.phone || target.cancellation
                || !['pending', 'confirmed'].includes(target.status)) {
                UI.toast('Đơn đã thay đổi. Hãy tra cứu lại.', 'warning');
                return;
            }
            target.cancellation = { state: 'pending', requestedAt: new Date().toISOString() };
            try {
                Storage.saveOrders(orders);
            } catch {
                UI.toast('Không lưu được yêu cầu, vui lòng kiểm tra dung lượng.', 'error');
                return;
            }
            renderReceipt(root, target);
        });
    }

    // Mua ngay chỉ nhận mã sách và số lượng; mọi giá trị tiền lấy từ danh mục.
    function checkoutSource(params) {
        if (!params.has('mode') && !params.has('productId') && !params.has('quantity')) {
            return Storage.getCart();
        }
        const productId = params.get('productId');
        const quantity = Number(params.get('quantity'));
        if (params.get('mode') !== 'BUY_NOW' || !productId || !Number.isSafeInteger(quantity) || quantity < 1
            || !/^\d+$/.test(params.get('quantity')) || ['mode', 'productId', 'quantity'].some(k => params.getAll(k).length !== 1)) return null;
        return { items: [{ productId, quantity }], couponCode: null };
    }

    function initCheckoutPage() {
        const root = document.getElementById('checkout-app');
        if (!root) return;
        const redirect = 'checkout.html' + global.location.search;
        const params = new URLSearchParams(global.location.search);
        if (params.has('lookup')) return renderLookup(root);
        const currentUser = Storage.getCurrentUser();
        const guest = !currentUser;
        if (!guest && !SketchShop.Auth.requireLogin(redirect)) return;
        const storedProfile = guest ? {} : Storage.getUserById(currentUser.id) || currentUser;
        if (params.has('orderId')) {
            if (guest) return renderLookup(root);
            const order = Storage.getOrderById(params.get('orderId'));
            if (order && !order.isGuest && order.userId === currentUser.id) renderReceipt(root, order);
            else root.textContent = 'Không tìm thấy đơn hàng của bạn.';
            return;
        }

        const buyNow = params.get('mode') === 'BUY_NOW';
        const source = checkoutSource(params);
        const summary = source && summarize(source);
        const productUrl = CONFIG.pageUrl(`product.html?id=${encodeURIComponent(params.get('productId') || '')}`);
        const backUrl = buyNow ? productUrl : CONFIG.pageUrl('cart.html');
        if (!summary || summary.dirty || !summary.items.length) {
            const empty = source?.items.length === 0;
            root.innerHTML = `
                <div class="empty-sketch-box">
                    <img src="${CONFIG.assetUrl('assets/doodles/book-doodle.svg')}" alt="" aria-hidden="true">
                    <h2>${empty ? 'Chưa có sản phẩm để thanh toán' : 'Sách hoặc số lượng không còn hợp lệ'}</h2>
                    <p>${empty ? 'Hãy chọn thêm giáo trình trước khi đặt hàng.' : 'Kiểm tra lại sản phẩm và tồn kho trước khi mua.'}</p>
                    <a class="btn btn-accent" href="${empty ? CONFIG.pageUrl('shop.html') : backUrl}">${empty ? 'Tới cửa hàng' : 'Chọn lại'}</a>
                </div>`;
            return;
        }
        const options = values => values.map(v => `<option>${UI.escapeHtml(v)}</option>`).join('');
        if (buyNow) {
            const back = document.getElementById('checkout-back');
            back.href = productUrl;
            back.textContent = 'Chi tiết sách';
        }

        root.innerHTML = `
            <div class="checkout-layout">
                <section class="sketch-panel" aria-labelledby="checkout-heading">
                    <h1 id="checkout-heading" style="margin-bottom:16px;">${buyNow ? 'Mua ngay' : 'Thanh toán'}</h1>
                    ${buyNow ? '<p class="buy-now-note">Đơn mua riêng · Giỏ hàng và mã ưu đãi trong giỏ không thay đổi.</p>' : ''}
                    ${guest ? `<p id="guest-checkout" class="guest-banner">
                        <strong>Mua không cần đăng nhập</strong> · Cọc ${CONFIG.DEPOSIT_PERCENT}% tổng đơn, trả phần còn lại khi nhận.
                        <a id="checkout-login" href="login.html?redirect=${encodeURIComponent(redirect)}">Đăng nhập để chọn cách thanh toán khác</a>
                    </p>` : ''}
                    <form id="checkout-form" class="auth-form" novalidate>
                        <div class="form-group">
                            <label class="field-label" for="ship-name">Họ và tên người nhận <span class="req-star">*</span></label>
                            <input class="field-input" maxlength="100" id="ship-name" name="name" type="text" autocomplete="name" required value="${UI.escapeHtml(storedProfile.name || '')}" aria-describedby="ship-name-error">
                            <p class="field-error" id="ship-name-error"></p>
                        </div>

                        <div class="form-group">
                            <label class="field-label" for="ship-phone">Số điện thoại liên hệ <span class="req-star">*</span></label>
                            <input class="field-input" maxlength="24" id="ship-phone" name="phone" type="tel" autocomplete="tel" required placeholder="09xxxxxxxx" value="${UI.escapeHtml(storedProfile.phone || '')}" aria-describedby="ship-phone-error">
                            <p class="field-error" id="ship-phone-error"></p>
                        </div>

                        <fieldset class="delivery-options">
                            <legend class="field-label">Cách nhận sách</legend>
                            <label class="payment-card">
                                <input type="radio" name="deliveryMethod" value="shipping" checked>
                                <strong>Giao tận nơi</strong>
                            </label>
                            <label class="payment-card">
                                <input type="radio" name="deliveryMethod" value="pickup">
                                <span><strong>Nhận tại trường</strong><br>Miễn phí · 0₫</span>
                            </label>
                        </fieldset>
                        <div class="auth-form" id="pickup-fields" hidden>
                            <div class="form-group">
                                <label class="field-label" for="pickup-point">Điểm nhận mẫu *</label>
                                <select class="field-select" id="pickup-point" disabled aria-describedby="pickup-point-error">
                                    <option value="">Chọn điểm nhận</option>${options(CONFIG.PICKUP_POINTS)}
                                </select>
                                <p class="field-error" id="pickup-point-error"></p>
                            </div>
                            <div class="form-group">
                                <label class="field-label" for="pickup-slot">Khung giờ mẫu *</label>
                                <select class="field-select" id="pickup-slot" disabled aria-describedby="pickup-slot-error">
                                    <option value="">Chọn khung giờ</option>${options(CONFIG.PICKUP_SLOTS)}
                                </select>
                                <p class="field-error" id="pickup-slot-error"></p>
                            </div>
                            <small>Đến theo khung giờ đã chọn sau khi đơn chuyển sang “Sẵn sàng nhận”. Mang theo mã nhận sách.</small>
                        </div>
                        <div class="form-group" id="shipping-fields">
                            <label class="field-label" for="ship-address">Địa chỉ giao hàng <span class="req-star">*</span></label>
                            <input class="field-input" maxlength="240" id="ship-address" name="address" type="text" autocomplete="street-address" required placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành..." value="${UI.escapeHtml(storedProfile.address || '')}" aria-describedby="ship-address-error">
                            <p class="field-error" id="ship-address-error"></p>
                        </div>

                        <div class="form-group">
                            <label class="field-label" for="ship-note">Ghi chú đơn hàng (tùy chọn)</label>
                            <textarea class="field-textarea" maxlength="400" id="ship-note" name="note" placeholder="Ví dụ: Giao giờ hành chính tại cổng 280 An Dương Vương..."></textarea>
                        </div>

                        <div class="form-group">
                            <span class="field-label">Phương thức thanh toán</span>
                            <div class="payment-cards">
                                <label class="payment-card" ${guest ? 'hidden' : ''}>
                                    <input type="radio" name="paymentMethod" value="cod" ${guest ? 'disabled' : 'checked'}>
                                    <div>
                                        <strong id="cod-label">Thanh toán khi nhận hàng (COD)</strong>
                                        <p>Kiểm tra sách trước khi thanh toán.</p>
                                    </div>
                                </label>
                                <label class="payment-card" ${guest ? 'hidden' : ''}>
                                    <input type="radio" name="paymentMethod" value="bank" ${guest ? 'disabled' : ''}>
                                    <div>
                                        <strong>Chuyển khoản toàn bộ</strong>
                                        <p>Mô phỏng thanh toán đủ. Không chuyển tiền thật.</p>
                                    </div>
                                </label>
                                <label class="payment-card" id="deposit-choice" hidden>
                                    <input type="radio" name="paymentMethod" value="deposit" ${guest ? 'checked' : 'disabled'}>
                                    <span><strong>Đặt cọc ${CONFIG.DEPOSIT_PERCENT}% (mô phỏng)</strong><br>${guest ? 'Bắt buộc với khách vãng lai. Không chuyển tiền thật.' : 'Trả phần còn lại khi nhận sách.'}</span>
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

                        <p class="field-error" id="checkout-error" role="alert"></p>
                        <button type="submit" class="btn btn-accent btn-block" id="btn-place-order">Xác nhận đặt hàng</button>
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
                        <div id="checkout-discount" class="summary-line" hidden>
                            <span>Mã ${UI.escapeHtml(summary.coupon?.code)}</span>
                            <span id="discount-amount"></span>
                        </div>
                        <div class="summary-line">
                            <span>Phí giao hàng</span>
                            <span id="checkout-shipping"></span>
                        </div>
                    </div>
                    <div class="summary-total" aria-live="polite">
                        <span>Tổng đơn</span><strong id="checkout-total"></strong>
                    </div>
                    <div id="pickup-payments" class="summary-lines" aria-live="polite" hidden></div>
                    <a class="btn btn-secondary btn-sm btn-block" id="cancel-checkout" href="${backUrl}">${buyNow ? 'Hủy mua ngay · Về chi tiết sách' : '← Quay lại chỉnh sửa giỏ hàng'}</a>
                </aside>
            </div>
        `;

        const form = document.getElementById('checkout-form');
        const nameInput = document.getElementById('ship-name');
        const phoneInput = document.getElementById('ship-phone');
        const addressInput = document.getElementById('ship-address');
        const point = document.getElementById('pickup-point');
        const slot = document.getElementById('pickup-slot');
        const error = document.getElementById('checkout-error');
        const submit = document.getElementById('btn-place-order');
        const deposit = form.querySelector('[value="deposit"]');
        const isPickup = () => form.elements.deliveryMethod.value === 'pickup';

        function refreshTotals() {
            const pickup = isPickup();
            addressInput.required = !pickup;
            addressInput.disabled = pickup;
            point.required = slot.required = pickup;
            point.disabled = slot.disabled = !pickup;
            deposit.disabled = !pickup && !guest;
            document.getElementById('shipping-fields').hidden = pickup;
            document.getElementById('pickup-fields').hidden = !pickup;
            document.getElementById('deposit-choice').hidden = deposit.disabled;
            if (deposit.disabled && deposit.checked) form.elements.paymentMethod.value = 'cod';
            const method = form.elements.paymentMethod.value;
            document.getElementById('bank-info-panel').hidden = method !== 'bank';
            document.getElementById('cod-label').textContent = pickup ? 'Thanh toán tại điểm nhận' : 'Thanh toán khi nhận hàng (COD)';
            const quote = priceOrder(summary.subtotal, summary.coupon, pickup);
            const paid = method === 'bank' ? quote.total : method === 'deposit' ? Math.max(1, Math.round(quote.total * CONFIG.DEPOSIT_PERCENT / 100)) : 0;
            document.getElementById('checkout-discount').hidden = !summary.coupon;
            document.getElementById('discount-amount').textContent = quote.discountAmount
                ? '-' + UI.formatVND(quote.discountAmount) : 'Không áp dụng khi phí giao bằng 0';
            document.getElementById('checkout-shipping').textContent = UI.formatVND(quote.shippingFee);
            document.getElementById('checkout-total').textContent = UI.formatVND(quote.total);
            const payments = document.getElementById('pickup-payments');
            payments.hidden = !pickup && !guest;
            payments.innerHTML = `<div class="summary-line"><span>Trả trước (mô phỏng)</span><strong>${UI.formatVND(paid)}</strong></div>
                <div class="summary-line"><span>Còn trả khi nhận</span><strong>${UI.formatVND(quote.total - paid)}</strong></div>`;
            submit.textContent = method === 'deposit' ? `${guest ? 'Tiếp tục cọc' : 'Xác nhận cọc'} ${UI.formatVND(paid)} (mô phỏng)`
                : `Xác nhận đặt hàng (${UI.formatVND(quote.total)})`;
            return { ...quote, paidAmount: paid };
        }

        refreshTotals();
        form.addEventListener('change', event => {
            if (event.target.type === 'radio') refreshTotals();
            Validate.clearFieldError(event.target);
        });
        form.addEventListener('input', event => Validate.clearFieldError(event.target));
        form.addEventListener('submit', event => {
            event.preventDefault();
            placeOrder();
        });

        function placeOrder(attempt = null) {
            if (submit.disabled) return;
            Validate.clearFormErrors(form);
            const pickup = isPickup();
            const fields = [
                [nameInput, Validate.validateName(nameInput.value)],
                [phoneInput, Validate.validatePhone(phoneInput.value)],
                [addressInput, !pickup && Validate.validateRequired(addressInput.value, 'địa chỉ giao hàng')],
                [point, pickup && !CONFIG.PICKUP_POINTS.includes(point.value) && 'Hãy chọn điểm nhận.'],
                [slot, pickup && !CONFIG.PICKUP_SLOTS.includes(slot.value) && 'Hãy chọn khung giờ.']
            ];
            const invalid = fields.filter(([, message]) => message);
            if (invalid.length) {
                invalid.forEach(([field, message]) => Validate.showFieldError(field, message));
                invalid[0][0].focus();
                return;
            }

            if (!['shipping', 'pickup'].includes(form.elements.deliveryMethod.value)) {
                error.textContent = 'Chọn cách nhận sách hợp lệ.';
                return;
            }
            if (!guest && !SketchShop.Auth.requireLogin(redirect)) return;
            if (Storage.getCurrentUser()?.id !== currentUser?.id) {
                error.textContent = 'Tài khoản đã thay đổi. Hãy tải lại trang trước khi thanh toán.';
                return;
            }
            const products = Storage.getProducts();
            const fresh = summarize(buyNow ? source : Storage.getCart(), products);
            const sameLines = fresh.items.length === summary.items.length && fresh.items.every((item, idx) => {
                const previous = summary.items[idx];
                return item.productId === previous.productId && item.quantity === previous.quantity
                    && item.unitPrice === previous.unitPrice && item.name === previous.name;
            });
            if (fresh.dirty || !sameLines || fresh.coupon?.code !== summary.coupon?.code) {
                error.textContent = 'Giỏ hàng, giá hoặc tồn kho đã thay đổi. Hãy quay lại kiểm tra trước khi đặt.';
                return;
            }
            const quote = refreshTotals();
            const paymentMethod = form.elements.paymentMethod.value;
            const methods = guest ? ['deposit'] : pickup ? ['bank', 'cod', 'deposit'] : ['bank', 'cod'];
            if (!methods.includes(paymentMethod)) {
                error.textContent = 'Vui lòng chọn phương thức thanh toán hợp lệ.';
                return;
            }
            if (guest) {
                const snapshot = JSON.stringify([nameInput.value, phoneInput.value, addressInput.value, pickup, point.value,
                    slot.value, document.getElementById('ship-note').value, quote]);
                if (!attempt) {
                    confirmGuestDeposit(quote, snapshot);
                    return;
                }
                if (Date.now() >= attempt.expires || attempt.snapshot !== snapshot) {
                    error.textContent = 'Phiên cọc đã hết hạn hoặc thông tin đã thay đổi. Hãy xác nhận lại.';
                    return;
                }
            }
            const now = new Date().toISOString();
            const order = {
                schemaVersion: 2,
                id: Storage.generateOrderId(),
                checkoutMode: buyNow ? 'BUY_NOW' : 'CART',
                userId: currentUser?.id ?? null,
                isGuest: guest,
                ...(paymentMethod === 'deposit' ? { depositAmount: quote.paidAmount } : {}),
                customerName: nameInput.value.trim(),
                customerEmail: currentUser?.email || '',
                phone: Validate.normalizePhone(phoneInput.value),
                address: pickup ? '' : addressInput.value.trim(),
                note: document.getElementById('ship-note').value.trim(),
                deliveryMethod: pickup ? 'pickup' : 'shipping',
                ...(pickup ? { pickupPoint: point.value, pickupSlot: slot.value, pickupCode: Storage.generatePickupCode() } : {}),
                paymentMethod,
                items: fresh.items.map(({ productId, name, unitPrice, quantity, lineTotal }) =>
                    ({ productId, name, unitPrice, quantity, lineTotal })),
                subtotal: fresh.subtotal,
                couponCode: fresh.coupon?.code || null,
                ...quote,
                status: 'pending',
                statusHistory: [{ status: 'pending', at: now }],
                createdAt: now
            };

            for (const item of fresh.items) {
                const product = item.product;
                if (product.stock < item.quantity) {
                    error.textContent = 'Tồn kho không đủ. Hãy chọn lại số lượng.';
                    return;
                }
                product.stock -= item.quantity;
                product.soldCount = (Number(product.soldCount) || 0) + item.quantity;
            }
            const keys = CONFIG.STORAGE_KEYS;
            const changes = {
                [keys.orders]: [order, ...Storage.getOrders()],
                [keys.products]: products
            };
            if (!buyNow) changes[keys.cart] = { items: [], couponCode: null };
            if (!guest && !pickup && currentUser.role !== 'admin' && !storedProfile.address) {
                const users = Storage.getUsers();
                const user = users.find(u => u.id === currentUser.id);
                if (user && !user.address) {
                    user.address = order.address;
                    changes[keys.users] = users;
                }
            }
            submit.disabled = true;
            try {
                Storage.saveBatch(changes);
            } catch {
                submit.disabled = false;
                error.textContent = 'Không thể lưu đơn. Hãy kiểm tra dung lượng trình duyệt và thử lại.';
                return;
            }
            UI.updateCartBadge(false);
            global.history.replaceState(null, '', guest ? '?lookup=1' : `?orderId=${encodeURIComponent(order.id)}`);
            renderReceipt(root, order, true);
        }

        function confirmGuestDeposit(quote, snapshot) {
            // ponytail: bản nháp chỉ ở bộ nhớ của hộp thoại; thanh toán thật cần xác nhận từ máy chủ.
            if (root.querySelector('.deposit-dialog')) return;
            const attempt = { snapshot, expires: Date.now() + 15 * 60 * 1000 };
            const dialog = document.createElement('dialog');
            dialog.className = 'sketch-panel deposit-dialog';
            dialog.setAttribute('aria-labelledby', 'deposit-title');
            dialog.innerHTML = `
                <form method="dialog" class="auth-form">
                    <h2 id="deposit-title">Xác nhận đặt cọc</h2>
                    <p>Chỉ mô phỏng, không chuyển tiền thật. Phiên cọc có hiệu lực 15 phút, tải lại sẽ hủy phiên.</p>
                    <div class="summary-lines">
                        <div class="summary-line"><span>Tổng đơn</span><strong>${UI.formatVND(quote.total)}</strong></div>
                        <div class="summary-line"><span>Cọc ${CONFIG.DEPOSIT_PERCENT}%</span><strong>${UI.formatVND(quote.paidAmount)}</strong></div>
                        <div class="summary-line"><span>Còn trả khi nhận</span><strong>${UI.formatVND(quote.total - quote.paidAmount)}</strong></div>
                    </div>
                    <button class="btn btn-accent" id="guest-pay-success" value="success">Mô phỏng cọc thành công</button>
                    <button class="btn btn-secondary" id="guest-pay-fail" value="fail">Mô phỏng cọc thất bại</button>
                    <button class="btn btn-ghost" id="guest-pay-cancel" value="cancel">Hủy, quay lại đơn</button>
                </form>`;
            root.appendChild(dialog);
            dialog.addEventListener('close', () => {
                dialog.remove();
                if (dialog.returnValue === 'success') placeOrder(attempt);
                else error.textContent = (dialog.returnValue === 'fail' ? 'Cọc thất bại.' : 'Đã hủy cọc.') + ' Chưa tạo đơn, giỏ hàng vẫn được giữ.';
            }, { once: true });
            dialog.showModal();
        }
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

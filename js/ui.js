// ui.js - Header, Footer, thẻ SP, Toast, Modal, Dark Mode, tìm kiếm
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});
    const { CONFIG, Storage } = SketchShop;
    const settings = CONFIG.IN_LAB ? global.sessionStorage : global.localStorage;

    // Định dạng tiền & ngày
    function formatVND(amount) {
        const num = Math.round(Number(amount) || 0);
        return num.toLocaleString('vi-VN') + '₫';
    }

    function formatDate(iso) {
        if (!iso) return '—';
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '—';
        return d.toLocaleDateString('vi-VN');
    }

    function formatDateTime(iso) {
        if (!iso) return '—';
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '—';
        return d.toLocaleString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Tìm kiếm không dấu & sửa 1 lỗi gõ
    function normalizeWords(text) {
        return String(text || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/\p{M}/gu, '')
            .replaceAll('đ', 'd')
            .match(/[a-z0-9]+/g) || [];
    }

    function oneEdit(a, b) {
        if (a.length > b.length) [a, b] = [b, a];
        let i = 0;
        while (i < a.length && a[i] === b[i]) i++;
        if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
        return a.slice(i + 1) === b.slice(i + 1)
            || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    }

    function rankWord(term, word) {
        if (word === term) return 0;
        if (word.startsWith(term)) return 1;
        if (term.length >= 3 && [-1, 0, 1].some(offset => {
            const len = term.length + offset;
            return len > 0 && word.length >= len && oneEdit(term, word.slice(0, len));
        })) {
            return 3;
        }
        return Infinity;
    }

    function scoreTextQuery(query, targetText) {
        const terms = normalizeWords(query);
        if (!terms.length) return 0;
        const targetWords = normalizeWords(targetText);
        if (!targetWords.length) return Infinity;
        return terms.reduce((total, term) => {
            const best = Math.min(...targetWords.map(w => rankWord(term, w)));
            return total + best;
        }, 0);
    }

    // Thông báo Toast
    function ensureToastContainer() {
        let box = document.getElementById('toast-container');
        if (!box) {
            box = document.createElement('div');
            box.id = 'toast-container';
            box.className = 'toast-container';
            box.setAttribute('aria-live', 'polite');
            box.setAttribute('aria-atomic', 'false');
            document.body.appendChild(box);
        }
        return box;
    }

    function toast(message, type = 'info', duration = 3400) {
        const container = ensureToastContainer();
        const el = document.createElement('div');
        el.className = `toast toast--${type}`;
        el.setAttribute('role', 'status');

        const msg = document.createElement('span');
        msg.className = 'toast-msg';
        msg.textContent = message;

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'toast-close';
        closeBtn.setAttribute('aria-label', 'Đóng thông báo');
        closeBtn.textContent = '✕';

        const remove = () => {
            if (el.parentNode) el.remove();
        };

        closeBtn.addEventListener('click', remove);
        el.append(msg, closeBtn);
        container.appendChild(el);

        if (duration > 0) {
            setTimeout(remove, duration);
        }
        return el;
    }

    // Hộp thoại Modal & xác nhận
    let activeBackdrop = null;
    let lastFocusedBeforeModal = null;

    function closeModal() {
        if (!activeBackdrop) return;
        document.removeEventListener('keydown', onModalEsc);
        activeBackdrop.remove();
        activeBackdrop = null;
        if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
            lastFocusedBeforeModal.focus();
        }
        lastFocusedBeforeModal = null;
    }

    function onModalEsc(event) {
        if (event.key === 'Escape') {
            closeModal();
        }
    }

    function openModal({ title = '', contentHtml = '', footerHtml = '', width = 560, onMount = null } = {}) {
        closeModal();
        lastFocusedBeforeModal = document.activeElement;

        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        backdrop.innerHTML = `
            <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-heading" style="width:min(100%, ${Number(width) || 560}px)">
                <div class="modal-header">
                    <h2 class="modal-title" id="modal-heading">${escapeHtml(title)}</h2>
                    <button type="button" class="modal-close" aria-label="Đóng hộp thoại">✕</button>
                </div>
                <div class="modal-body">${contentHtml}</div>
                ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
            </div>
        `;

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop || e.target.closest('.modal-close')) {
                closeModal();
            }
        });

        document.addEventListener('keydown', onModalEsc);
        document.body.appendChild(backdrop);
        activeBackdrop = backdrop;

        if (typeof onMount === 'function') {
            onMount(backdrop.querySelector('.modal-box'), closeModal);
        }

        const firstFocus = backdrop.querySelector('input, select, textarea, button.btn, .modal-close');
        if (firstFocus) firstFocus.focus();

        return backdrop;
    }

    function confirmModal({
        title = 'Xác nhận thao tác',
        message = 'Bạn có chắc chắn muốn thực hiện?',
        confirmText = 'Xác nhận',
        cancelText = 'Hủy',
        danger = false
    } = {}) {
        return new Promise((resolve) => {
            let settled = false;
            const settle = (val) => {
                if (settled) return;
                settled = true;
                closeModal();
                resolve(val);
            };

            const backdrop = openModal({
                title,
                width: 440,
                contentHtml: `<p>${escapeHtml(message)}</p>`,
                footerHtml: `
                    <button type="button" class="btn btn-secondary" data-modal-cancel>${escapeHtml(cancelText)}</button>
                    <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-modal-ok>${escapeHtml(confirmText)}</button>
                `,
                onMount: (box) => {
                    box.querySelector('[data-modal-cancel]').addEventListener('click', () => settle(false));
                    box.querySelector('[data-modal-ok]').addEventListener('click', () => settle(true));
                }
            });

            const observer = new MutationObserver(() => {
                if (!document.body.contains(backdrop) && !settled) {
                    settled = true;
                    observer.disconnect();
                    resolve(false);
                }
            });
            observer.observe(document.body, { childList: true });
        });
    }

    // Chế độ tối (Dark Mode)
    function applyTheme(theme) {
        const next = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        settings.setItem(CONFIG.STORAGE_KEYS.theme, next);
        document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
            const isDark = next === 'dark';
            btn.setAttribute('aria-pressed', String(isDark));
            btn.setAttribute('title', isDark ? 'Chuyển sang giấy sáng' : 'Chế độ Night Sketchbook');
            btn.innerHTML = isDark ? sunSvg() : moonSvg();
        });
    }

    function initTheme() {
        const saved = settings.getItem(CONFIG.STORAGE_KEYS.theme) || 'light';
        applyTheme(saved);
    }

    function toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        toast(next === 'dark' ? 'Đã bật chế độ Night Sketchbook' : 'Đã quay về giấy vẽ sáng', 'info', 2000);
    }

    function moonSvg() {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
    }

    function sunSvg() {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-15.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>`;
    }

    function getStatusInfo(statusKey, order) {
        if (statusKey === 'delivered' && order?.deliveryMethod === 'pickup') {
            return { key: 'delivered', label: 'Đã nhận sách', badgeClass: 'status--delivered' };
        }
        return CONFIG.ORDER_STATUSES.find(s => s.key === statusKey) || CONFIG.ORDER_STATUSES[0];
    }

    function paymentLabel(order) {
        if (order.paymentMethod === 'deposit') return 'Đặt cọc (mô phỏng)';
        if (order.paymentMethod === 'bank') return 'Chuyển khoản ngân hàng';
        return order.deliveryMethod === 'pickup' ? 'Thanh toán tại điểm nhận' : 'Thanh toán khi nhận hàng (COD)';
    }

    function pickupInfo(order) {
        if (order.deliveryMethod !== 'pickup') return '';
        const { paid, balance } = Storage.paymentSummary(order);
        return `<div class="pickup-ticket">
            <strong>Nhận tại trường · ${escapeHtml(order.pickupPoint)}</strong>
            <span>Khung giờ: ${escapeHtml(order.pickupSlot)}</span>
            ${order.status === 'cancelled' ? '<span>Đã hủy · Mã hết hiệu lực</span>' : `
                <span>Mã nhận sách: <strong class="pickup-code">${escapeHtml(order.pickupCode)}</strong></span>
                <span>Đã trả: ${formatVND(paid)} · Còn trả: <strong>${formatVND(balance)}</strong></span>
                ${order.status === 'delivered' && Number.isSafeInteger(order.collectedAtPickup)
                    ? `<span>Đã thu tại điểm nhận: ${formatVND(order.collectedAtPickup)}</span>` : ''}
            `}
        </div>`;
    }

    function deliveryInfo(order) {
        const { paid, balance } = Storage.paymentSummary(order);
        const address = `<p><strong>Địa chỉ:</strong> ${escapeHtml(order.address || '—')}</p>`;
        const amounts = order.isGuest && order.status !== 'cancelled' ? `
            <div class="pickup-ticket">
                <span>Đã trả: ${formatVND(paid)} · Còn trả: <strong>${formatVND(balance)}</strong></span>
                ${order.collectedAtDelivery ? `<span>Đã thu khi giao: ${formatVND(order.collectedAtDelivery)}</span>` : ''}
            </div>` : '';
        const refund = order.refundedAmount ? `<p>Đã hoàn (mô phỏng): <strong>${formatVND(order.refundedAmount)}</strong></p>` : '';
        return (pickupInfo(order) || address + amounts) + refund;
    }

    // Cập nhật số lượng giỏ hàng
    function updateCartBadge(animate = false) {
        const cart = Storage.getCart();
        const products = Storage.getProducts();
        const validIds = new Set(products.map(p => p.id));
        const totalQty = cart.items.reduce((sum, item) => {
            if (!validIds.has(item.productId)) return sum;
            return sum + Math.max(0, Number(item.quantity) || 0);
        }, 0);

        document.querySelectorAll('#header-cart-badge').forEach(badge => {
            badge.textContent = String(totalQty);
            badge.hidden = totalQty === 0;
            if (animate && totalQty > 0) {
                badge.classList.remove('pop');
                void badge.offsetWidth;
                badge.classList.add('pop');
            }
        });
    }

    // Render thẻ sản phẩm
    function renderProductCard(product, category, options = {}) {
        const effective = Storage.getEffectivePrice(product);
        const hasSale = product.salePrice && Number(product.salePrice) < Number(product.price);
        const discountPct = hasSale
            ? Math.round((1 - Number(product.salePrice) / Number(product.price)) * 100)
            : 0;
        const accent = category ? category.accent : '#E85D4A';
        const catName = category ? category.name : 'Học liệu';
        const outOfStock = (Number(product.stock) || 0) <= 0;
        const extraClass = options.extraClass ? ` ${options.extraClass}` : '';
        const tilt = options.tilt != null ? `--card-tilt:${options.tilt}deg;` : '';

        return `
            <article class="polaroid-card${extraClass}" style="--card-accent:${escapeHtml(accent)};${tilt}" data-product-id="${escapeHtml(product.id)}">
                <span class="washi-tape" aria-hidden="true"></span>
                ${hasSale ? `<span class="sale-sticker">-${discountPct}%</span>` : ''}
                <a class="polaroid-media" href="${CONFIG.pageUrl(`product.html?id=${encodeURIComponent(product.id)}`)}" aria-label="Xem chi tiết ${escapeHtml(product.name)}">
                    <img src="${escapeHtml(CONFIG.assetUrl(product.image))}" alt="${escapeHtml(product.name)}">
                </a>
                <span class="polaroid-cat">
                    <span class="cat-dot" aria-hidden="true"></span>
                    ${escapeHtml(catName)}
                </span>
                <h3 class="polaroid-title">
                    <a href="${CONFIG.pageUrl(`product.html?id=${encodeURIComponent(product.id)}`)}">${escapeHtml(product.name)}</a>
                </h3>
                <div class="polaroid-footer">
                    <div class="polaroid-prices">
                        <span class="price-current">${formatVND(effective)}</span>
                        ${hasSale ? `<span class="price-old">${formatVND(product.price)}</span>` : ''}
                        ${outOfStock ? `<span class="out-of-stock-tag">Hết hàng</span>` : ''}
                    </div>
                    <button type="button"
                            class="btn btn-sm ${outOfStock ? 'btn-secondary' : 'btn-primary'}"
                            data-add-cart="${escapeHtml(product.id)}"
                            ${outOfStock ? 'disabled' : ''}
                            aria-label="Thêm ${escapeHtml(product.name)} vào giỏ hàng">
                        ${outOfStock ? 'Hết' : '+ Giỏ'}
                    </button>
                </div>
            </article>
        `;
    }

    // Render Header & Footer
    function initials(name) {
        const parts = String(name || 'U').trim().split(/\s+/);
        return parts.length > 1
            ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
            : parts[0].slice(0, 2).toUpperCase();
    }

    function renderAccountBlock() {
        const user = Storage.getCurrentUser();
        if (!user) {
            return `
                <div class="account-guest-links">
                    <a class="btn btn-sm btn-secondary" href="${CONFIG.pageUrl('login.html')}">Đăng nhập</a>
                    <a class="btn btn-sm btn-accent btn-register-text" href="${CONFIG.pageUrl('register.html')}">Đăng ký</a>
                </div>
            `;
        }

        const adminLink = user.role === 'admin'
            ? `<a href="${CONFIG.pageUrl('admin.html')}">Trang quản trị</a>`
            : '';

        return `
            <details class="account-menu">
                <summary class="account-trigger" aria-label="Menu tài khoản ${escapeHtml(user.name)}">
                    <span class="user-avatar-chip" style="background:${escapeHtml(user.avatarColor || '#E85D4A')}">${escapeHtml(initials(user.name))}</span>
                    <span class="account-trigger-name">${escapeHtml(user.name)}</span>
                </summary>
                <nav class="account-dropdown" aria-label="Tùy chọn tài khoản">
                    <div class="account-dropdown-head">
                        <strong>${escapeHtml(user.name)}</strong>
                        <span>${escapeHtml(user.email)}</span>
                    </div>
                    <a href="${CONFIG.pageUrl('account.html')}">Tài khoản</a>
                    <a href="${CONFIG.pageUrl('account.html#orders')}">Đơn hàng</a>
                    ${adminLink}
                    <button type="button" class="logout-action" data-logout-btn>Đăng xuất</button>
                </nav>
            </details>
        `;
    }

    function renderHeader(activePage = '') {
        const host = document.getElementById('site-header');
        if (!host) return;

        host.className = 'site-header';
        host.innerHTML = `
            <div class="site-header-inner shell">
                <a class="brand-link" href="${CONFIG.pageUrl('index.html')}" aria-label="Tủ sách HCMUE – Trang chủ">
                    <span class="brand-logo-plate">
                        <img src="${CONFIG.assetUrl('assets/images/logo.png')}" alt="Logo Trường Đại học Sư phạm TP.HCM">
                    </span>
                </a>

                <button type="button" class="icon-btn mobile-menu-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Mở menu điều hướng">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                        <path d="M4 7h16M4 12h16M4 17h16"/>
                    </svg>
                </button>

                <nav class="header-nav" id="main-nav" aria-label="Điều hướng chính">
                    <a href="${CONFIG.pageUrl('index.html')}" ${activePage === 'home' ? 'aria-current="page"' : ''}>Trang chủ</a>
                    <a href="${CONFIG.pageUrl('shop.html')}" ${activePage === 'shop' ? 'aria-current="page"' : ''}>Cửa hàng</a>
                    <a href="${CONFIG.pageUrl('semester.html')}" ${activePage === 'semester' ? 'aria-current="page"' : ''}>Tủ sách học kỳ</a>
                    <a href="${CONFIG.pageUrl('checkout.html?lookup=1')}" ${activePage === 'checkout' && global.location.search === '?lookup=1' ? 'aria-current="page"' : ''}>Tra cứu đơn</a>
                </nav>

                <form class="header-search" role="search" aria-label="Tìm kiếm giáo trình và văn phòng phẩm">
                    <input type="text"
                           id="header-search-input"
                           autocomplete="off"
                           spellcheck="false"
                           role="combobox"
                           aria-autocomplete="list"
                           aria-controls="header-search-list"
                           aria-expanded="false"
                           aria-label="Tìm giáo trình, sổ tay..."
                           placeholder="Tìm giáo trình, sổ tay...">
                    <button type="submit" class="header-search-btn" aria-label="Tìm kiếm">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                            <circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>
                        </svg>
                    </button>
                    <div class="search-suggestions" hidden>
                        <ul id="header-search-list" role="listbox" aria-label="Gợi ý sản phẩm"></ul>
                        <p class="search-suggestions-empty" hidden>Không tìm thấy sản phẩm phù hợp.</p>
                    </div>
                </form>

                <div class="header-actions">
                    <button type="button" class="icon-btn theme-toggle" data-theme-toggle aria-pressed="false" aria-label="Đổi chế độ giấy sáng/tối"></button>
                    <a class="icon-btn" href="${CONFIG.pageUrl('cart.html')}" aria-label="Giỏ hàng" title="Giỏ hàng" ${activePage === 'cart' ? 'aria-current="page"' : ''}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="m2.05 2.05 1.1-.03a1 1 0 0 1 1 .82l2.69 14.34a1 1 0 0 0 .99.82H18"/>
                            <path d="M4.56 5H21a1 1 0 0 1 .98 1.2l-1.03 6.23A2 2 0 0 1 18.96 14H6.25"/>
                            <circle cx="18" cy="20" r="2"/><circle cx="8" cy="20" r="2"/>
                        </svg>
                        <span class="cart-badge" id="header-cart-badge" hidden>0</span>
                    </a>
                    ${renderAccountBlock()}
                </div>
            </div>
        `;

        const navBtn = host.querySelector('.mobile-menu-toggle');
        const nav = host.querySelector('#main-nav');
        if (navBtn && nav) {
            navBtn.addEventListener('click', () => {
                const open = nav.classList.toggle('is-open');
                navBtn.setAttribute('aria-expanded', String(open));
            });
        }

        host.querySelectorAll('[data-theme-toggle]').forEach(btn => {
            btn.addEventListener('click', toggleTheme);
        });
        applyTheme(settings.getItem(CONFIG.STORAGE_KEYS.theme) || 'light');

        const accountMenu = host.querySelector('.account-menu');
        if (accountMenu) {
            document.addEventListener('click', (e) => {
                if (accountMenu.open && !accountMenu.contains(e.target)) {
                    accountMenu.open = false;
                }
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && accountMenu.open) {
                    accountMenu.open = false;
                    accountMenu.querySelector('summary')?.focus();
                }
            });
        }

        host.querySelectorAll('[data-logout-btn]').forEach(btn => {
            btn.addEventListener('click', () => {
                if (SketchShop.Auth) {
                    SketchShop.Auth.logout('index.html');
                }
            });
        });

        wireHeaderSearch(host);
        updateCartBadge(false);
    }

    function wireHeaderSearch(host) {
        const form = host.querySelector('.header-search');
        const input = host.querySelector('#header-search-input');
        const panel = host.querySelector('.search-suggestions');
        const list = host.querySelector('#header-search-list');
        const emptyMsg = host.querySelector('.search-suggestions-empty');
        if (!form || !input || !panel || !list) return;

        let activeIndex = -1;
        let matches = [];

        function closePanel() {
            panel.hidden = true;
            input.setAttribute('aria-expanded', 'false');
            activeIndex = -1;
            input.removeAttribute('aria-activedescendant');
        }

        function setActive(idx) {
            const prev = list.children[activeIndex];
            if (prev) prev.setAttribute('aria-selected', 'false');
            activeIndex = idx;
            if (idx < 0 || !list.children[idx]) {
                input.removeAttribute('aria-activedescendant');
                return;
            }
            const opt = list.children[idx];
            opt.setAttribute('aria-selected', 'true');
            input.setAttribute('aria-activedescendant', opt.id);
        }

        function updateSuggestions() {
            const q = input.value.trim();
            if (!q) {
                closePanel();
                return;
            }
            const products = Storage.getProducts();
            const cats = Storage.getCategories();
            const catMap = Object.fromEntries(cats.map(c => [c.id, c.name]));

            matches = products
                .map(p => ({
                    product: p,
                    score: scoreTextQuery(q, `${p.name} ${catMap[p.categoryId] || ''} ${p.author || ''}`)
                }))
                .filter(item => item.score < Infinity)
                .sort((a, b) => a.score - b.score)
                .slice(0, 5)
                .map(item => item.product);

            list.replaceChildren(...matches.map((p, idx) => {
                const li = document.createElement('li');
                li.id = `header-suggest-${idx}`;
                li.setAttribute('role', 'option');
                li.setAttribute('aria-selected', 'false');

                const nameSpan = document.createElement('span');
                nameSpan.textContent = p.name;

                const priceSpan = document.createElement('span');
                priceSpan.className = 'search-suggestions-price';
                priceSpan.textContent = formatVND(Storage.getEffectivePrice(p));

                li.append(nameSpan, priceSpan);
                li.addEventListener('mousedown', (e) => e.preventDefault());
                li.addEventListener('click', () => {
                    window.location.href = CONFIG.pageUrl(`product.html?id=${encodeURIComponent(p.id)}`);
                });
                return li;
            }));

            list.hidden = matches.length === 0;
            emptyMsg.hidden = matches.length > 0;
            panel.hidden = false;
            input.setAttribute('aria-expanded', String(matches.length > 0));
            activeIndex = -1;
        }

        input.addEventListener('input', updateSuggestions);
        input.addEventListener('focus', () => {
            if (input.value.trim()) updateSuggestions();
        });

        input.addEventListener('keydown', (e) => {
            if (e.isComposing) return;
            if (e.key === 'Escape' && !panel.hidden) {
                e.preventDefault();
                closePanel();
            } else if (e.key === 'ArrowDown' && matches.length) {
                e.preventDefault();
                setActive(activeIndex >= matches.length - 1 ? 0 : activeIndex + 1);
            } else if (e.key === 'ArrowUp' && matches.length) {
                e.preventDefault();
                setActive(activeIndex <= 0 ? matches.length - 1 : activeIndex - 1);
            } else if (e.key === 'Enter' && activeIndex >= 0 && matches[activeIndex]) {
                e.preventDefault();
                window.location.href = CONFIG.pageUrl(`product.html?id=${encodeURIComponent(matches[activeIndex].id)}`);
            }
        });

        form.addEventListener('focusout', (e) => {
            if (!form.contains(e.relatedTarget)) closePanel();
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const q = input.value.trim();
            closePanel();
            window.location.href = CONFIG.pageUrl(q ? `shop.html?q=${encodeURIComponent(q)}` : 'shop.html');
        });
    }

    function renderFooter() {
        const host = document.getElementById('site-footer');
        if (!host) return;

        host.className = 'site-footer';
        host.innerHTML = `
            <div class="footer-grid shell">
                <div>
                    <div class="footer-logos">
                        <span class="footer-logo-plate">
                            <img src="${CONFIG.assetUrl('assets/images/logo-footer.png')}" alt="Trường Đại học Sư phạm TP.HCM">
                            <img src="${CONFIG.assetUrl('assets/images/fitlogo.png')}" alt="Khoa Công nghệ Thông tin">
                        </span>
                    </div>
                    <p>Tủ sách HCMUE — Sổ tay học liệu &amp; giáo trình giảng đường. Dự án của sinh viên Khoa Công nghệ Thông tin, Trường Đại học Sư phạm TP.HCM.</p>
                    <nav class="footer-links" aria-label="Liên kết nhanh">
                        <a href="${CONFIG.pageUrl('index.html')}">Trang chủ</a>
                        <a href="${CONFIG.pageUrl('shop.html')}">Cửa hàng</a>
                        <a href="${CONFIG.pageUrl('cart.html')}">Giỏ hàng</a>
                        <a href="${CONFIG.pageUrl('account.html')}">Tài khoản</a>
                        <a href="${CONFIG.pageUrl('login.html')}">Đăng nhập</a>
                        <a href="${CONFIG.pageUrl('semester.html')}">Tủ sách học kỳ</a>
                        <a href="${CONFIG.pageUrl('checkout.html?lookup=1')}">Tra cứu đơn khách</a>
                        ${CONFIG.IN_LAB ? '' : `<a href="${CONFIG.pageUrl('thuyet-trinh.html')}">Thuyết trình</a>`}
                        <a href="${CONFIG.pageUrl('policies.html#terms')}">Điều khoản</a>
                        <a href="${CONFIG.pageUrl('policies.html#privacy')}">Chính sách bảo mật</a>
                    </nav>
                </div>
                <details class="footer-team-details">
                    <summary>Thông tin nhóm thực hiện</summary>
                    <p>
                        Thành viên thực hiện dự án:<br>
                        1. Bùi Nhật Anh – MSSV: 52.01.103.003<br>
                        2. Nguyễn Hồng Lãm – MSSV: 52.01.103.047<br>
                        3. Nguyễn Trương Hoàng Thành – MSSV: 52.01.103.076<br>
                        4. Trương Anh Tài – MSSV: 52.01.103.074<br>
                        5. Hồ Đặng Long Vũ – MSSV: 52.01.103.100
                    </p>
                </details>
            </div>
        `;
    }

    // Bắt sự kiện "+ Giỏ" toàn trang
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-add-cart]');
        if (!btn || btn.disabled) return;
        const productId = btn.dataset.addCart;
        if (SketchShop.Cart && productId) {
            SketchShop.Cart.addToCart(productId, 1);
        }
    });

    window.addEventListener('storage', (e) => {
        if (e.key === CONFIG.STORAGE_KEYS.cart || e.key === CONFIG.STORAGE_KEYS.products) {
            updateCartBadge(false);
        }
    });

    // Chỉ trong khung thực hành. Giữ nguyên nút, listener, mã sản phẩm và quyền thao tác.
    if (CONFIG.IN_LAB) {
        const send = data => global.parent.postMessage(data, global.origin === 'null' ? '*' : global.origin);
        let button;
        let original;
        const restore = () => {
            if (!button?.isConnected) return;
            button.textContent = original.text;
            button.className = original.classes;
            if (original.style === null) button.removeAttribute('style');
            else button.setAttribute('style', original.style);
        };
        const highlight = () => {
            button.style.outline = '3px dashed #1572bc';
            button.style.outlineOffset = '3px';
        };
        global.addEventListener('message', event => {
            if (event.source !== global.parent || event.origin !== global.origin) return;
            const data = event.data;
            if (data?.lab === 'restore') return restore();
            if (data?.lab === 'control') {
                restore();
                const selectors = [
                    '#btn-buy-now', '#btn-place-order', '#apply-suggestion', '#add-semester', '[data-add-cart]',
                    'form button.btn[type="submit"]', '#lookup-form button', '#btn-view-all-orders', 'main button.btn'
                ];
                button = selectors.map(s => document.querySelector(s + ':enabled')).find(b =>
                    b?.offsetWidth && !b.children.length && b.textContent.trim());
                if (!button) return send({ lab: 'control', html: '' });
                original = { text: button.textContent, classes: button.className, style: button.getAttribute('style') };
                const radius = getComputedStyle(button).borderRadius;
                highlight();
                button.scrollIntoView({ block: 'nearest', behavior: 'instant' });
                send({ lab: 'control', html: `<button class="${original.classes}"\n        style="border-radius: ${radius};">\n    ${escapeHtml(original.text.trim())}\n</button>` });
            }
            if (data?.lab !== 'appearance' || !button?.isConnected) return;
            if (typeof data.label !== 'string' || !data.label.trim() || data.label.length > 80
                || !/^btn( btn-(?:primary|secondary|accent|sm|block|ghost|danger))*$/.test(data.classes)) return;
            restore();
            highlight();
            button.textContent = data.label;
            button.className = data.classes;
            for (const key of ['color', 'backgroundColor', 'borderColor', 'borderRadius', 'fontWeight']) {
                if (typeof data[key] === 'string' && data[key]) button.style[key] = data[key];
            }
        });
        global.addEventListener('keydown', event => {
            if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.isComposing
                || event.target.closest('input, select, textarea, [contenteditable], dialog, [role="dialog"]')) return;
            if (!['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'c', 'n'].includes(event.key)) return;
            event.preventDefault();
            send({ lab: 'key', key: event.key, shift: event.shiftKey });
        });
    }

    // Tự render Header/Footer khi tải trang
    document.addEventListener('DOMContentLoaded', () => {
        const page = document.body?.dataset?.page || '';
        if (CONFIG.IN_LAB) {
            document.getElementById('btn-presentation')?.remove();
            document.querySelectorAll('.auth-policies a').forEach(link => link.removeAttribute('target'));
        }
        initTheme();
        if (page !== 'admin') {
            if (document.getElementById('site-header')) renderHeader(page);
            if (document.getElementById('site-footer')) renderFooter();
        }
    });

    SketchShop.UI = {
        formatVND,
        formatDate,
        formatDateTime,
        escapeHtml,
        normalizeWords,
        scoreTextQuery,
        toast,
        openModal,
        closeModal,
        confirmModal,
        initTheme,
        toggleTheme,
        getStatusInfo,
        paymentLabel,
        pickupInfo,
        deliveryInfo,
        updateCartBadge,
        renderProductCard,
        renderHeader,
        renderFooter
    };
})(window);

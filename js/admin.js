/* ==========================================================================
   ADMIN.JS — Logic Trang Quản trị Tủ sách HCMUE
   Quản lý: Tổng quan + Biểu đồ SVG 7 ngày, Sản phẩm, Danh mục, Đơn hàng, Người dùng
   ========================================================================== */
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});
    const { CONFIG, Storage, Validate, UI, Auth } = SketchShop;

    const DEFAULT_PRODUCT_IMAGE = 'assets/images/placeholders/prd-04.svg';
    const GOUACHE_PRESETS = ['#E85D4A', '#1E8A7A', '#D98A1C', '#2F64B8', '#C44569'];

    const TAB_META = {
        dashboard: { title: 'Tổng quan', subtitle: 'Theo dõi doanh thu, đơn hàng mới nhất và trạng thái cửa hàng.' },
        products: { title: 'Quản lý sản phẩm', subtitle: 'Thêm mới, chỉnh sửa giá, tồn kho và cấu hình Mind Map.' },
        categories: { title: 'Quản lý danh mục', subtitle: 'Thiết lập tên, màu nhấn gouache và mô tả từng nhóm học liệu.' },
        orders: { title: 'Quản lý đơn hàng', subtitle: 'Cập nhật trạng thái giao hàng đồng bộ ngay với tài khoản sinh viên.' },
        users: { title: 'Quản lý người dùng', subtitle: 'Tra cứu thông tin khách hàng, lịch sử mua và trạng thái tài khoản.' }
    };

    const state = {
        tab: 'dashboard',
        productQuery: '',
        productCategory: 'all',
        orderStatus: 'all',
        orderQuery: '',
        userQuery: ''
    };

    // ---------- TIỆN ÍCH CHUNG ----------
    function normalizeText(value) {
        return String(value || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/\p{M}/gu, '')
            .replaceAll('đ', 'd')
            .trim();
    }

    function matchesSearch(query, fields) {
        const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
        if (!tokens.length) return true;
        const haystack = normalizeText(fields.filter(Boolean).join(' '));
        return tokens.every(token => haystack.includes(token));
    }

    function toSlug(text) {
        return normalizeText(text)
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'item';
    }

    function getInitials(name) {
        const parts = String(name || 'AD').trim().split(/\s+/).filter(Boolean);
        if (parts.length > 1) {
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        }
        return (parts[0] || 'AD').slice(0, 2).toUpperCase();
    }

    function toLocalDateKey(dateInput) {
        const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
        if (Number.isNaN(d.getTime())) return '';
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function formatShortDay(dateObj) {
        const d = String(dateObj.getDate()).padStart(2, '0');
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        return `${d}/${m}`;
    }

    function attachImageFallbacks(root) {
        if (!root) return;
        root.querySelectorAll('img[data-fallback-img]').forEach(img => {
            img.addEventListener('error', () => {
                if (img.dataset.fallbackApplied === '1') return;
                img.dataset.fallbackApplied = '1';
                img.src = DEFAULT_PRODUCT_IMAGE;
            });
        });
    }

    function updateSidebarCounts() {
        const setCount = (id, count) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(count);
        };
        setCount('nav-count-products', Storage.getProducts().length);
        setCount('nav-count-categories', Storage.getCategories().length);
        setCount('nav-count-orders', Storage.getOrders().length);
        setCount('nav-count-users', Storage.getUsers().length);
    }

    function closeMobileDrawer() {
        const sidebar = document.getElementById('admin-sidebar');
        const backdrop = document.getElementById('admin-drawer-backdrop');
        const toggleBtn = document.getElementById('btn-mobile-drawer');
        if (sidebar) sidebar.classList.remove('is-open');
        if (backdrop) backdrop.hidden = true;
        if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
    }

    function openMobileDrawer() {
        const sidebar = document.getElementById('admin-sidebar');
        const backdrop = document.getElementById('admin-drawer-backdrop');
        const toggleBtn = document.getElementById('btn-mobile-drawer');
        if (sidebar) sidebar.classList.add('is-open');
        if (backdrop) backdrop.hidden = false;
        if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
        document.getElementById('btn-drawer-close')?.focus();
    }

    function switchTab(nextTab) {
        if (!TAB_META[nextTab]) nextTab = 'dashboard';
        state.tab = nextTab;

        document.querySelectorAll('[data-admin-tab]').forEach(btn => {
            const active = btn.dataset.adminTab === nextTab;
            btn.classList.toggle('is-active', active);
            if (active) {
                btn.setAttribute('aria-current', 'page');
            } else {
                btn.removeAttribute('aria-current');
            }
        });

        const titleEl = document.getElementById('admin-page-title');
        if (titleEl) titleEl.textContent = TAB_META[nextTab].title;

        closeMobileDrawer();
        if (window.location.hash !== `#${nextTab}`) {
            window.history.replaceState(null, '', `#${nextTab}`);
        }
        renderActiveView();
    }

    // ---------- 1. DASHBOARD + BIỂU ĐỒ SVG 7 NGÀY ----------
    function buildLast7DaysRevenue(orders) {
        const buckets = [];
        const bucketMap = new Map();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let offset = 6; offset >= 0; offset--) {
            const d = new Date(today);
            d.setDate(today.getDate() - offset);
            const key = toLocalDateKey(d);
            const item = {
                key,
                shortLabel: formatShortDay(d),
                fullDate: d.toLocaleDateString('vi-VN'),
                isToday: offset === 0,
                revenue: 0,
                orderCount: 0
            };
            buckets.push(item);
            bucketMap.set(key, item);
        }

        for (const order of orders) {
            if (!order || order.status === 'cancelled') continue;
            const key = toLocalDateKey(order.createdAt);
            const target = bucketMap.get(key);
            if (target) {
                target.revenue += Number(order.total) || 0;
                target.orderCount += 1;
            }
        }
        return buckets;
    }

    function computeNiceChartMax(maxVal) {
        if (maxVal <= 0) return 200000;
        const rawStep = maxVal / 4;
        const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
        const normalized = rawStep / magnitude;
        const factors = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
        const factor = factors.find(f => f >= normalized) || 10;
        return Math.ceil(factor * magnitude * 4);
    }

    function renderRevenueSvgChart(days) {
        const width = 720;
        const height = 310;
        const padLeft = 92;
        const padRight = 24;
        const padTop = 36;
        const padBottom = 52;
        const plotW = width - padLeft - padRight;
        const plotH = height - padTop - padBottom;
        const yBase = padTop + plotH;

        const maxRev = Math.max(0, ...days.map(d => d.revenue));
        const niceMax = computeNiceChartMax(maxRev);
        const palette = [
            'var(--cat-1)',
            'var(--cat-2)',
            'var(--cat-3)',
            'var(--cat-4)',
            'var(--cat-5)',
            'var(--cat-2)',
            'var(--cat-1)'
        ];

        // 4 khoảng chia ngang (5 vạch từ 0 -> niceMax)
        const gridLines = [];
        for (let i = 0; i <= 4; i++) {
            const ratio = i / 4;
            const val = Math.round(niceMax * ratio);
            const y = Math.round(yBase - plotH * ratio);
            gridLines.push(`
                <g>
                    ${i > 0 ? `<line class="chart-grid-line" x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" />` : ''}
                    <text class="chart-tick-label" x="${padLeft - 10}" y="${y + 4}" text-anchor="end">${UI.escapeHtml(UI.formatVND(val))}</text>
                </g>
            `);
        }

        const slotW = plotW / days.length;
        const barW = 42;

        const barsSvg = days.map((day, idx) => {
            const cx = padLeft + slotW * idx + slotW / 2;
            const bx = Math.round(cx - barW / 2);
            const rawH = day.revenue > 0 ? Math.round((day.revenue / niceMax) * plotH) : 0;
            const barH = day.revenue > 0 ? Math.max(5, rawH) : 0;
            const by = yBase - barH;
            const r = Math.min(8, Math.floor(barH / 2), Math.floor(barW / 2));
            const color = palette[idx % palette.length];

            let barShape = '';
            let shadowShape = '';
            if (barH > 0) {
                barShape = `
                    <path class="chart-bar-shape"
                          fill="${color}"
                          d="M ${bx} ${yBase} L ${bx} ${by + r} Q ${bx} ${by} ${bx + r} ${by} L ${bx + barW - r} ${by} Q ${bx + barW} ${by} ${bx + barW} ${by + r} L ${bx + barW} ${yBase} Z" />
                `;
                if (barH > 7) {
                    shadowShape = `
                        <path class="chart-bar-shadow"
                              d="M ${bx + 4} ${yBase} L ${bx + 4} ${by + 4 + r} Q ${bx + 4} ${by + 4} ${bx + 4 + r} ${by + 4} L ${bx + barW + 3 - r} ${by + 4} Q ${bx + barW + 3} ${by + 4} ${bx + barW + 3} ${by + 4 + r} L ${bx + barW + 3} ${yBase} Z" />
                    `;
                }
            }

            const valueY = barH > 0 ? Math.max(16, by - 8) : yBase - 8;
            const valueText = day.revenue > 0 ? UI.formatVND(day.revenue) : '0₫';
            const leftPct = ((cx / width) * 100).toFixed(2);
            const topPct = (((barH > 0 ? by : yBase) / height) * 100).toFixed(2);

            return `
                <g class="chart-bar-group"
                   tabindex="0"
                   role="listitem"
                   aria-label="Ngày ${UI.escapeHtml(day.fullDate)}: ${UI.escapeHtml(UI.formatVND(day.revenue))} (${day.orderCount} đơn)"
                   data-chart-idx="${idx}"
                   data-tip-date="${UI.escapeHtml(day.fullDate)}${day.isToday ? ' (Hôm nay)' : ''}"
                   data-tip-rev="${UI.escapeHtml(UI.formatVND(day.revenue))}"
                   data-tip-orders="${day.orderCount} đơn hợp lệ"
                   data-tip-left="${leftPct}"
                   data-tip-top="${topPct}">
                    <rect class="chart-bar-hit" x="${Math.round(padLeft + slotW * idx + 4)}" y="${padTop}" width="${Math.round(slotW - 8)}" height="${plotH}" rx="6" fill="transparent" />
                    ${shadowShape}
                    ${barShape}
                    <text class="chart-bar-value ${day.revenue === 0 ? 'is-zero' : ''}" x="${cx.toFixed(1)}" y="${valueY}" text-anchor="middle">${UI.escapeHtml(valueText)}</text>
                    <text class="chart-day-label ${day.isToday ? 'is-today' : ''}" x="${cx.toFixed(1)}" y="${yBase + 22}" text-anchor="middle">${UI.escapeHtml(day.shortLabel)}</text>
                    ${day.isToday ? `<text class="chart-day-label is-today" x="${cx.toFixed(1)}" y="${yBase + 38}" text-anchor="middle" style="font-size:10px;">Hôm nay</text>` : ''}
                </g>
            `;
        }).join('');

        return `
            <div class="revenue-chart-wrap" id="revenue-chart-wrap">
                <svg class="revenue-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Biểu đồ cột doanh thu 7 ngày gần nhất">
                    ${gridLines.join('')}
                    <line class="chart-axis-line" x1="${padLeft}" y1="${padTop}" x2="${padLeft}" y2="${yBase}" />
                    <line class="chart-axis-line" x1="${padLeft}" y1="${yBase}" x2="${width - padRight}" y2="${yBase}" />
                    <g role="list" aria-label="Doanh thu từng ngày trong 7 ngày qua">
                        ${barsSvg}
                    </g>
                </svg>
                <div class="chart-tooltip" id="revenue-chart-tooltip" hidden role="status"></div>
            </div>
        `;
    }

    function wireChartTooltip(container) {
        const wrap = container.querySelector('#revenue-chart-wrap');
        const tip = container.querySelector('#revenue-chart-tooltip');
        if (!wrap || !tip) return;

        const show = (group) => {
            const date = group.dataset.tipDate || '';
            const rev = group.dataset.tipRev || '';
            const orders = group.dataset.tipOrders || '';
            const left = group.dataset.tipLeft || '50';
            const top = group.dataset.tipTop || '50';

            tip.innerHTML = `
                <div>${UI.escapeHtml(date)}</div>
                <strong>${UI.escapeHtml(rev)}</strong>
                <span style="color:var(--ink-muted);">${UI.escapeHtml(orders)}</span>
            `;
            tip.style.left = `${left}%`;
            tip.style.top = `${top}%`;
            tip.hidden = false;
        };

        const hide = () => {
            tip.hidden = true;
        };

        wrap.querySelectorAll('.chart-bar-group').forEach(group => {
            group.addEventListener('mouseenter', () => show(group));
            group.addEventListener('focus', () => show(group));
            group.addEventListener('mouseleave', hide);
            group.addEventListener('blur', hide);
        });
    }

    function renderDashboard(view) {
        const orders = Storage.getOrders();
        const products = Storage.getProducts();
        const users = Storage.getUsers();

        const validOrders = orders.filter(o => o.status !== 'cancelled');
        const totalRevenue = validOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
        const pendingCount = orders.filter(o => o.status === 'pending').length;
        const activeUsers = users.filter(u => !u.locked).length;
        const lowStockCount = products.filter(p => (Number(p.stock) || 0) <= 5).length;

        const days = buildLast7DaysRevenue(orders);
        const weekRevenue = days.reduce((s, d) => s + d.revenue, 0);
        const recentOrders = orders.slice(0, 5);

        view.innerHTML = `
            <section aria-label="Chỉ số tổng quan">
                <div class="kpi-sticky-grid">
                    <article class="kpi-sticky">
                        <span class="kpi-tape" aria-hidden="true"></span>
                        <div class="kpi-head">
                            <span class="kpi-label">Tổng doanh thu</span>
                            <span class="kpi-icon-dot" aria-hidden="true">₫</span>
                        </div>
                        <p class="kpi-value" id="kpi-revenue">${UI.escapeHtml(UI.formatVND(totalRevenue))}</p>
                        <p class="kpi-sub">Tính trên ${validOrders.length} đơn hợp lệ</p>
                    </article>

                    <article class="kpi-sticky">
                        <span class="kpi-tape" aria-hidden="true"></span>
                        <div class="kpi-head">
                            <span class="kpi-label">Đơn hàng</span>
                            <span class="kpi-icon-dot" aria-hidden="true">#</span>
                        </div>
                        <p class="kpi-value" id="kpi-orders">${orders.length}</p>
                        <p class="kpi-sub">${pendingCount} đơn chờ xác nhận</p>
                    </article>

                    <article class="kpi-sticky">
                        <span class="kpi-tape" aria-hidden="true"></span>
                        <div class="kpi-head">
                            <span class="kpi-label">Người dùng</span>
                            <span class="kpi-icon-dot" aria-hidden="true">U</span>
                        </div>
                        <p class="kpi-value" id="kpi-users">${users.length}</p>
                        <p class="kpi-sub">${activeUsers} tài khoản hoạt động</p>
                    </article>

                    <article class="kpi-sticky">
                        <span class="kpi-tape" aria-hidden="true"></span>
                        <div class="kpi-head">
                            <span class="kpi-label">Sản phẩm</span>
                            <span class="kpi-icon-dot" aria-hidden="true">S</span>
                        </div>
                        <p class="kpi-value" id="kpi-products">${products.length}</p>
                        <p class="kpi-sub">${lowStockCount > 0 ? `${lowStockCount} sản phẩm sắp hết` : 'Tồn kho ổn định'}</p>
                    </article>
                </div>
            </section>

            <section class="sketch-panel chart-panel" aria-labelledby="chart-heading">
                <div class="chart-panel-head">
                    <div>
                        <h2 id="chart-heading">Biểu đồ doanh thu 7 ngày gần nhất</h2>
                        <p class="chart-panel-sub">Thống kê theo ngày đặt hàng (không tính đơn đã hủy). Di chuột hoặc Tab vào cột để xem chi tiết.</p>
                    </div>
                    <div class="chart-total-pill">
                        <span>Tổng 7 ngày:</span>
                        <strong>${UI.escapeHtml(UI.formatVND(weekRevenue))}</strong>
                    </div>
                </div>
                ${renderRevenueSvgChart(days)}
            </section>

            <section class="sketch-panel" aria-labelledby="recent-orders-heading">
                <div class="sketch-panel-head">
                    <div>
                        <h2 id="recent-orders-heading">5 đơn hàng mới nhất</h2>
                        <p class="admin-section-sub">Nhấn "Chi tiết" để xem thông tin giao hàng và danh sách sách đã đặt.</p>
                    </div>
                    <button type="button" class="btn btn-secondary btn-sm" id="btn-view-all-orders">Xem tất cả đơn hàng →</button>
                </div>

                ${recentOrders.length === 0 ? `
                    <div class="empty-sketch-box">
                        <p>Chưa có đơn hàng nào trong hệ thống.</p>
                    </div>
                ` : `
                    <div class="admin-table-wrap">
                        <table class="admin-table">
                            <thead>
                                <tr>
                                    <th>Mã đơn</th>
                                    <th>Khách hàng</th>
                                    <th>Ngày đặt</th>
                                    <th>Tổng tiền</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${recentOrders.map(order => {
                                    const st = UI.getStatusInfo(order.status);
                                    return `
                                        <tr>
                                            <td><strong>#${UI.escapeHtml(order.id)}</strong></td>
                                            <td>
                                                <div class="admin-cell-title">${UI.escapeHtml(order.customerName)}</div>
                                                <div class="admin-cell-meta">${UI.escapeHtml(order.phone || order.customerEmail || '')}</div>
                                            </td>
                                            <td>${UI.escapeHtml(UI.formatDateTime(order.createdAt))}</td>
                                            <td><strong class="price-num" style="color:var(--cat-1);">${UI.escapeHtml(UI.formatVND(order.total))}</strong></td>
                                            <td><span class="status-badge ${UI.escapeHtml(st.badgeClass)}">${UI.escapeHtml(st.label)}</span></td>
                                            <td>
                                                <button type="button" class="btn btn-sm btn-secondary" data-order-detail="${UI.escapeHtml(order.id)}">Chi tiết</button>
                                            </td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                `}
            </section>
        `;

        wireChartTooltip(view);

        view.querySelector('#btn-view-all-orders')?.addEventListener('click', () => {
            switchTab('orders');
        });

        view.querySelectorAll('[data-order-detail]').forEach(btn => {
            btn.addEventListener('click', () => openOrderDetailModal(btn.dataset.orderDetail));
        });
    }

    // ---------- 2. QUẢN LÝ SẢN PHẨM ----------
    function renderProductsSection(view) {
        const categories = Storage.getCategories();

        view.innerHTML = `
            <div class="admin-section-head">
                <div>
                    <h2>Danh sách sản phẩm</h2>
                    <p class="admin-section-sub">${TAB_META.products.subtitle}</p>
                </div>
                <button type="button" class="btn btn-accent" id="btn-add-product">+ Thêm sản phẩm</button>
            </div>

            <div class="admin-toolbar">
                <div class="admin-search-box">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                        <circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>
                    </svg>
                    <input type="text"
                           class="field-input"
                           id="product-search-input"
                           value="${UI.escapeHtml(state.productQuery)}"
                           placeholder="Tìm theo tên sản phẩm, tác giả, NXB..."
                           aria-label="Tìm kiếm sản phẩm">
                </div>
                <select class="field-select admin-filter-select" id="product-cat-filter" aria-label="Lọc theo danh mục">
                    <option value="all" ${state.productCategory === 'all' ? 'selected' : ''}>Tất cả danh mục</option>
                    ${categories.map(c => `
                        <option value="${UI.escapeHtml(c.id)}" ${state.productCategory === c.id ? 'selected' : ''}>${UI.escapeHtml(c.name)}</option>
                    `).join('')}
                </select>
            </div>

            <div id="products-table-host"></div>
        `;

        const searchInput = view.querySelector('#product-search-input');
        const catFilter = view.querySelector('#product-cat-filter');

        searchInput.addEventListener('input', () => {
            state.productQuery = searchInput.value;
            renderProductsTable(view.querySelector('#products-table-host'));
        });

        catFilter.addEventListener('change', () => {
            state.productCategory = catFilter.value;
            renderProductsTable(view.querySelector('#products-table-host'));
        });

        view.querySelector('#btn-add-product').addEventListener('click', () => {
            openProductModal(null);
        });

        renderProductsTable(view.querySelector('#products-table-host'));
    }

    function renderProductsTable(host) {
        if (!host) return;
        const categories = Storage.getCategories();
        const catMap = Object.fromEntries(categories.map(c => [c.id, c]));
        const products = Storage.getProducts();

        const filtered = products.filter(p => {
            if (state.productCategory !== 'all' && p.categoryId !== state.productCategory) return false;
            return matchesSearch(state.productQuery, [p.name, p.author, p.publisher, catMap[p.categoryId]?.name]);
        });

        if (filtered.length === 0) {
            host.innerHTML = `
                <div class="empty-sketch-box">
                    <img src="assets/doodles/book-doodle.svg" alt="" aria-hidden="true">
                    <h2>Không có sản phẩm phù hợp</h2>
                    <p>Hãy thử từ khóa khác hoặc thêm sản phẩm mới vào Tủ sách HCMUE.</p>
                    <button type="button" class="btn btn-secondary btn-sm" id="btn-reset-product-filter">Xóa bộ lọc</button>
                </div>
            `;
            host.querySelector('#btn-reset-product-filter')?.addEventListener('click', () => {
                state.productQuery = '';
                state.productCategory = 'all';
                renderActiveView();
            });
            return;
        }

        host.innerHTML = `
            <div class="admin-table-wrap">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Sản phẩm</th>
                            <th>Danh mục</th>
                            <th>Giá bán</th>
                            <th>Tồn kho</th>
                            <th>Mind Map</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filtered.map(p => {
                            const cat = catMap[p.categoryId];
                            const catName = cat ? cat.name : 'Chưa phân loại';
                            const catAccent = cat ? cat.accent : '#787066';
                            const hasSale = Number(p.salePrice) > 0 && Number(p.salePrice) < Number(p.price);
                            const effective = Storage.getEffectivePrice(p);
                            const stock = Number(p.stock) || 0;
                            const stockClass = stock <= 0 ? 'is-empty' : (stock <= 5 ? 'is-low' : '');
                            const imgSrc = p.image || DEFAULT_PRODUCT_IMAGE;

                            return `
                                <tr data-product-row="${UI.escapeHtml(p.id)}">
                                    <td>
                                        <div class="admin-cell-product">
                                            <img class="admin-thumb" src="${UI.escapeHtml(imgSrc)}" alt="${UI.escapeHtml(p.name)}" data-fallback-img>
                                            <div>
                                                <div class="admin-cell-title">${UI.escapeHtml(p.name)}</div>
                                                <div class="admin-cell-meta">
                                                    ${UI.escapeHtml(p.author || p.publisher || 'Tủ sách HCMUE')}
                                                    ${p.bestSeller ? ' • <strong>Bán chạy</strong>' : ''}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span class="admin-cat-badge">
                                            <span class="admin-cat-dot" style="background:${UI.escapeHtml(catAccent)}" aria-hidden="true"></span>
                                            ${UI.escapeHtml(catName)}
                                        </span>
                                    </td>
                                    <td>
                                        <div class="admin-price-stack">
                                            <span class="admin-price-main">${UI.escapeHtml(UI.formatVND(effective))}</span>
                                            ${hasSale ? `<span class="admin-price-old">${UI.escapeHtml(UI.formatVND(p.price))}</span>` : ''}
                                        </div>
                                    </td>
                                    <td>
                                        <span class="admin-stock-pill ${stockClass}">${stock}</span>
                                    </td>
                                    <td>
                                        <span class="admin-tag-pill ${p.featured ? 'is-yes' : 'is-no'}">${p.featured ? 'Nổi bật' : 'Không'}</span>
                                    </td>
                                    <td>
                                        <div class="admin-row-actions">
                                            <button type="button" class="btn btn-sm btn-secondary" data-edit-product="${UI.escapeHtml(p.id)}">Sửa</button>
                                            <button type="button" class="btn btn-sm btn-danger" data-delete-product="${UI.escapeHtml(p.id)}">Xóa</button>
                                        </div>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;

        attachImageFallbacks(host);

        host.querySelectorAll('[data-edit-product]').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = Storage.getProductById(btn.dataset.editProduct);
                if (target) openProductModal(target);
            });
        });

        host.querySelectorAll('[data-delete-product]').forEach(btn => {
            btn.addEventListener('click', () => handleDeleteProduct(btn.dataset.deleteProduct));
        });
    }

    function openProductModal(product) {
        const isEdit = Boolean(product);
        const categories = Storage.getCategories();
        const initialImg = product?.image || DEFAULT_PRODUCT_IMAGE;

        if (!categories.length) {
            UI.toast('Vui lòng tạo ít nhất 1 danh mục trước khi thêm sản phẩm.', 'warning');
            return;
        }

        UI.openModal({
            title: isEdit ? `Chỉnh sửa: ${product.name}` : 'Thêm sản phẩm mới',
            width: 640,
            contentHtml: `
                <form id="product-modal-form" class="admin-modal-form" novalidate>
                    <div class="form-group">
                        <label class="field-label" for="prd-name">Tên sản phẩm <span class="req-star">*</span></label>
                        <input class="field-input" id="prd-name" type="text" value="${UI.escapeHtml(product?.name || '')}" placeholder="Ví dụ: Giáo trình Giải tích hàm" aria-describedby="prd-name-err">
                        <p class="field-error" id="prd-name-err"></p>
                    </div>

                    <div class="admin-form-grid">
                        <div class="form-group">
                            <label class="field-label" for="prd-category">Danh mục <span class="req-star">*</span></label>
                            <select class="field-select" id="prd-category" aria-describedby="prd-category-err">
                                ${categories.map(c => `
                                    <option value="${UI.escapeHtml(c.id)}" ${(product?.categoryId || categories[0].id) === c.id ? 'selected' : ''}>${UI.escapeHtml(c.name)}</option>
                                `).join('')}
                            </select>
                            <p class="field-error" id="prd-category-err"></p>
                        </div>

                        <div class="form-group">
                            <label class="field-label" for="prd-stock">Tồn kho <span class="req-star">*</span></label>
                            <input class="field-input" id="prd-stock" type="number" min="0" step="1" value="${product ? Number(product.stock) || 0 : 20}" aria-describedby="prd-stock-err">
                            <p class="field-error" id="prd-stock-err"></p>
                        </div>
                    </div>

                    <div class="admin-form-grid">
                        <div class="form-group">
                            <label class="field-label" for="prd-price">Giá gốc (VNĐ) <span class="req-star">*</span></label>
                            <input class="field-input" id="prd-price" type="number" min="1000" step="1000" value="${product ? Number(product.price) || '' : ''}" placeholder="120000" aria-describedby="prd-price-err">
                            <p class="field-error" id="prd-price-err"></p>
                        </div>

                        <div class="form-group">
                            <label class="field-label" for="prd-sale-price">Giá khuyến mãi (tùy chọn)</label>
                            <input class="field-input" id="prd-sale-price" type="number" min="0" step="1000" value="${product?.salePrice ? Number(product.salePrice) : ''}" placeholder="Để trống nếu không giảm" aria-describedby="prd-sale-err">
                            <p class="field-error" id="prd-sale-err"></p>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="field-label" for="prd-image">URL hình ảnh</label>
                        <div class="image-preview-row">
                            <div class="image-preview-frame">
                                <img id="prd-image-preview" src="${UI.escapeHtml(initialImg)}" alt="Xem trước ảnh sản phẩm">
                            </div>
                            <div class="form-group">
                                <input class="field-input" id="prd-image" type="text" value="${UI.escapeHtml(product?.image || '')}" placeholder="assets/images/placeholders/prd-04.svg">
                                <span class="field-hint">Để trống sẽ tự dùng ảnh mặc định <code>${DEFAULT_PRODUCT_IMAGE}</code>.</span>
                            </div>
                        </div>
                    </div>

                    <div class="admin-form-grid">
                        <div class="form-group">
                            <label class="field-label" for="prd-author">Tác giả / Biên soạn</label>
                            <input class="field-input" id="prd-author" type="text" value="${UI.escapeHtml(product?.author || '')}" placeholder="Khoa Toán – Tin học HCMUE">
                        </div>

                        <div class="form-group">
                            <label class="field-label" for="prd-publisher">Nhà xuất bản</label>
                            <input class="field-input" id="prd-publisher" type="text" value="${UI.escapeHtml(product?.publisher || '')}" placeholder="NXB ĐHSPTPHCM">
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="field-label" for="prd-description">Mô tả sản phẩm</label>
                        <textarea class="field-textarea" id="prd-description" placeholder="Tóm tắt nội dung, số trang, đối tượng học phần...">${UI.escapeHtml(product?.description || '')}</textarea>
                    </div>

                    <div class="admin-checkbox-row">
                        <label class="admin-check-label">
                            <input type="checkbox" id="prd-featured" ${product?.featured ? 'checked' : ''}>
                            <span>Hiển thị trên Mind Map (Nổi bật)</span>
                        </label>
                        <label class="admin-check-label">
                            <input type="checkbox" id="prd-bestseller" ${product?.bestSeller ? 'checked' : ''}>
                            <span>Bán chạy nhất</span>
                        </label>
                    </div>
                </form>
            `,
            footerHtml: `
                <button type="button" class="btn btn-secondary" data-modal-cancel>Hủy</button>
                <button type="submit" form="product-modal-form" class="btn btn-accent">${isEdit ? 'Lưu thay đổi' : 'Thêm sản phẩm'}</button>
            `,
            onMount: (box, close) => {
                const form = box.querySelector('#product-modal-form');
                const nameEl = box.querySelector('#prd-name');
                const catEl = box.querySelector('#prd-category');
                const priceEl = box.querySelector('#prd-price');
                const saleEl = box.querySelector('#prd-sale-price');
                const stockEl = box.querySelector('#prd-stock');
                const imgEl = box.querySelector('#prd-image');
                const previewImg = box.querySelector('#prd-image-preview');
                const authorEl = box.querySelector('#prd-author');
                const pubEl = box.querySelector('#prd-publisher');
                const descEl = box.querySelector('#prd-description');
                const featuredEl = box.querySelector('#prd-featured');
                const bestEl = box.querySelector('#prd-bestseller');

                box.querySelector('[data-modal-cancel]').addEventListener('click', close);

                previewImg.addEventListener('error', () => {
                    previewImg.src = DEFAULT_PRODUCT_IMAGE;
                });

                imgEl.addEventListener('input', () => {
                    const nextUrl = imgEl.value.trim() || DEFAULT_PRODUCT_IMAGE;
                    previewImg.src = nextUrl;
                });

                [nameEl, catEl, priceEl, saleEl, stockEl].forEach(el => {
                    el.addEventListener('input', () => Validate.clearFieldError(el));
                    el.addEventListener('change', () => Validate.clearFieldError(el));
                });

                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    Validate.clearFormErrors(form);

                    const cleanName = nameEl.value.trim();
                    const catId = catEl.value;
                    const priceRaw = priceEl.value.trim();
                    const saleRaw = saleEl.value.trim();
                    const stockRaw = stockEl.value.trim();

                    let hasErr = false;
                    if (!cleanName || cleanName.length < 2) {
                        Validate.showFieldError(nameEl, 'Tên sản phẩm phải có ít nhất 2 ký tự.');
                        hasErr = true;
                    }
                    if (!categories.some(c => c.id === catId)) {
                        Validate.showFieldError(catEl, 'Vui lòng chọn danh mục hợp lệ.');
                        hasErr = true;
                    }

                    const priceNum = Number(priceRaw);
                    if (!priceRaw || !Number.isFinite(priceNum) || priceNum <= 0) {
                        Validate.showFieldError(priceEl, 'Giá gốc phải là số dương lớn hơn 0.');
                        hasErr = true;
                    }

                    let saleNum = null;
                    if (saleRaw !== '') {
                        const parsedSale = Number(saleRaw);
                        if (!Number.isFinite(parsedSale) || parsedSale <= 0) {
                            Validate.showFieldError(saleEl, 'Giá khuyến mãi phải lớn hơn 0.');
                            hasErr = true;
                        } else if (Number.isFinite(priceNum) && priceNum > 0 && parsedSale >= priceNum) {
                            Validate.showFieldError(saleEl, 'Giá khuyến mãi phải nhỏ hơn giá gốc.');
                            hasErr = true;
                        } else {
                            saleNum = Math.round(parsedSale);
                        }
                    }

                    const stockNum = Number(stockRaw);
                    if (stockRaw === '' || !Number.isFinite(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
                        Validate.showFieldError(stockEl, 'Tồn kho phải là số nguyên từ 0 trở lên.');
                        hasErr = true;
                    }

                    if (hasErr) {
                        UI.toast('Vui lòng kiểm tra lại thông tin sản phẩm.', 'error');
                        return;
                    }

                    const finalImage = imgEl.value.trim() || DEFAULT_PRODUCT_IMAGE;
                    const products = Storage.getProducts();
                    const slug = toSlug(cleanName);

                    if (isEdit) {
                        const idx = products.findIndex(item => item.id === product.id);
                        if (idx !== -1) {
                            const oldGallery = Array.isArray(products[idx].gallery) ? products[idx].gallery.slice() : [];
                            const nextGallery = oldGallery.length
                                ? [finalImage, ...oldGallery.slice(1)]
                                : [finalImage, 'assets/images/placeholders/detail-pages.svg', 'assets/images/placeholders/detail-back.svg'];

                            products[idx] = {
                                ...products[idx],
                                name: cleanName,
                                slug,
                                categoryId: catId,
                                price: Math.round(priceNum),
                                salePrice: saleNum,
                                stock: stockNum,
                                image: finalImage,
                                gallery: nextGallery,
                                author: authorEl.value.trim() || 'Tủ sách HCMUE',
                                publisher: pubEl.value.trim() || 'NXB ĐHSPTPHCM',
                                description: descEl.value.trim(),
                                featured: featuredEl.checked,
                                bestSeller: bestEl.checked
                            };
                        }
                        Storage.saveProducts(products);
                        UI.toast(`Đã cập nhật sản phẩm "${cleanName}"!`, 'success');
                    } else {
                        const newProd = {
                            id: Storage.generateId('prd'),
                            name: cleanName,
                            slug,
                            categoryId: catId,
                            price: Math.round(priceNum),
                            salePrice: saleNum,
                            stock: stockNum,
                            image: finalImage,
                            gallery: [
                                finalImage,
                                'assets/images/placeholders/detail-pages.svg',
                                'assets/images/placeholders/detail-back.svg'
                            ],
                            author: authorEl.value.trim() || 'Tủ sách HCMUE',
                            publisher: pubEl.value.trim() || 'NXB ĐHSPTPHCM',
                            pages: 'Đang cập nhật',
                            description: descEl.value.trim() || 'Học liệu chính thức tại Tủ sách HCMUE.',
                            featured: featuredEl.checked,
                            bestSeller: bestEl.checked,
                            soldCount: 0,
                            createdAt: new Date().toISOString()
                        };
                        products.unshift(newProd);
                        Storage.saveProducts(products);
                        UI.toast(`Đã thêm sản phẩm "${cleanName}"!`, 'success');
                    }

                    close();
                    updateSidebarCounts();
                    renderProductsTable(document.getElementById('products-table-host'));
                });
            }
        });
    }

    async function handleDeleteProduct(productId) {
        const products = Storage.getProducts();
        const target = products.find(p => p.id === productId);
        if (!target) return;

        const confirmed = await UI.confirmModal({
            title: 'Xóa sản phẩm',
            message: `Bạn có chắc muốn xóa sản phẩm "${target.name}" khỏi cửa hàng? Thao tác này không thể hoàn tác.`,
            confirmText: 'Xóa sản phẩm',
            danger: true
        });
        if (!confirmed) return;

        const nextProducts = products.filter(p => p.id !== productId);
        Storage.saveProducts(nextProducts);
        updateSidebarCounts();
        renderProductsTable(document.getElementById('products-table-host'));
        UI.toast(`Đã xóa sản phẩm "${target.name}".`, 'info');
    }

    // ---------- 3. QUẢN LÝ DANH MỤC ----------
    function renderCategoriesSection(view) {
        const categories = Storage.getCategories();
        const products = Storage.getProducts();
        const countsByCat = {};
        for (const p of products) {
            countsByCat[p.categoryId] = (countsByCat[p.categoryId] || 0) + 1;
        }

        view.innerHTML = `
            <div class="admin-section-head">
                <div>
                    <h2>Danh mục sản phẩm</h2>
                    <p class="admin-section-sub">${TAB_META.categories.subtitle}</p>
                </div>
                <button type="button" class="btn btn-accent" id="btn-add-category">+ Thêm danh mục</button>
            </div>

            ${categories.length === 0 ? `
                <div class="empty-sketch-box">
                    <h2>Chưa có danh mục nào</h2>
                    <p>Hãy thêm danh mục mới để phân loại giáo trình và sổ tay.</p>
                </div>
            ` : `
                <div class="category-cards-grid" id="categories-grid-host">
                    ${categories.map(cat => {
                        const count = countsByCat[cat.id] || 0;
                        return `
                            <article class="category-admin-card" style="--cat-accent:${UI.escapeHtml(cat.accent || '#E85D4A')}" data-cat-card="${UI.escapeHtml(cat.id)}">
                                <div class="category-card-top">
                                    <div class="category-card-title">
                                        <span class="category-swatch" style="background:${UI.escapeHtml(cat.accent || '#E85D4A')}" aria-hidden="true"></span>
                                        <h3>${UI.escapeHtml(cat.name)}</h3>
                                    </div>
                                    <span class="category-count-pill">${count} sản phẩm</span>
                                </div>
                                <p class="category-card-desc">${UI.escapeHtml(cat.description || 'Chưa có mô tả cho danh mục này.')}</p>
                                <div class="category-card-actions">
                                    <button type="button" class="btn btn-sm btn-secondary" data-edit-cat="${UI.escapeHtml(cat.id)}">Sửa / Đổi tên</button>
                                    <button type="button" class="btn btn-sm btn-danger" data-delete-cat="${UI.escapeHtml(cat.id)}">Xóa</button>
                                </div>
                            </article>
                        `;
                    }).join('')}
                </div>
            `}
        `;

        view.querySelector('#btn-add-category').addEventListener('click', () => {
            openCategoryModal(null);
        });

        view.querySelectorAll('[data-edit-cat]').forEach(btn => {
            btn.addEventListener('click', () => {
                const cat = Storage.getCategoryById(btn.dataset.editCat);
                if (cat) openCategoryModal(cat);
            });
        });

        view.querySelectorAll('[data-delete-cat]').forEach(btn => {
            btn.addEventListener('click', () => handleDeleteCategory(btn.dataset.deleteCat));
        });
    }

    function openCategoryModal(category) {
        const isEdit = Boolean(category);
        const initialColor = category?.accent || GOUACHE_PRESETS[0];

        UI.openModal({
            title: isEdit ? `Chỉnh sửa danh mục: ${category.name}` : 'Thêm danh mục mới',
            width: 520,
            contentHtml: `
                <form id="category-modal-form" class="admin-modal-form" novalidate>
                    <div class="form-group">
                        <label class="field-label" for="cat-name-input">Tên danh mục <span class="req-star">*</span></label>
                        <input class="field-input" id="cat-name-input" type="text" value="${UI.escapeHtml(category?.name || '')}" placeholder="Ví dụ: Công nghệ Giáo dục" aria-describedby="cat-name-err">
                        <p class="field-error" id="cat-name-err"></p>
                    </div>

                    <div class="form-group">
                        <label class="field-label" for="cat-accent-input">Màu nhấn gouache</label>
                        <div class="color-picker-row">
                            <input class="color-input-native" id="cat-accent-input" type="color" value="${UI.escapeHtml(initialColor)}">
                            <div class="color-presets" role="group" aria-label="5 màu gouache gợi ý">
                                ${GOUACHE_PRESETS.map(hex => `
                                    <button type="button"
                                            class="color-preset-btn ${hex.toLowerCase() === initialColor.toLowerCase() ? 'is-active' : ''}"
                                            data-color-preset="${hex}"
                                            style="background:${hex}"
                                            aria-label="Chọn màu ${hex}"></button>
                                `).join('')}
                            </div>
                            <span class="color-hex-tag" id="cat-color-hex">${UI.escapeHtml(initialColor.toUpperCase())}</span>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="field-label" for="cat-desc-input">Mô tả danh mục</label>
                        <textarea class="field-textarea" id="cat-desc-input" placeholder="Mô tả ngắn các đầu sách, học liệu thuộc danh mục này...">${UI.escapeHtml(category?.description || '')}</textarea>
                    </div>
                </form>
            `,
            footerHtml: `
                <button type="button" class="btn btn-secondary" data-modal-cancel>Hủy</button>
                <button type="submit" form="category-modal-form" class="btn btn-accent">${isEdit ? 'Lưu thay đổi' : 'Tạo danh mục'}</button>
            `,
            onMount: (box, close) => {
                const form = box.querySelector('#category-modal-form');
                const nameEl = box.querySelector('#cat-name-input');
                const colorEl = box.querySelector('#cat-accent-input');
                const hexEl = box.querySelector('#cat-color-hex');
                const descEl = box.querySelector('#cat-desc-input');
                const presetBtns = box.querySelectorAll('[data-color-preset]');

                const syncColorUI = (hexVal) => {
                    const norm = String(hexVal || GOUACHE_PRESETS[0]).toUpperCase();
                    colorEl.value = norm;
                    hexEl.textContent = norm;
                    presetBtns.forEach(btn => {
                        btn.classList.toggle('is-active', btn.dataset.colorPreset.toUpperCase() === norm);
                    });
                };

                presetBtns.forEach(btn => {
                    btn.addEventListener('click', () => syncColorUI(btn.dataset.colorPreset));
                });

                colorEl.addEventListener('input', () => syncColorUI(colorEl.value));
                nameEl.addEventListener('input', () => Validate.clearFieldError(nameEl));
                box.querySelector('[data-modal-cancel]').addEventListener('click', close);

                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    Validate.clearFormErrors(form);

                    const cleanName = nameEl.value.trim();
                    if (!cleanName || cleanName.length < 2) {
                        Validate.showFieldError(nameEl, 'Tên danh mục cần có ít nhất 2 ký tự.');
                        return;
                    }

                    const categories = Storage.getCategories();
                    const dup = categories.find(c =>
                        normalizeText(c.name) === normalizeText(cleanName) &&
                        (!isEdit || c.id !== category.id)
                    );
                    if (dup) {
                        Validate.showFieldError(nameEl, 'Tên danh mục này đã tồn tại.');
                        return;
                    }

                    const accent = colorEl.value || GOUACHE_PRESETS[0];
                    const description = descEl.value.trim();

                    if (isEdit) {
                        const idx = categories.findIndex(c => c.id === category.id);
                        if (idx !== -1) {
                            categories[idx] = {
                                ...categories[idx],
                                name: cleanName,
                                slug: toSlug(cleanName),
                                accent,
                                description
                            };
                        }
                        Storage.saveCategories(categories);
                        UI.toast(`Đã cập nhật danh mục "${cleanName}"!`, 'success');
                    } else {
                        const maxOrder = categories.reduce((m, c) => Math.max(m, Number(c.order) || 0), 0);
                        categories.push({
                            id: Storage.generateId('cat'),
                            name: cleanName,
                            slug: toSlug(cleanName),
                            accent,
                            description,
                            order: maxOrder + 1
                        });
                        Storage.saveCategories(categories);
                        UI.toast(`Đã thêm danh mục "${cleanName}"!`, 'success');
                    }

                    close();
                    updateSidebarCounts();
                    renderActiveView();
                });
            }
        });
    }

    async function handleDeleteCategory(categoryId) {
        const categories = Storage.getCategories();
        const target = categories.find(c => c.id === categoryId);
        if (!target) return;

        const linkedProducts = Storage.getProducts().filter(p => p.categoryId === categoryId);

        const confirmed = await UI.confirmModal({
            title: 'Xóa danh mục',
            message: linkedProducts.length > 0
                ? `Danh mục "${target.name}" hiện đang chứa ${linkedProducts.length} sản phẩm. Bạn cần chuyển các sản phẩm này sang danh mục khác trước khi xóa.`
                : `Bạn có chắc muốn xóa danh mục "${target.name}"? Thao tác này không thể hoàn tác.`,
            confirmText: linkedProducts.length > 0 ? 'Xem sản phẩm trong danh mục' : 'Xóa danh mục',
            danger: linkedProducts.length === 0
        });

        if (!confirmed) return;

        // Ngăn xóa nếu vẫn còn sản phẩm để không làm hỏng liên kết dữ liệu
        if (linkedProducts.length > 0) {
            UI.toast(`Không thể xóa "${target.name}" vì còn ${linkedProducts.length} sản phẩm liên kết.`, 'warning', 4200);
            state.productCategory = categoryId;
            state.productQuery = '';
            switchTab('products');
            return;
        }

        const nextCategories = categories.filter(c => c.id !== categoryId);
        Storage.saveCategories(nextCategories);
        updateSidebarCounts();
        renderActiveView();
        UI.toast(`Đã xóa danh mục "${target.name}".`, 'info');
    }

    // ---------- 4. QUẢN LÝ ĐƠN HÀNG ----------
    function renderOrdersSection(view) {
        view.innerHTML = `
            <div class="admin-section-head">
                <div>
                    <h2>Quản lý đơn hàng</h2>
                    <p class="admin-section-sub">${TAB_META.orders.subtitle}</p>
                </div>
            </div>

            <div class="admin-toolbar">
                <div class="admin-status-pills" id="orders-status-pills" role="group" aria-label="Lọc theo trạng thái đơn hàng"></div>
                <div class="admin-search-box">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                        <circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>
                    </svg>
                    <input type="text"
                           class="field-input"
                           id="order-search-input"
                           value="${UI.escapeHtml(state.orderQuery)}"
                           placeholder="Tìm theo mã đơn, tên khách hàng, SĐT..."
                           aria-label="Tìm kiếm đơn hàng">
                </div>
            </div>

            <div id="orders-table-host"></div>
        `;

        const searchInput = view.querySelector('#order-search-input');
        searchInput.addEventListener('input', () => {
            state.orderQuery = searchInput.value;
            renderOrdersTable(view.querySelector('#orders-table-host'));
        });

        renderOrderStatusPills(view.querySelector('#orders-status-pills'));
        renderOrdersTable(view.querySelector('#orders-table-host'));
    }

    function renderOrderStatusPills(host) {
        if (!host) return;
        const orders = Storage.getOrders();
        const countByStatus = {};
        for (const o of orders) {
            countByStatus[o.status] = (countByStatus[o.status] || 0) + 1;
        }

        const tabs = [
            { key: 'all', label: 'Tất cả', count: orders.length },
            ...CONFIG.ORDER_STATUSES.map(st => ({
                key: st.key,
                label: st.label,
                count: countByStatus[st.key] || 0
            }))
        ];

        host.innerHTML = tabs.map(t => `
            <button type="button"
                    class="cat-pill ${state.orderStatus === t.key ? 'is-active' : ''}"
                    data-filter-order-status="${UI.escapeHtml(t.key)}">
                ${UI.escapeHtml(t.label)} (${t.count})
            </button>
        `).join('');

        host.querySelectorAll('[data-filter-order-status]').forEach(btn => {
            btn.addEventListener('click', () => {
                state.orderStatus = btn.dataset.filterOrderStatus;
                renderOrderStatusPills(host);
                renderOrdersTable(document.getElementById('orders-table-host'));
            });
        });
    }

    function renderOrdersTable(host) {
        if (!host) return;
        const orders = Storage.getOrders();
        const filtered = orders.filter(o => {
            if (state.orderStatus !== 'all' && o.status !== state.orderStatus) return false;
            return matchesSearch(state.orderQuery, [o.id, o.customerName, o.phone, o.customerEmail]);
        });

        if (filtered.length === 0) {
            host.innerHTML = `
                <div class="empty-sketch-box">
                    <img src="assets/doodles/book-doodle.svg" alt="" aria-hidden="true">
                    <h2>Không tìm thấy đơn hàng</h2>
                    <p>Thử đổi trạng thái lọc hoặc xóa từ khóa tìm kiếm để xem toàn bộ đơn hàng.</p>
                    <button type="button" class="btn btn-secondary btn-sm" id="btn-reset-order-filter">Xem tất cả đơn hàng</button>
                </div>
            `;
            host.querySelector('#btn-reset-order-filter')?.addEventListener('click', () => {
                state.orderStatus = 'all';
                state.orderQuery = '';
                renderActiveView();
            });
            return;
        }

        host.innerHTML = `
            <div class="admin-table-wrap">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Mã đơn</th>
                            <th>Khách hàng</th>
                            <th>Ngày đặt</th>
                            <th>Tổng tiền</th>
                            <th>Đổi trạng thái</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filtered.map(order => {
                            const st = UI.getStatusInfo(order.status);
                            return `
                                <tr data-order-row="${UI.escapeHtml(order.id)}">
                                    <td>
                                        <strong>#${UI.escapeHtml(order.id)}</strong>
                                        <div class="admin-cell-meta">${order.items.length} mặt hàng • ${order.paymentMethod === 'bank' ? 'Chuyển khoản' : 'COD'}</div>
                                    </td>
                                    <td>
                                        <div class="admin-cell-title">${UI.escapeHtml(order.customerName)}</div>
                                        <div class="admin-cell-meta">${UI.escapeHtml(order.phone || '')}</div>
                                    </td>
                                    <td>${UI.escapeHtml(UI.formatDateTime(order.createdAt))}</td>
                                    <td><strong class="price-num" style="color:var(--cat-1);">${UI.escapeHtml(UI.formatVND(order.total))}</strong></td>
                                    <td>
                                        <select class="order-status-select ${UI.escapeHtml(st.badgeClass)}"
                                                data-order-status-select="${UI.escapeHtml(order.id)}"
                                                aria-label="Trạng thái đơn ${UI.escapeHtml(order.id)}">
                                            ${CONFIG.ORDER_STATUSES.map(opt => `
                                                <option value="${UI.escapeHtml(opt.key)}" ${order.status === opt.key ? 'selected' : ''}>${UI.escapeHtml(opt.label)}</option>
                                            `).join('')}
                                        </select>
                                    </td>
                                    <td>
                                        <button type="button" class="btn btn-sm btn-secondary" data-order-detail="${UI.escapeHtml(order.id)}">Xem chi tiết</button>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;

        host.querySelectorAll('[data-order-status-select]').forEach(sel => {
            sel.addEventListener('change', () => {
                const orderId = sel.dataset.orderStatusSelect;
                const nextStatus = sel.value;
                updateOrderStatus(orderId, nextStatus, sel);
            });
        });

        host.querySelectorAll('[data-order-detail]').forEach(btn => {
            btn.addEventListener('click', () => openOrderDetailModal(btn.dataset.orderDetail));
        });
    }

    function updateOrderStatus(orderId, nextStatus, selectEl) {
        const orders = Storage.getOrders();
        const target = orders.find(o => o.id === orderId);
        if (!target) return;

        const nextInfo = UI.getStatusInfo(nextStatus);
        target.status = nextInfo.key;
        if (!Array.isArray(target.statusHistory)) target.statusHistory = [];
        target.statusHistory.push({
            status: nextInfo.key,
            at: new Date().toISOString()
        });

        Storage.saveOrders(orders);

        if (selectEl) {
            selectEl.className = `order-status-select ${nextInfo.badgeClass}`;
        }

        renderOrderStatusPills(document.getElementById('orders-status-pills'));
        if (state.orderStatus !== 'all' && state.orderStatus !== nextInfo.key) {
            renderOrdersTable(document.getElementById('orders-table-host'));
        }
        UI.toast(`Đã cập nhật đơn #${orderId} → "${nextInfo.label}".`, 'success');
    }

    function openOrderDetailModal(orderId) {
        const order = Storage.getOrderById(orderId);
        if (!order) {
            UI.toast('Không tìm thấy thông tin đơn hàng.', 'error');
            return;
        }

        const st = UI.getStatusInfo(order.status);
        const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];

        UI.openModal({
            title: `Chi tiết đơn hàng #${order.id}`,
            width: 640,
            contentHtml: `
                <div class="order-detail-sections">
                    <div class="order-detail-box">
                        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                            <span><strong>Ngày đặt:</strong> ${UI.escapeHtml(UI.formatDateTime(order.createdAt))}</span>
                            <span class="status-badge ${UI.escapeHtml(st.badgeClass)}">${UI.escapeHtml(st.label)}</span>
                        </div>
                        <p><strong>Khách hàng:</strong> ${UI.escapeHtml(order.customerName)} (${UI.escapeHtml(order.phone || '—')})</p>
                        ${order.customerEmail ? `<p><strong>Email:</strong> ${UI.escapeHtml(order.customerEmail)}</p>` : ''}
                        <p><strong>Địa chỉ giao:</strong> ${UI.escapeHtml(order.address || '—')}</p>
                        <p><strong>Thanh toán:</strong> ${order.paymentMethod === 'bank' ? 'Chuyển khoản ngân hàng' : 'Thanh toán khi nhận hàng (COD)'}</p>
                        <p><strong>Ghi chú:</strong> ${UI.escapeHtml(order.note || 'Không có')}</p>
                    </div>

                    <div>
                        <h3 style="font-size:1rem;margin-bottom:8px;">Sản phẩm đã đặt (${order.items.length})</h3>
                        <div class="order-detail-items" id="order-modal-items">
                            ${order.items.map(item => `
                                <div class="order-detail-item">
                                    <img src="${UI.escapeHtml(item.image || DEFAULT_PRODUCT_IMAGE)}" alt="${UI.escapeHtml(item.name)}" data-fallback-img>
                                    <div>
                                        <div style="font-weight:700;">${UI.escapeHtml(item.name)}</div>
                                        <div style="font-size:0.78rem;color:var(--ink-muted);">${UI.escapeHtml(UI.formatVND(item.unitPrice))} × ${Number(item.quantity) || 1}</div>
                                    </div>
                                    <strong class="price-num">${UI.escapeHtml(UI.formatVND(item.lineTotal))}</strong>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="order-detail-box">
                        <div class="summary-line">
                            <span>Tạm tính</span>
                            <strong class="price-num">${UI.escapeHtml(UI.formatVND(order.subtotal))}</strong>
                        </div>
                        <div class="summary-line">
                            <span>Mã giảm giá ${order.couponCode ? `(${UI.escapeHtml(order.couponCode)})` : ''}</span>
                            <strong class="price-num" style="color:var(--success);">${order.discountAmount > 0 ? '-' + UI.escapeHtml(UI.formatVND(order.discountAmount)) : '0₫'}</strong>
                        </div>
                        <div class="summary-line">
                            <span>Phí vận chuyển</span>
                            <strong class="price-num">${order.shippingFee === 0 ? 'Miễn phí' : UI.escapeHtml(UI.formatVND(order.shippingFee))}</strong>
                        </div>
                        <div class="summary-line" style="padding-top:6px;border-top:1.5px dashed var(--border-soft);font-size:1rem;">
                            <strong>Tổng thanh toán</strong>
                            <strong class="price-num" style="color:var(--cat-1);font-size:1.15rem;">${UI.escapeHtml(UI.formatVND(order.total))}</strong>
                        </div>
                    </div>

                    <div class="order-detail-box">
                        <strong>Lịch sử trạng thái</strong>
                        ${history.length === 0 ? `<p style="color:var(--ink-muted);">Chưa ghi nhận mốc cập nhật.</p>` : `
                            <ul class="order-history-list">
                                ${history.map(h => {
                                    const hInfo = UI.getStatusInfo(h.status);
                                    return `
                                        <li>
                                            <span class="status-badge ${UI.escapeHtml(hInfo.badgeClass)}">${UI.escapeHtml(hInfo.label)}</span>
                                            <span>${UI.escapeHtml(UI.formatDateTime(h.at))}</span>
                                        </li>
                                    `;
                                }).join('')}
                            </ul>
                        `}
                    </div>
                </div>
            `,
            footerHtml: `<button type="button" class="btn btn-primary" data-modal-close-btn>Đóng</button>`,
            onMount: (box, close) => {
                attachImageFallbacks(box);
                box.querySelector('[data-modal-close-btn]')?.addEventListener('click', close);
            }
        });
    }

    // ---------- 5. QUẢN LÝ NGƯỜI DÙNG ----------
    function renderUsersSection(view) {
        view.innerHTML = `
            <div class="admin-section-head">
                <div>
                    <h2>Danh sách người dùng</h2>
                    <p class="admin-section-sub">${TAB_META.users.subtitle}</p>
                </div>
            </div>

            <div class="admin-toolbar">
                <div class="admin-search-box">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                        <circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>
                    </svg>
                    <input type="text"
                           class="field-input"
                           id="user-search-input"
                           value="${UI.escapeHtml(state.userQuery)}"
                           placeholder="Tìm theo tên, email hoặc số điện thoại..."
                           aria-label="Tìm kiếm người dùng">
                </div>
            </div>

            <div id="users-table-host"></div>
        `;

        const searchInput = view.querySelector('#user-search-input');
        searchInput.addEventListener('input', () => {
            state.userQuery = searchInput.value;
            renderUsersTable(view.querySelector('#users-table-host'));
        });

        renderUsersTable(view.querySelector('#users-table-host'));
    }

    function renderUsersTable(host) {
        if (!host) return;
        const users = Storage.getUsers();
        const filtered = users.filter(u => matchesSearch(state.userQuery, [u.name, u.email, u.phone]));

        if (filtered.length === 0) {
            host.innerHTML = `
                <div class="empty-sketch-box">
                    <h2>Không tìm thấy người dùng</h2>
                    <p>Hãy thử tìm với tên, email hoặc số điện thoại khác.</p>
                    <button type="button" class="btn btn-secondary btn-sm" id="btn-reset-user-filter">Hiển thị tất cả</button>
                </div>
            `;
            host.querySelector('#btn-reset-user-filter')?.addEventListener('click', () => {
                state.userQuery = '';
                renderActiveView();
            });
            return;
        }

        host.innerHTML = `
            <div class="admin-table-wrap">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Người dùng</th>
                            <th>Email</th>
                            <th>Số điện thoại</th>
                            <th>Số đơn</th>
                            <th>Trạng thái</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filtered.map(user => {
                            const userOrders = Storage.getOrdersByUser(user.id, user.email);
                            const isLocked = Boolean(user.locked);
                            return `
                                <tr data-user-row="${UI.escapeHtml(user.id)}">
                                    <td>
                                        <div class="admin-user-cell">
                                            <span class="user-avatar-chip" style="background:${UI.escapeHtml(user.avatarColor || '#1E8A7A')}">${UI.escapeHtml(getInitials(user.name))}</span>
                                            <div>
                                                <div class="admin-cell-title">${UI.escapeHtml(user.name)}</div>
                                                <div class="admin-cell-meta">${UI.escapeHtml(user.address || 'Chưa cập nhật địa chỉ')}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>${UI.escapeHtml(user.email)}</td>
                                    <td>${UI.escapeHtml(user.phone || '—')}</td>
                                    <td><strong>${userOrders.length}</strong> đơn</td>
                                    <td>
                                        <span class="status-badge ${isLocked ? 'status--cancelled' : 'status--delivered'}">
                                            ${isLocked ? 'Đã khóa' : 'Hoạt động'}
                                        </span>
                                    </td>
                                    <td>
                                        <div class="admin-row-actions">
                                            <button type="button" class="btn btn-sm btn-secondary" data-view-user-orders="${UI.escapeHtml(user.id)}">Xem đơn</button>
                                            <button type="button" class="btn btn-sm ${isLocked ? 'btn-primary' : 'btn-danger'}" data-toggle-user-lock="${UI.escapeHtml(user.id)}">
                                                ${isLocked ? 'Mở khóa' : 'Khóa'}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;

        host.querySelectorAll('[data-view-user-orders]').forEach(btn => {
            btn.addEventListener('click', () => openUserOrdersModal(btn.dataset.viewUserOrders));
        });

        host.querySelectorAll('[data-toggle-user-lock]').forEach(btn => {
            btn.addEventListener('click', () => handleToggleUserLock(btn.dataset.toggleUserLock));
        });
    }

    function openUserOrdersModal(userId) {
        const user = Storage.getUserById(userId);
        if (!user) return;
        const orders = Storage.getOrdersByUser(user.id, user.email);

        UI.openModal({
            title: `Đơn hàng của ${user.name}`,
            width: 600,
            contentHtml: orders.length === 0 ? `
                <div class="empty-sketch-box">
                    <p>Người dùng <strong>${UI.escapeHtml(user.name)}</strong> chưa đặt đơn hàng nào.</p>
                </div>
            ` : `
                <div class="user-orders-modal-list">
                    ${orders.map(o => {
                        const st = UI.getStatusInfo(o.status);
                        return `
                            <div class="user-order-mini">
                                <div>
                                    <strong>#${UI.escapeHtml(o.id)}</strong>
                                    <div style="font-size:0.8rem;color:var(--ink-muted);">${UI.escapeHtml(UI.formatDateTime(o.createdAt))} • ${o.items.length} sản phẩm</div>
                                </div>
                                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                                    <span class="status-badge ${UI.escapeHtml(st.badgeClass)}">${UI.escapeHtml(st.label)}</span>
                                    <strong class="price-num" style="color:var(--cat-1);">${UI.escapeHtml(UI.formatVND(o.total))}</strong>
                                    <button type="button" class="btn btn-sm btn-secondary" data-modal-order-detail="${UI.escapeHtml(o.id)}">Chi tiết</button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `,
            footerHtml: `<button type="button" class="btn btn-primary" data-modal-close-btn>Đóng</button>`,
            onMount: (box, close) => {
                box.querySelector('[data-modal-close-btn]')?.addEventListener('click', close);
                box.querySelectorAll('[data-modal-order-detail]').forEach(btn => {
                    btn.addEventListener('click', () => openOrderDetailModal(btn.dataset.modalOrderDetail));
                });
            }
        });
    }

    async function handleToggleUserLock(userId) {
        const users = Storage.getUsers();
        const target = users.find(u => u.id === userId);
        if (!target) return;

        if (!target.locked) {
            const confirmed = await UI.confirmModal({
                title: 'Khóa tài khoản người dùng',
                message: `Bạn có chắc muốn khóa tài khoản "${target.name}" (${target.email})? Người dùng sẽ không thể đăng nhập hoặc thanh toán.`,
                confirmText: 'Khóa tài khoản',
                danger: true
            });
            if (!confirmed) return;

            target.locked = true;
            Storage.saveUsers(users);
            renderUsersTable(document.getElementById('users-table-host'));
            UI.toast(`Đã khóa tài khoản "${target.name}".`, 'warning');
        } else {
            target.locked = false;
            Storage.saveUsers(users);
            renderUsersTable(document.getElementById('users-table-host'));
            UI.toast(`Đã mở khóa tài khoản "${target.name}".`, 'success');
        }
    }

    // ---------- ĐIỀU PHỐI RENDER ----------
    function renderActiveView() {
        const view = document.getElementById('admin-view');
        if (!view) return;

        switch (state.tab) {
            case 'products':
                renderProductsSection(view);
                break;
            case 'categories':
                renderCategoriesSection(view);
                break;
            case 'orders':
                renderOrdersSection(view);
                break;
            case 'users':
                renderUsersSection(view);
                break;
            case 'dashboard':
            default:
                renderDashboard(view);
                break;
        }
    }

    // ---------- KHỞI ĐỘNG TRANG ADMIN ----------
    document.addEventListener('DOMContentLoaded', () => {
        if (!Auth.requireAdmin()) return;

        const layout = document.getElementById('admin-layout');
        if (layout) layout.hidden = false;

        const currentAdmin = Storage.getCurrentUser() || CONFIG.ADMIN;
        const avatarEl = document.getElementById('admin-avatar-chip');
        const nameEl = document.getElementById('admin-display-name');
        const emailEl = document.getElementById('admin-display-email');
        const dateEl = document.getElementById('admin-topbar-date');

        if (avatarEl) {
            avatarEl.textContent = getInitials(currentAdmin.name);
            avatarEl.style.background = currentAdmin.avatarColor || '#E85D4A';
        }
        if (nameEl) nameEl.textContent = currentAdmin.name || 'Quản trị viên';
        if (emailEl) emailEl.textContent = currentAdmin.email || CONFIG.ADMIN.email;
        if (dateEl) dateEl.textContent = `Hôm nay: ${new Date().toLocaleDateString('vi-VN')}`;

        // Gắn nút đổi giao diện Night Sketchbook
        document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
            btn.addEventListener('click', () => UI.toggleTheme());
        });

        // Gắn nút chuyển tab Sidebar
        document.querySelectorAll('[data-admin-tab]').forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.dataset.adminTab));
        });

        // Drawer di động (<= 860px)
        document.getElementById('btn-mobile-drawer')?.addEventListener('click', openMobileDrawer);
        document.getElementById('btn-drawer-close')?.addEventListener('click', closeMobileDrawer);
        document.getElementById('admin-drawer-backdrop')?.addEventListener('click', closeMobileDrawer);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const sidebar = document.getElementById('admin-sidebar');
                if (sidebar && sidebar.classList.contains('is-open')) {
                    closeMobileDrawer();
                    document.getElementById('btn-mobile-drawer')?.focus();
                }
            }
        });

        // Khôi phục dữ liệu mẫu
        document.getElementById('btn-reset-demo')?.addEventListener('click', async () => {
            const ok = await UI.confirmModal({
                title: 'Khôi phục dữ liệu mẫu',
                message: 'Thao tác này sẽ khôi phục toàn bộ sản phẩm, danh mục, đơn hàng và người dùng về dữ liệu mẫu ban đầu (giữ nguyên phiên đăng nhập quản trị). Tiếp tục?',
                confirmText: 'Khôi phục dữ liệu',
                danger: true
            });
            if (!ok) return;

            Storage.resetDemoData({ keepAdminSession: true });
            state.productQuery = '';
            state.productCategory = 'all';
            state.orderStatus = 'all';
            state.orderQuery = '';
            state.userQuery = '';
            updateSidebarCounts();
            renderActiveView();
            UI.toast('Đã khôi phục dữ liệu mẫu!', 'success');
        });

        // Đăng xuất
        document.getElementById('btn-admin-logout')?.addEventListener('click', () => {
            Auth.logout('index.html');
        });

        // Đồng bộ dữ liệu nếu có tab khác cập nhật localStorage
        window.addEventListener('storage', (e) => {
            const watched = [
                CONFIG.STORAGE_KEYS.products,
                CONFIG.STORAGE_KEYS.categories,
                CONFIG.STORAGE_KEYS.orders,
                CONFIG.STORAGE_KEYS.users
            ];
            if (watched.includes(e.key)) {
                updateSidebarCounts();
                renderActiveView();
            }
        });

        const hashTab = (window.location.hash || '').replace('#', '');
        const initialTab = TAB_META[hashTab] ? hashTab : 'dashboard';
        updateSidebarCounts();
        switchTab(initialTab);
    });
})(window);

// products.js - Trang cửa hàng (shop.html) và chi tiết SP (product.html)
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});
    const { CONFIG, Storage, UI, Cart } = SketchShop;

    const VALID_PRICE_FILTERS = new Set(['all', 'under-60', '60-100', 'over-100']);
    const VALID_SORTS = new Set(['newest', 'price-asc', 'price-desc', 'name-asc']);

    // Lọc theo khoảng giá
    function matchesPriceRange(effectivePrice, rangeKey) {
        const price = Number(effectivePrice) || 0;
        switch (rangeKey) {
            case 'under-60':
                return price < 60000;
            case '60-100':
                return price >= 60000 && price <= 100000;
            case 'over-100':
                return price > 100000;
            default:
                return true;
        }
    }

    function toTimestamp(iso) {
        const ms = new Date(iso).getTime();
        return Number.isFinite(ms) ? ms : 0;
    }

    // Chuẩn hóa danh mục từ URL
    function resolveCategoryParam(rawCategory, categories) {
        if (!rawCategory || rawCategory === 'all') return 'all';
        const match = categories.find(c => c.id === rawCategory || c.slug === rawCategory);
        return match ? match.id : 'all';
    }

    // Lọc và sắp xếp sản phẩm
    function filterAndSortProducts({ q = '', category = 'all', price = 'all', sort = 'newest' } = {}) {
        const products = Storage.getProducts();
        const categories = Storage.getCategories();
        const catMap = Object.fromEntries(categories.map(c => [c.id, c]));
        const query = String(q || '').trim();

        const entries = [];
        for (const product of products) {
            if (category !== 'all' && product.categoryId !== category) {
                continue;
            }
            if (!matchesPriceRange(Storage.getEffectivePrice(product), price)) {
                continue;
            }
            if (query) {
                const catName = catMap[product.categoryId]?.name || '';
                const searchable = `${product.name || ''} ${product.description || ''} ${product.author || ''} ${catName}`;
                const totalScore = UI.scoreTextQuery(query, searchable);
                if (totalScore === Infinity) {
                    continue;
                }
                const nameScore = UI.scoreTextQuery(query, product.name || '');
                entries.push({ product, totalScore, nameScore });
            } else {
                entries.push({ product, totalScore: 0, nameScore: 0 });
            }
        }

        entries.sort((ea, eb) => {
            const a = ea.product;
            const b = eb.product;
            if (sort === 'price-asc') {
                return (Storage.getEffectivePrice(a) - Storage.getEffectivePrice(b))
                    || String(a.name || '').localeCompare(String(b.name || ''), 'vi');
            }
            if (sort === 'price-desc') {
                return (Storage.getEffectivePrice(b) - Storage.getEffectivePrice(a))
                    || String(a.name || '').localeCompare(String(b.name || ''), 'vi');
            }
            if (sort === 'name-asc') {
                return String(a.name || '').localeCompare(String(b.name || ''), 'vi');
            }
            if (query) {
                const aInName = ea.nameScore < Infinity ? 0 : 1;
                const bInName = eb.nameScore < Infinity ? 0 : 1;
                if (aInName !== bInName) return aInName - bInName;
                if (ea.totalScore !== eb.totalScore) return ea.totalScore - eb.totalScore;
                if (ea.nameScore !== eb.nameScore) return ea.nameScore - eb.nameScore;
            }
            return (toTimestamp(b.createdAt) - toTimestamp(a.createdAt))
                || String(a.name || '').localeCompare(String(b.name || ''), 'vi');
        });

        return {
            items: entries.map(e => e.product),
            totalAll: products.length,
            catMap
        };
    }

    // Lấy tối đa 4 sản phẩm liên quan
    function getRelatedProducts(product, limit = 4) {
        if (!product) return [];
        const others = Storage.getProducts().filter(p => p.id !== product.id);
        const byBestSeller = (a, b) =>
            (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0)
            || (Number(b.soldCount) || 0) - (Number(a.soldCount) || 0);

        const sameCategory = others
            .filter(p => p.categoryId === product.categoryId)
            .sort(byBestSeller);

        if (sameCategory.length >= limit) {
            return sameCategory.slice(0, limit);
        }

        const fillers = others
            .filter(p => p.categoryId !== product.categoryId)
            .sort(byBestSeller);

        return [...sameCategory, ...fillers].slice(0, limit);
    }

    // Trang cửa hàng (shop.html)
    function initShopPage() {
        const gridEl = document.getElementById('shop-grid');
        const emptyEl = document.getElementById('shop-empty');
        const paginationEl = document.getElementById('shop-pagination');
        const resultCountEl = document.getElementById('shop-result-count');
        const pageStatusEl = document.getElementById('shop-page-status');
        const searchInput = document.getElementById('shop-search');
        const priceSelect = document.getElementById('shop-price-filter');
        const sortSelect = document.getElementById('shop-sort');
        const resetBtn = document.getElementById('shop-reset-filters');
        const emptyResetBtn = document.getElementById('shop-empty-reset');
        const pillsHost = document.getElementById('shop-category-pills');
        const toolbarEl = document.querySelector('.shop-toolbar');

        if (!gridEl || !pillsHost) return;

        const pageSize = Number(CONFIG.SHOP_PAGE_SIZE) || 8;
        const state = {
            q: '',
            category: 'all',
            price: 'all',
            sort: 'newest',
            page: 1
        };

        function readStateFromUrl() {
            const params = new URLSearchParams(global.location.search);
            const categories = Storage.getCategories();

            state.q = params.get('q') || '';
            state.category = resolveCategoryParam(params.get('category'), categories);

            const priceParam = params.get('price') || 'all';
            state.price = VALID_PRICE_FILTERS.has(priceParam) ? priceParam : 'all';

            const sortParam = params.get('sort') || 'newest';
            state.sort = VALID_SORTS.has(sortParam) ? sortParam : 'newest';

            const rawPage = parseInt(params.get('page'), 10);
            state.page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
        }

        function syncControlsFromState() {
            if (searchInput) searchInput.value = state.q;
            if (priceSelect) priceSelect.value = state.price;
            if (sortSelect) sortSelect.value = state.sort;
        }

        function syncUrlFromState() {
            const params = new URLSearchParams();
            const q = state.q.trim();
            if (q) params.set('q', q);
            if (state.category !== 'all') params.set('category', state.category);
            if (state.sort !== 'newest') params.set('sort', state.sort);
            if (state.price !== 'all') params.set('price', state.price);
            if (state.page > 1) params.set('page', String(state.page));

            const qs = params.toString();
            const nextUrl = qs ? `${global.location.pathname}?${qs}` : global.location.pathname;
            global.history.replaceState(null, '', nextUrl);
        }

        function renderCategoryPills() {
            const categories = Storage.getCategories();
            const allActive = state.category === 'all';
            const pillsHtml = [
                `<button type="button"
                         class="cat-pill${allActive ? ' is-active' : ''}"
                         data-category="all"
                         aria-pressed="${allActive ? 'true' : 'false'}">Tất cả</button>`
            ];

            for (const cat of categories) {
                const isActive = state.category === cat.id;
                pillsHtml.push(
                    `<button type="button"
                             class="cat-pill${isActive ? ' is-active' : ''}"
                             data-category="${UI.escapeHtml(cat.id)}"
                             style="--card-accent:${UI.escapeHtml(cat.accent || '#E85D4A')};"
                             aria-pressed="${isActive ? 'true' : 'false'}">
                        <span class="cat-dot" aria-hidden="true"></span>
                        ${UI.escapeHtml(cat.name)}
                    </button>`
                );
            }

            pillsHost.innerHTML = pillsHtml.join('');
        }

        function renderPagination(totalPages) {
            if (totalPages <= 1) {
                paginationEl.hidden = true;
                paginationEl.innerHTML = '';
                return;
            }

            const buttons = [];
            buttons.push(
                `<button type="button"
                         class="page-btn"
                         data-page="${state.page - 1}"
                         ${state.page <= 1 ? 'disabled' : ''}
                         aria-label="Trang trước">← Trước</button>`
            );

            for (let p = 1; p <= totalPages; p++) {
                const isCurrent = p === state.page;
                buttons.push(
                    `<button type="button"
                             class="page-btn${isCurrent ? ' is-active' : ''}"
                             data-page="${p}"
                             ${isCurrent ? 'aria-current="page"' : ''}
                             aria-label="Trang ${p}">${p}</button>`
                );
            }

            buttons.push(
                `<button type="button"
                         class="page-btn"
                         data-page="${state.page + 1}"
                         ${state.page >= totalPages ? 'disabled' : ''}
                         aria-label="Trang sau">Sau →</button>`
            );

            paginationEl.innerHTML = buttons.join('');
            paginationEl.hidden = false;
        }

        function renderShop() {
            const { items, totalAll, catMap } = filterAndSortProducts(state);
            const totalMatched = items.length;
            const totalPages = Math.max(1, Math.ceil(totalMatched / pageSize));

            if (state.page > totalPages) {
                state.page = totalPages;
            }

            const startIdx = (state.page - 1) * pageSize;
            const pagedItems = items.slice(startIdx, startIdx + pageSize);

            renderCategoryPills();
            syncUrlFromState();

            if (resultCountEl) {
                const denom = totalMatched > 0 ? totalMatched : totalAll;
                resultCountEl.textContent = `Hiển thị ${pagedItems.length} / ${denom} sản phẩm`;
            }

            if (pageStatusEl) {
                if (totalMatched === 0) {
                    pageStatusEl.textContent = `Tổng kho: ${totalAll} sản phẩm`;
                } else if (totalMatched < totalAll) {
                    pageStatusEl.textContent = `Tìm thấy ${totalMatched} / ${totalAll} sản phẩm • Trang ${state.page} / ${totalPages}`;
                } else {
                    pageStatusEl.textContent = `Trang ${state.page} / ${totalPages}`;
                }
            }

            if (pagedItems.length === 0) {
                gridEl.innerHTML = '';
                gridEl.hidden = true;
                if (emptyEl) emptyEl.hidden = false;
                renderPagination(0);
                return;
            }

            if (emptyEl) emptyEl.hidden = true;
            gridEl.hidden = false;
            gridEl.innerHTML = pagedItems
                .map(product => UI.renderProductCard(product, catMap[product.categoryId] || null))
                .join('');

            renderPagination(totalPages);
        }

        function resetAllFilters() {
            state.q = '';
            state.category = 'all';
            state.price = 'all';
            state.sort = 'newest';
            state.page = 1;
            syncControlsFromState();
            renderShop();
        }

        if (searchInput) {
            searchInput.addEventListener('input', () => {
                state.q = searchInput.value;
                state.page = 1;
                renderShop();
            });
        }

        if (priceSelect) {
            priceSelect.addEventListener('change', () => {
                state.price = VALID_PRICE_FILTERS.has(priceSelect.value) ? priceSelect.value : 'all';
                state.page = 1;
                renderShop();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                state.sort = VALID_SORTS.has(sortSelect.value) ? sortSelect.value : 'newest';
                state.page = 1;
                renderShop();
            });
        }

        pillsHost.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-category]');
            if (!btn) return;
            state.category = btn.dataset.category || 'all';
            state.page = 1;
            renderShop();
        });

        paginationEl.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-page]');
            if (!btn || btn.disabled) return;
            const nextPage = parseInt(btn.dataset.page, 10);
            if (!Number.isFinite(nextPage) || nextPage < 1 || nextPage === state.page) return;
            state.page = nextPage;
            renderShop();

            if (toolbarEl) {
                const top = toolbarEl.getBoundingClientRect().top + global.scrollY - 90;
                if (global.scrollY > top) {
                    global.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
                }
            }
        });

        resetBtn?.addEventListener('click', resetAllFilters);
        emptyResetBtn?.addEventListener('click', resetAllFilters);

        global.addEventListener('popstate', () => {
            readStateFromUrl();
            syncControlsFromState();
            renderShop();
        });

        global.addEventListener('storage', (e) => {
            if (e.key === CONFIG.STORAGE_KEYS.products || e.key === CONFIG.STORAGE_KEYS.categories) {
                readStateFromUrl();
                syncControlsFromState();
                renderShop();
            }
        });

        readStateFromUrl();
        syncControlsFromState();
        renderShop();
    }

    // Trang chi tiết sản phẩm (product.html)
    function clampQuantity(rawValue, maxStock) {
        const max = Math.max(1, Number(maxStock) || 1);
        const parsed = parseInt(rawValue, 10);
        if (!Number.isFinite(parsed) || parsed < 1) return 1;
        return Math.min(max, parsed);
    }

    function initProductPage() {
        const root = document.getElementById('product-detail-root');
        const breadcrumbEl = document.getElementById('product-breadcrumb');
        const relatedSection = document.getElementById('related-section');
        const relatedGrid = document.getElementById('related-grid');
        if (!root) return;

        function renderProductNotFound() {
            document.getElementById('product-reviews').hidden = true;
            document.title = 'Không tìm thấy sản phẩm | Tủ sách HCMUE';
            if (breadcrumbEl) {
                breadcrumbEl.innerHTML = `
                    <a href="${CONFIG.pageUrl('index.html')}">Trang chủ</a>
                    <span aria-hidden="true">/</span>
                    <a href="${CONFIG.pageUrl('shop.html')}">Cửa hàng</a>
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">Không tìm thấy sản phẩm</span>
                `;
            }
            root.innerHTML = `
                <div class="empty-sketch-box">
                    <img src="${CONFIG.assetUrl('assets/doodles/book-doodle.svg')}" alt="" aria-hidden="true">
                    <h1 style="font-size:1.5rem;margin-bottom:6px;">Không tìm thấy sản phẩm</h1>
                    <p>Sản phẩm bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ khỏi Tủ sách HCMUE.</p>
                    <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
                        <a class="btn btn-accent" href="${CONFIG.pageUrl('shop.html')}">Quay lại cửa hàng</a>
                        <a class="btn btn-secondary" href="${CONFIG.pageUrl('index.html')}">Về trang chủ</a>
                    </div>
                </div>
            `;
            if (relatedSection) relatedSection.hidden = true;
        }

        function render() {
            const params = new URLSearchParams(global.location.search);
            const productId = (params.get('id') || '').trim();
            const product = productId ? Storage.getProductById(productId) : null;

            if (!product) {
                renderProductNotFound();
                return;
            }

            const categories = Storage.getCategories();
            const catMap = Object.fromEntries(categories.map(c => [c.id, c]));
            const category = catMap[product.categoryId] || null;
            const catName = category ? category.name : 'Học liệu';
            const accent = category ? category.accent : '#E85D4A';

            document.title = `${product.name} | Tủ sách HCMUE`;

            if (breadcrumbEl) {
                breadcrumbEl.innerHTML = `
                    <a href="${CONFIG.pageUrl('index.html')}">Trang chủ</a>
                    <span aria-hidden="true">/</span>
                    <a href="${CONFIG.pageUrl('shop.html')}">Cửa hàng</a>
                    <span aria-hidden="true">/</span>
                    ${category
                        ? `<a href="${CONFIG.pageUrl(`shop.html?category=${encodeURIComponent(category.id)}`)}">${UI.escapeHtml(catName)}</a>`
                        : `<span>${UI.escapeHtml(catName)}</span>`}
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">${UI.escapeHtml(product.name)}</span>
                `;
            }

            const rawGallery = Array.isArray(product.gallery)
                ? product.gallery.map(src => String(src || '').trim()).filter(Boolean)
                : [];
            const gallery = rawGallery.length > 0
                ? rawGallery
                : [String(product.image || 'assets/doodles/book-doodle.svg')];

            const imageLabel = (src, idx) => src.endsWith('-studio.webp') ? 'Minh họa góc học tập'
                : src.endsWith('-note.webp') ? 'Phiếu thông tin' : `Ảnh ${idx + 1}`;
            const effectivePrice = Storage.getEffectivePrice(product);
            const originalPrice = Number(product.price) || 0;
            const hasSale = Boolean(product.salePrice)
                && Number(product.salePrice) > 0
                && Number(product.salePrice) < originalPrice;
            const discountPct = hasSale
                ? Math.round((1 - effectivePrice / originalPrice) * 100)
                : 0;

            const stock = Math.max(0, Number(product.stock) || 0);
            const outOfStock = stock <= 0;
            const stockBadgeClass = outOfStock
                ? 'status--cancelled'
                : (stock <= 5 ? 'status--pending' : 'status--delivered');

            root.innerHTML = `
                <section class="product-detail-layout" aria-label="Chi tiết sản phẩm">
                    <div class="gallery-column">
                        <div class="gallery-main-frame">
                            ${hasSale ? `<span class="sale-sticker">-${discountPct}%</span>` : ''}
                            <img id="product-main-image" src="${UI.escapeHtml(CONFIG.assetUrl(gallery[0]))}" alt="${UI.escapeHtml(product.name)}">
                        </div>

                        <div class="gallery-thumbs" id="detail-gallery-thumbs" role="group" aria-label="Ảnh xem trước sản phẩm">
                            ${gallery.map((src, idx) => `
                                <button type="button"
                                        class="thumb-btn${idx === 0 ? ' is-active' : ''}"
                                        data-thumb-src="${UI.escapeHtml(CONFIG.assetUrl(src))}"
                                        aria-label="${imageLabel(src, idx)} · ${UI.escapeHtml(product.name)}"
                                        aria-pressed="${idx === 0 ? 'true' : 'false'}">
                                    <img src="${UI.escapeHtml(CONFIG.assetUrl(src))}" alt="">
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <div class="detail-info-card">
                        <a class="detail-cat-pill"
                           href="${CONFIG.pageUrl(`shop.html?category=${encodeURIComponent(category ? category.id : 'all')}`)}"
                           style="--card-accent:${UI.escapeHtml(accent)};">
                            <span class="cat-dot" aria-hidden="true"></span>
                            ${UI.escapeHtml(catName)}
                        </a>

                        <h1 class="detail-title">${UI.escapeHtml(product.name)}</h1>

                        <div class="detail-price-box">
                            <span class="detail-price-now">${UI.formatVND(effectivePrice)}</span>
                            ${hasSale ? `<span class="detail-price-old">${UI.formatVND(originalPrice)}</span>` : ''}
                            ${hasSale ? `<span class="sale-sticker" style="position:static;transform:rotate(-2deg);">-${discountPct}%</span>` : ''}
                        </div>

                        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px;">
                            <span class="status-badge ${stockBadgeClass}" id="detail-stock-status">
                                ${outOfStock ? 'Hết hàng' : `Còn ${stock} sản phẩm`}
                            </span>
                            ${Number(product.soldCount) > 0
                                ? `<span style="font-size:0.85rem;color:var(--ink-muted);">Đã bán ${Number(product.soldCount)}</span>`
                                : ''}
                        </div>

                        <p class="detail-desc">${UI.escapeHtml(product.description || 'Thông tin mô tả đang được cập nhật.')}</p>

                        <dl class="detail-specs">
                            <dt>Tác giả / Biên soạn</dt>
                            <dd>${UI.escapeHtml(product.author || 'Đang cập nhật')}</dd>
                            <dt>Nhà xuất bản</dt>
                            <dd>${UI.escapeHtml(product.publisher || 'Đang cập nhật')}</dd>
                            <dt>Quy cách / Số trang</dt>
                            <dd>${UI.escapeHtml(product.pages || 'Đang cập nhật')}</dd>
                            <dt>Tình trạng</dt>
                            <dd>${outOfStock ? 'Hết hàng' : `Còn ${stock} sản phẩm`}</dd>
                        </dl>

                        <div class="detail-buy-row">
                            <div class="qty-stepper" aria-label="Chọn số lượng mua">
                                <button type="button" id="detail-qty-minus" aria-label="Giảm số lượng" ${outOfStock ? 'disabled' : ''}>−</button>
                                <label class="sr-only" for="detail-qty-input">Số lượng sản phẩm</label>
                                <input type="number"
                                       id="detail-qty-input"
                                       min="1"
                                       max="${Math.max(1, stock)}"
                                       value="${clampQuantity(document.getElementById('detail-qty-input')?.value, stock)}"
                                       aria-label="Số lượng sản phẩm"
                                       ${outOfStock ? 'disabled' : ''}>
                                <button type="button" id="detail-qty-plus" aria-label="Tăng số lượng" ${outOfStock ? 'disabled' : ''}>+</button>
                            </div>

                            <button type="button" class="btn btn-primary" id="btn-add-to-cart" ${outOfStock ? 'disabled' : ''}>
                                ${outOfStock ? 'Hết hàng' : 'Thêm vào giỏ hàng'}
                            </button>

                            <button type="button" class="btn btn-accent" id="btn-buy-now" ${outOfStock ? 'disabled' : ''}>
                                Mua ngay
                            </button>
                        </div>
                    </div>
                </section>
            `;

            wireDetailEvents(product, stock);
            renderRelatedProducts(product, catMap);
            SketchShop.Feedback.renderProduct(product.id);
        }

        function wireDetailEvents(product, stock) {
            const mainImg = document.getElementById('product-main-image');
            const thumbsHost = document.getElementById('detail-gallery-thumbs');
            const minusBtn = document.getElementById('detail-qty-minus');
            const plusBtn = document.getElementById('detail-qty-plus');
            const qtyInput = document.getElementById('detail-qty-input');
            const addBtn = document.getElementById('btn-add-to-cart');
            const buyNowBtn = document.getElementById('btn-buy-now');

            if (thumbsHost && mainImg) {
                thumbsHost.addEventListener('click', (e) => {
                    const btn = e.target.closest('.thumb-btn');
                    if (!btn) return;
                    const nextSrc = btn.dataset.thumbSrc;
                    if (!nextSrc) return;

                    mainImg.src = nextSrc;
                    mainImg.alt = btn.getAttribute('aria-label');
                    thumbsHost.querySelectorAll('.thumb-btn').forEach(thumb => {
                        const active = thumb === btn;
                        thumb.classList.toggle('is-active', active);
                        thumb.setAttribute('aria-pressed', String(active));
                    });
                });
            }

            if (qtyInput && stock > 0) {
                minusBtn?.addEventListener('click', () => {
                    const current = clampQuantity(qtyInput.value, stock);
                    qtyInput.value = String(Math.max(1, current - 1));
                });

                plusBtn?.addEventListener('click', () => {
                    const current = clampQuantity(qtyInput.value, stock);
                    if (current >= stock) {
                        UI.toast(`Tồn kho chỉ còn ${stock} sản phẩm.`, 'warning');
                        qtyInput.value = String(stock);
                        return;
                    }
                    qtyInput.value = String(current + 1);
                });

                qtyInput.addEventListener('change', () => {
                    const raw = parseInt(qtyInput.value, 10);
                    if (Number.isFinite(raw) && raw > stock) {
                        UI.toast(`Tồn kho chỉ còn ${stock} sản phẩm.`, 'warning');
                    }
                    qtyInput.value = String(clampQuantity(qtyInput.value, stock));
                });
            }

            addBtn?.addEventListener('click', () => {
                if (stock <= 0) return;
                const qty = clampQuantity(qtyInput?.value, stock);
                if (qtyInput) qtyInput.value = String(qty);
                Cart.addToCart(product.id, qty);
            });

            buyNowBtn?.addEventListener('click', () => {
                if (stock <= 0) return;
                const qty = clampQuantity(qtyInput?.value, stock);
                if (qtyInput) qtyInput.value = String(qty);
                const params = new URLSearchParams({ mode: 'BUY_NOW', productId: product.id, quantity: qty });
                global.location.href = CONFIG.pageUrl(`checkout.html?${params}`);
            });
        }

        function renderRelatedProducts(product, catMap) {
            if (!relatedSection || !relatedGrid) return;
            const related = getRelatedProducts(product, 4);
            if (related.length === 0) {
                relatedSection.hidden = true;
                return;
            }
            relatedGrid.innerHTML = related
                .map(item => UI.renderProductCard(item, catMap[item.categoryId] || null))
                .join('');
            relatedSection.hidden = false;
        }

        global.addEventListener('storage', (e) => {
            if (e.key === CONFIG.STORAGE_KEYS.products || e.key === CONFIG.STORAGE_KEYS.categories) {
                render();
            } else if (e.key === CONFIG.STORAGE_KEYS.feedback) {
                const id = new URLSearchParams(global.location.search).get('id');
                if (Storage.getProductById(id)) SketchShop.Feedback.renderProduct(id);
            }
        });

        render();
    }

    document.addEventListener('DOMContentLoaded', () => {
        const page = document.body?.dataset?.page;
        if (page === 'shop') initShopPage();
        if (page === 'product') initProductPage();
    });

    SketchShop.Products = {
        matchesPriceRange,
        filterAndSortProducts,
        getRelatedProducts,
        initShopPage,
        initProductPage
    };
})(window);

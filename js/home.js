// home.js - Trang chủ: Carousel bán chạy & danh sách cửa hàng
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});
    const { CONFIG, Storage, UI } = SketchShop;

    const BESTSELLERS_MIN_ITEMS = 8;
    const HOME_SHOP_LIMIT = 8;
    const CARD_TILTS = [-0.8, 0.6, -0.5, 0.7];

    const state = {
        activeCategory: 'all'
    };

    const fallbackLookup = {
        catMap: {},
        prodMap: {}
    };

    function prefersReducedMotion() {
        return Boolean(
            global.matchMedia &&
            global.matchMedia('(prefers-reduced-motion: reduce)').matches
        );
    }

    // Ảnh dự phòng khi ảnh lỗi
    function buildFallbackCoverDataUri(accentHex) {
        const color = /^#[0-9A-F]{3,8}$/i.test(String(accentHex || '')) ? accentHex : '#E85D4A';
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220" fill="none"><rect width="180" height="220" rx="10" fill="#F6F1E7"/><rect x="10" y="10" width="160" height="200" rx="6" fill="#FFFDF8" stroke="#1E1B18" stroke-width="2.6"/><rect x="10" y="10" width="16" height="200" rx="4" fill="${color}" fill-opacity="0.28" stroke="#1E1B18" stroke-width="2.2"/><rect x="38" y="26" width="118" height="18" rx="5" fill="${color}"/><path d="M54 84 C68 78, 86 82, 94 88 C102 82, 120 78, 134 84 L134 136 C120 130, 102 134, 94 140 C86 134, 68 130, 54 136 Z" fill="#FFFDF8" stroke="#1E1B18" stroke-width="2.6" stroke-linejoin="round"/><path d="M94 88 L94 140" stroke="#1E1B18" stroke-width="2.2"/><path d="M110 81 L110 108 L115 103 L120 108 L120 81" fill="${color}" stroke="#1E1B18" stroke-width="1.8" stroke-linejoin="round"/><line x1="46" y1="164" x2="146" y2="164" stroke="#1E1B18" stroke-width="3" stroke-linecap="round"/><line x1="58" y1="180" x2="134" y2="180" stroke="#787066" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="5 5"/></svg>`;
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }

    function wireImageFallbacks(container) {
        if (!container || container.dataset.fallbackWired === '1') return;
        container.dataset.fallbackWired = '1';
        container.addEventListener('error', (e) => {
            const img = e.target;
            if (!img || img.tagName !== 'IMG' || img.dataset.fallbackApplied === '1') return;
            img.dataset.fallbackApplied = '1';
            const card = img.closest('[data-product-id]');
            const prod = card ? fallbackLookup.prodMap[card.dataset.productId] : null;
            const cat = prod ? fallbackLookup.catMap[prod.categoryId] : null;
            img.src = buildFallbackCoverDataUri(cat?.accent);
        }, true);
    }

    // Lấy 8 sản phẩm bán chạy nhất
    function pickBestsellers(products) {
        const bySoldDesc = (a, b) =>
            (Number(b.soldCount) || 0) - (Number(a.soldCount) || 0)
            || String(a.name || '').localeCompare(String(b.name || ''), 'vi');

        const marked = products.filter(p => Boolean(p.bestSeller)).sort(bySoldDesc);
        if (marked.length >= BESTSELLERS_MIN_ITEMS) {
            return marked;
        }

        const markedIds = new Set(marked.map(p => p.id));
        const fillers = products
            .filter(p => !markedIds.has(p.id))
            .sort(bySoldDesc);

        return [...marked, ...fillers].slice(0, Math.min(BESTSELLERS_MIN_ITEMS, products.length));
    }

    // Trộn đều sản phẩm theo danh mục
    function pickHomeShopProducts(categories, products, activeCategory) {
        if (activeCategory !== 'all') {
            return products.filter(p => p.categoryId === activeCategory);
        }

        const buckets = new Map();
        for (const cat of categories) {
            buckets.set(cat.id, []);
        }
        const extra = [];

        for (const prod of products) {
            if (buckets.has(prod.categoryId)) {
                buckets.get(prod.categoryId).push(prod);
            } else {
                extra.push(prod);
            }
        }

        const lists = [...buckets.values()];
        if (extra.length > 0) lists.push(extra);

        const interleaved = [];
        let round = 0;
        let hasMore = true;
        while (hasMore) {
            hasMore = false;
            for (const list of lists) {
                if (round < list.length) {
                    interleaved.push(list[round]);
                    hasMore = true;
                }
            }
            round++;
        }

        return interleaved;
    }

    function updateCarouselArrows() {
        const track = document.getElementById('bestsellers-track');
        const prevBtn = document.getElementById('btn-bestsellers-prev');
        const nextBtn = document.getElementById('btn-bestsellers-next');
        if (!track || !prevBtn || !nextBtn) return;

        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        const prevDisabled = track.scrollLeft <= 2;
        const nextDisabled = maxScroll <= 2 || track.scrollLeft >= maxScroll - 2;

        prevBtn.disabled = prevDisabled;
        prevBtn.setAttribute('aria-disabled', String(prevDisabled));
        nextBtn.disabled = nextDisabled;
        nextBtn.setAttribute('aria-disabled', String(nextDisabled));
    }

    function wireBestsellersCarousel() {
        const track = document.getElementById('bestsellers-track');
        const prevBtn = document.getElementById('btn-bestsellers-prev');
        const nextBtn = document.getElementById('btn-bestsellers-next');
        if (!track || !prevBtn || !nextBtn || track.dataset.carouselWired === '1') return;
        track.dataset.carouselWired = '1';

        function getSlideStep() {
            const firstCard = track.querySelector('.polaroid-card');
            if (!firstCard) return Math.max(240, track.clientWidth * 0.75);

            const style = global.getComputedStyle(track);
            const gap = parseFloat(style.columnGap || style.gap) || 20;
            const cardWidth = firstCard.getBoundingClientRect().width;
            const cardStride = cardWidth + gap;
            if (cardStride <= 0) return Math.max(240, track.clientWidth * 0.75);

            const visibleCount = Math.max(1, Math.floor((track.clientWidth + gap) / cardStride));
            const cardsPerSlide = visibleCount >= 3 ? 2 : 1;
            return cardStride * cardsPerSlide;
        }

        function scrollByDirection(dir) {
            const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
            if (maxScroll <= 2) return;

            const step = getSlideStep();
            let target = track.scrollLeft + dir * step;
            if (target <= step * 0.35) target = 0;
            if (target >= maxScroll - step * 0.35) target = maxScroll;
            target = Math.max(0, Math.min(maxScroll, target));

            track.scrollTo({
                left: target,
                behavior: prefersReducedMotion() ? 'auto' : 'smooth'
            });
        }

        prevBtn.addEventListener('click', () => scrollByDirection(-1));
        nextBtn.addEventListener('click', () => scrollByDirection(1));

        let scrollRaf = null;
        track.addEventListener('scroll', () => {
            if (scrollRaf) return;
            scrollRaf = requestAnimationFrame(() => {
                scrollRaf = null;
                updateCarouselArrows();
            });
        }, { passive: true });

        track.addEventListener('scrollend', updateCarouselArrows);
        global.addEventListener('resize', updateCarouselArrows);

        track.addEventListener('dragstart', (e) => {
            e.preventDefault();
        });

        track.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                scrollByDirection(-1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                scrollByDirection(1);
            }
        });

        // Kéo chuột ngang trên desktop
        let isPointerDown = false;
        let didDrag = false;
        let startX = 0;
        let startScrollLeft = 0;
        let suppressClickUntil = 0;

        track.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            if (e.target.closest('button')) return;
            isPointerDown = true;
            didDrag = false;
            startX = e.clientX;
            startScrollLeft = track.scrollLeft;
        });

        track.addEventListener('pointermove', (e) => {
            if (!isPointerDown) return;
            const dx = e.clientX - startX;
            if (!didDrag && Math.abs(dx) > 6) {
                didDrag = true;
                track.classList.add('is-dragging');
                if (typeof track.setPointerCapture === 'function') {
                    try {
                        track.setPointerCapture(e.pointerId);
                    } catch (err) {}
                }
            }
            if (didDrag) {
                track.scrollLeft = startScrollLeft - dx;
                updateCarouselArrows();
            }
        });

        function finishPointerDrag(e) {
            if (!isPointerDown) return;
            isPointerDown = false;
            if (didDrag) {
                track.classList.remove('is-dragging');
                suppressClickUntil = Date.now() + 120;
            }
            if (typeof track.hasPointerCapture === 'function' && track.hasPointerCapture(e.pointerId)) {
                try {
                    track.releasePointerCapture(e.pointerId);
                } catch (err) {}
            }
        }

        track.addEventListener('pointerup', finishPointerDrag);
        track.addEventListener('pointercancel', finishPointerDrag);

        track.addEventListener('click', (e) => {
            if (Date.now() < suppressClickUntil) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);
    }

    function renderBestsellers(categories, products) {
        const track = document.getElementById('bestsellers-track');
        const prevBtn = document.getElementById('btn-bestsellers-prev');
        const nextBtn = document.getElementById('btn-bestsellers-next');
        if (!track) return;

        const catMap = Object.fromEntries(categories.map(c => [c.id, c]));
        const bestSellers = pickBestsellers(products);

        if (bestSellers.length === 0) {
            track.innerHTML = `
                <div class="empty-sketch-box">
                    <p>Chưa có sản phẩm bán chạy để hiển thị.</p>
                    <a class="btn btn-accent" href="${CONFIG.pageUrl('shop.html')}">Tới cửa hàng</a>
                </div>
            `;
            if (prevBtn) {
                prevBtn.disabled = true;
                prevBtn.setAttribute('aria-disabled', 'true');
            }
            if (nextBtn) {
                nextBtn.disabled = true;
                nextBtn.setAttribute('aria-disabled', 'true');
            }
            return;
        }

        track.innerHTML = bestSellers.map((prod, idx) => {
            const cat = catMap[prod.categoryId] || null;
            return UI.renderProductCard(prod, cat, {
                extraClass: 'carousel-card',
                tilt: CARD_TILTS[idx % CARD_TILTS.length]
            });
        }).join('');

        requestAnimationFrame(updateCarouselArrows);
    }

    function renderHomeShop(categories, products) {
        const pillsHost = document.getElementById('home-shop-category-pills');
        const gridEl = document.getElementById('home-shop-grid');
        const countEl = document.getElementById('home-shop-count');
        const seeMoreBtn = document.getElementById('btn-home-see-more');
        if (!gridEl) return;

        if (state.activeCategory !== 'all' && !categories.some(c => c.id === state.activeCategory)) {
            state.activeCategory = 'all';
        }

        if (pillsHost) {
            const allActive = state.activeCategory === 'all';
            const pillsHtml = [
                `<button type="button"
                         class="cat-pill${allActive ? ' is-active' : ''}"
                         data-home-category="all"
                         aria-pressed="${allActive ? 'true' : 'false'}">Tất cả</button>`
            ];

            for (const cat of categories) {
                const isActive = state.activeCategory === cat.id;
                pillsHtml.push(
                    `<button type="button"
                             class="cat-pill${isActive ? ' is-active' : ''}"
                             data-home-category="${UI.escapeHtml(cat.id)}"
                             style="--card-accent:${UI.escapeHtml(cat.accent || '#E85D4A')};"
                             aria-pressed="${isActive ? 'true' : 'false'}">
                        <span class="cat-dot" aria-hidden="true"></span>
                        ${UI.escapeHtml(cat.name)}
                    </button>`
                );
            }

            pillsHost.innerHTML = pillsHtml.join('');

            if (pillsHost.dataset.homePillsWired !== '1') {
                pillsHost.dataset.homePillsWired = '1';
                pillsHost.addEventListener('click', (e) => {
                    const btn = e.target.closest('[data-home-category]');
                    if (!btn) return;
                    const nextCat = btn.dataset.homeCategory || 'all';
                    if (nextCat === state.activeCategory) return;
                    state.activeCategory = nextCat;
                    renderHomeShop(Storage.getCategories(), Storage.getProducts());
                });
            }
        }

        const catMap = Object.fromEntries(categories.map(c => [c.id, c]));
        const matched = pickHomeShopProducts(categories, products, state.activeCategory);
        const shown = matched.slice(0, HOME_SHOP_LIMIT);

        if (countEl) {
            countEl.textContent = `Hiển thị ${shown.length} / ${matched.length} sản phẩm`;
        }

        if (seeMoreBtn) {
            seeMoreBtn.setAttribute(
                'href',
                CONFIG.pageUrl(
                    state.activeCategory === 'all'
                        ? 'shop.html'
                        : `shop.html?category=${encodeURIComponent(state.activeCategory)}`
                )
            );
        }

        if (shown.length === 0) {
            gridEl.innerHTML = `
                <div class="empty-sketch-box" style="grid-column:1 / -1;">
                    <img src="${CONFIG.assetUrl('assets/doodles/book-doodle.svg')}" alt="" aria-hidden="true">
                    <h3>Chưa có sản phẩm trong danh mục này</h3>
                    <p>Hãy chọn danh mục khác hoặc nhấn Xem thêm để khám phá toàn bộ cửa hàng.</p>
                </div>
            `;
            return;
        }

        gridEl.innerHTML = shown
            .map(prod => UI.renderProductCard(prod, catMap[prod.categoryId] || null))
            .join('');
    }

    function renderHomePage() {
        const categories = Storage.getCategories();
        const products = Storage.getProducts();
        fallbackLookup.catMap = Object.fromEntries(categories.map(c => [c.id, c]));
        fallbackLookup.prodMap = Object.fromEntries(products.map(p => [p.id, p]));

        const track = document.getElementById('bestsellers-track');
        const shopGrid = document.getElementById('home-shop-grid');
        wireImageFallbacks(track);
        wireImageFallbacks(shopGrid);

        wireBestsellersCarousel();
        renderBestsellers(categories, products);
        renderHomeShop(categories, products);
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (document.body?.dataset?.page === 'home') {
            renderHomePage();
        }
    });

    global.addEventListener('storage', (e) => {
        const keys = CONFIG?.STORAGE_KEYS;
        if (keys && (e.key === keys.products || e.key === keys.categories)) {
            if (document.body?.dataset?.page === 'home') {
                renderHomePage();
            }
        }
    });
})(window);

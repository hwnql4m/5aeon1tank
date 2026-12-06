/* ==========================================================================
   MINDMAP.JS — Trang chủ Mind Map tương tác, Cây Mobile & Bán chạy nhất
   Dự án: Tủ sách HCMUE (Mind Map Sketchbook)
   ========================================================================== */
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});
    const { Storage, UI } = SketchShop;

    // Kích thước thế giới ảo 2200 × 1480 và tọa độ trung tâm
    const WORLD_W = 2200;
    const WORLD_H = 1480;
    const CENTER_X = 1100;
    const CENTER_Y = 740;

    // Giới hạn thu phóng & ngưỡng phân biệt kéo/click
    const MIN_ZOOM = 0.5;
    const MAX_ZOOM = 1.65;
    const ZOOM_STEP = 0.16;
    const DRAG_THRESHOLD = 5;

    // Ánh xạ màu mặc định sang biến CSS để tự thích ứng Light/Dark Sketchbook
    const ACCENT_TO_VAR = {
        '#E85D4A': 'var(--cat-1)',
        '#1E8A7A': 'var(--cat-2)',
        '#D98A1C': 'var(--cat-3)',
        '#2F64B8': 'var(--cat-4)',
        '#C44569': 'var(--cat-5)'
    };

    // Bố cục hữu cơ bất đối xứng cho 5 danh mục xung quanh tâm (1100, 740)
    const BRANCH_SLOTS = [
        {
            cat: { x: 750, y: 455 },
            cards: [
                { x: 355, y: 235, tilt: -4.2 },
                { x: 645, y: 225, tilt: 3.1 },
                { x: 280, y: 525, tilt: -2.4 }
            ]
        },
        {
            cat: { x: 1450, y: 445 },
            cards: [
                { x: 1555, y: 225, tilt: 3.8 },
                { x: 1845, y: 245, tilt: -3.2 },
                { x: 1895, y: 540, tilt: 2.6 }
            ]
        },
        {
            cat: { x: 1475, y: 945 },
            cards: [
                { x: 1895, y: 845, tilt: -4.4 },
                { x: 1865, y: 1140, tilt: 3.5 },
                { x: 1580, y: 1215, tilt: -2.1 }
            ]
        },
        {
            cat: { x: 985, y: 1015 },
            cards: [
                { x: 1290, y: 1225, tilt: 4.0 },
                { x: 1025, y: 1245, tilt: -3.1 },
                { x: 765, y: 1225, tilt: 2.5 }
            ]
        },
        {
            cat: { x: 660, y: 810 },
            cards: [
                { x: 280, y: 815, tilt: 3.4 },
                { x: 295, y: 1105, tilt: -4.0 },
                { x: 525, y: 1195, tilt: 2.2 }
            ]
        }
    ];

    // Các hình vẽ doodle trang trí rải tự nhiên trên nền giấy
    const DOODLE_ITEMS = [
        { src: 'assets/doodles/book-doodle.svg', x: 1095, y: 285, width: 82, rot: -6, depth: 0.035, kind: 'color' },
        { src: 'assets/doodles/star.svg', x: 105, y: 130, width: 52, rot: -12, depth: 0.05, kind: 'color' },
        { src: 'assets/doodles/arrow-loop.svg', x: 915, y: 230, width: 92, rot: 14, depth: 0.04, kind: 'ink' },
        { src: 'assets/doodles/sparkle.svg', x: 1310, y: 220, width: 54, rot: 8, depth: 0.055, kind: 'color' },
        { src: 'assets/doodles/paperclip.svg', x: 2095, y: 680, width: 40, rot: 18, depth: 0.045, kind: 'ink' },
        { src: 'assets/doodles/star.svg', x: 1275, y: 955, width: 46, rot: 15, depth: 0.03, kind: 'color' },
        { src: 'assets/doodles/sparkle.svg', x: 110, y: 1015, width: 50, rot: -10, depth: 0.05, kind: 'color' },
        { src: 'assets/doodles/arrow-loop.svg', x: 870, y: 615, width: 84, rot: 165, depth: 0.035, kind: 'ink' },
        { src: 'assets/doodles/book-doodle.svg', x: 2055, y: 1365, width: 74, rot: 10, depth: 0.04, kind: 'color' },
        { src: 'assets/doodles/paperclip.svg', x: 130, y: 1365, width: 40, rot: -22, depth: 0.045, kind: 'ink' }
    ];

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function prefersReducedMotion() {
        return Boolean(
            global.matchMedia &&
            global.matchMedia('(prefers-reduced-motion: reduce)').matches
        );
    }

    function resolveBranchColor(category, index) {
        const raw = String(category?.accent || '').trim().toUpperCase();
        if (ACCENT_TO_VAR[raw]) return ACCENT_TO_VAR[raw];
        if (raw && /^#[0-9A-F]{3,8}$/i.test(raw)) return raw;
        return `var(--cat-${(index % 5) + 1})`;
    }

    // Chọn tối đa 3 sản phẩm nổi bật (featured: true), bổ sung sản phẩm cùng danh mục nếu thiếu
    function pickBranchProducts(categoryId, products) {
        const inCategory = products.filter(p => p.categoryId === categoryId);
        const featured = inCategory.filter(p => Boolean(p.featured));
        const others = inCategory.filter(p => !p.featured);
        return featured.concat(others).slice(0, 3);
    }

    // Đảm bảo các nút danh mục và thẻ sản phẩm không đè lên nhau kể cả khi Admin thêm nhiều danh mục
    function resolveCollisions(items) {
        const centerBox = { x: CENTER_X, y: CENTER_Y, hw: 152, hh: 152, fixed: true };
        const all = [centerBox, ...items];
        const minGap = 24;

        for (let pass = 0; pass < 90; pass++) {
            let moved = false;
            for (let i = 0; i < all.length; i++) {
                for (let j = i + 1; j < all.length; j++) {
                    const a = all[i];
                    const b = all[j];
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const reqX = a.hw + b.hw + minGap;
                    const reqY = a.hh + b.hh + minGap;
                    const overlapX = reqX - Math.abs(dx);
                    const overlapY = reqY - Math.abs(dy);

                    if (overlapX > 0 && overlapY > 0) {
                        moved = true;
                        let pushX = 0;
                        let pushY = 0;
                        if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) {
                            pushX = reqX * 0.5;
                            pushY = reqY * 0.5;
                        } else if (overlapX < overlapY) {
                            pushX = (dx >= 0 ? 1 : -1) * overlapX;
                        } else {
                            pushY = (dy >= 0 ? 1 : -1) * overlapY;
                        }

                        if (a.fixed) {
                            b.x += pushX;
                            b.y += pushY;
                        } else if (b.fixed) {
                            a.x -= pushX;
                            a.y -= pushY;
                        } else {
                            a.x -= pushX * 0.5;
                            a.y -= pushY * 0.5;
                            b.x += pushX * 0.5;
                            b.y += pushY * 0.5;
                        }
                    }
                }
            }

            // Giữ các phần tử trong biên thế giới ảo 2200 × 1480
            for (const item of items) {
                const padX = item.hw + 28;
                const padY = item.hh + 28;
                item.x = clamp(item.x, padX, WORLD_W - padX);
                item.y = clamp(item.y, padY, WORLD_H - padY);
            }

            if (!moved) break;
        }
    }

    // Tính tọa độ bố trí cho toàn bộ danh mục và tối đa 3 sản phẩm mỗi nhánh
    function buildLayoutData(categories, products) {
        const useBespoke = categories.length <= BRANCH_SLOTS.length;
        const branches = [];
        const collisionItems = [];

        categories.forEach((cat, idx) => {
            const branchProds = pickBranchProducts(cat.id, products);
            const branchColor = resolveBranchColor(cat, idx);
            const totalInCat = products.filter(p => p.categoryId === cat.id).length;

            let catBox;
            let cardBoxes;

            if (useBespoke) {
                const slot = BRANCH_SLOTS[idx];
                catBox = {
                    x: slot.cat.x,
                    y: slot.cat.y,
                    hw: 112,
                    hh: 48
                };
                cardBoxes = branchProds.map((prod, pIdx) => {
                    const cardSlot = slot.cards[pIdx] || slot.cards[slot.cards.length - 1];
                    return {
                        product: prod,
                        x: cardSlot.x,
                        y: cardSlot.y,
                        tilt: cardSlot.tilt,
                        hw: 98,
                        hh: 122
                    };
                });
            } else {
                // Bố trí rẽ quạt theo góc động nếu Admin thêm > 5 danh mục
                const angle = -Math.PI * 0.78 + (idx * Math.PI * 2) / categories.length;
                const jitter = idx % 2 === 0 ? 1 : 0.92;
                catBox = {
                    x: CENTER_X + Math.cos(angle) * 410 * jitter,
                    y: CENTER_Y + Math.sin(angle) * 280 * jitter,
                    hw: 112,
                    hh: 48
                };
                cardBoxes = branchProds.map((prod, pIdx) => {
                    const spread = branchProds.length === 1
                        ? 0
                        : (pIdx - (branchProds.length - 1) / 2) * 0.34;
                    const cardAngle = angle + spread;
                    const tilt = ((idx + pIdx) % 2 === 0 ? 1 : -1) * (2.2 + ((idx + pIdx) % 3));
                    return {
                        product: prod,
                        x: CENTER_X + Math.cos(cardAngle) * 790,
                        y: CENTER_Y + Math.sin(cardAngle) * 535,
                        tilt,
                        hw: 98,
                        hh: 122
                    };
                });
            }

            collisionItems.push(catBox, ...cardBoxes);
            branches.push({
                category: cat,
                color: branchColor,
                totalCount: totalInCat,
                catBox,
                cardBoxes
            });
        });

        resolveCollisions(collisionItems);
        return branches;
    }

    // Tạo đường cong Bézier bậc 3 hữu cơ nối hai điểm
    function buildOrganicBezier(x1, y1, x2, y2, sign = 1, ratio = 0.14) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist;
        const ny = dx / dist;
        const bow = sign * Math.min(62, dist * ratio);

        const cp1x = Math.round(x1 + dx * 0.34 + nx * bow);
        const cp1y = Math.round(y1 + dy * 0.34 + ny * bow * 0.85);
        const cp2x = Math.round(x1 + dx * 0.68 - nx * bow * 0.45);
        const cp2y = Math.round(y1 + dy * 0.68 - ny * bow * 0.45);

        return `M ${Math.round(x1)} ${Math.round(y1)} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${Math.round(x2)} ${Math.round(y2)}`;
    }

    // Dựng HTML của thẻ sản phẩm Polaroid (dùng chung cho Mind Map Desktop & cây Mobile)
    function createProductCardMarkup(product, category, branchColor, options = {}) {
        const effective = Storage.getEffectivePrice(product);
        const hasSale = product.salePrice && Number(product.salePrice) < Number(product.price);
        const discountPct = hasSale
            ? Math.round((1 - Number(product.salePrice) / Number(product.price)) * 100)
            : 0;
        const outOfStock = (Number(product.stock) || 0) <= 0;
        const detailUrl = `product.html?id=${encodeURIComponent(product.id)}`;
        const tilt = Number(options.tilt || 0).toFixed(1);
        const mobileMode = Boolean(options.mobile);

        if (mobileMode) {
            return `
                <article class="mobile-polaroid"
                         style="--card-accent:${UI.escapeHtml(branchColor)};--card-tilt:${tilt}deg;"
                         data-product-id="${UI.escapeHtml(product.id)}"
                         data-detail-url="${UI.escapeHtml(detailUrl)}">
                    <span class="washi-tape" aria-hidden="true"></span>
                    ${hasSale ? `<span class="sale-sticker">-${discountPct}%</span>` : ''}
                    <a class="mobile-polaroid-media" href="${detailUrl}" aria-label="Xem chi tiết ${UI.escapeHtml(product.name)}">
                        <img src="${UI.escapeHtml(product.image)}" alt="${UI.escapeHtml(product.name)}">
                    </a>
                    <div class="mobile-polaroid-info">
                        <h3 class="mobile-polaroid-title">
                            <a href="${detailUrl}">${UI.escapeHtml(product.name)}</a>
                        </h3>
                        <div class="mobile-polaroid-bottom">
                            <div class="polaroid-prices">
                                <span class="price-current">${UI.formatVND(effective)}</span>
                                ${hasSale ? `<span class="price-old">${UI.formatVND(product.price)}</span>` : ''}
                                ${outOfStock ? `<span class="out-of-stock-tag">Hết hàng</span>` : ''}
                            </div>
                            <button type="button"
                                    class="btn btn-sm ${outOfStock ? 'btn-secondary' : 'btn-primary'}"
                                    data-add-cart="${UI.escapeHtml(product.id)}"
                                    ${outOfStock ? 'disabled' : ''}
                                    aria-label="Thêm ${UI.escapeHtml(product.name)} vào giỏ hàng">
                                ${outOfStock ? 'Hết' : '+ Giỏ'}
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }

        return `
            <article class="polaroid-card mm-card"
                     style="--card-accent:${UI.escapeHtml(branchColor)};--card-tilt:${tilt}deg;"
                     tabindex="0"
                     data-product-id="${UI.escapeHtml(product.id)}"
                     data-branch-id="${UI.escapeHtml(category.id)}"
                     data-detail-url="${UI.escapeHtml(detailUrl)}"
                     aria-label="${UI.escapeHtml(product.name)} – ${UI.formatVND(effective)}">
                <span class="washi-tape" aria-hidden="true"></span>
                ${hasSale ? `<span class="sale-sticker">-${discountPct}%</span>` : ''}
                <a class="polaroid-media" href="${detailUrl}" draggable="false" aria-label="Xem chi tiết ${UI.escapeHtml(product.name)}">
                    <img src="${UI.escapeHtml(product.image)}" alt="${UI.escapeHtml(product.name)}" draggable="false">
                </a>
                <h3 class="polaroid-title">
                    <a href="${detailUrl}" draggable="false">${UI.escapeHtml(product.name)}</a>
                </h3>
                <div class="polaroid-footer">
                    <div class="polaroid-prices">
                        <span class="price-current">${UI.formatVND(effective)}</span>
                        ${hasSale ? `<span class="price-old">${UI.formatVND(product.price)}</span>` : ''}
                        ${outOfStock ? `<span class="out-of-stock-tag">Hết hàng</span>` : ''}
                    </div>
                    <button type="button"
                            class="btn btn-sm ${outOfStock ? 'btn-secondary' : 'btn-primary'}"
                            data-add-cart="${UI.escapeHtml(product.id)}"
                            ${outOfStock ? 'disabled' : ''}
                            aria-label="Thêm ${UI.escapeHtml(product.name)} vào giỏ hàng">
                        ${outOfStock ? 'Hết' : '+ Giỏ'}
                    </button>
                </div>
            </article>
        `;
    }

    // Ảnh bìa SVG dự phòng khi tệp ảnh sản phẩm bị lỗi tải hoặc lỗi XML
    function buildFallbackCoverDataUri(title, accentHex) {
        const color = /^#[0-9A-F]{3,8}$/i.test(String(accentHex || '')) ? accentHex : '#E85D4A';
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220" fill="none"><rect width="180" height="220" rx="10" fill="#F6F1E7"/><rect x="10" y="10" width="160" height="200" rx="6" fill="#FFFDF8" stroke="#1E1B18" stroke-width="2.6"/><rect x="10" y="10" width="16" height="200" rx="4" fill="${color}" fill-opacity="0.28" stroke="#1E1B18" stroke-width="2.2"/><rect x="38" y="26" width="118" height="18" rx="5" fill="${color}"/><path d="M54 84 C68 78, 86 82, 94 88 C102 82, 120 78, 134 84 L134 136 C120 130, 102 134, 94 140 C86 134, 68 130, 54 136 Z" fill="#FFFDF8" stroke="#1E1B18" stroke-width="2.6" stroke-linejoin="round"/><path d="M94 88 L94 140" stroke="#1E1B18" stroke-width="2.2"/><path d="M110 81 L110 108 L115 103 L120 108 L120 81" fill="${color}" stroke="#1E1B18" stroke-width="1.8" stroke-linejoin="round"/><line x1="46" y1="164" x2="146" y2="164" stroke="#1E1B18" stroke-width="3" stroke-linecap="round"/><line x1="58" y1="180" x2="134" y2="180" stroke="#787066" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="5 5"/></svg>`;
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }

    function wireImageFallbacks(container) {
        if (!container) return;
        container.addEventListener('error', (e) => {
            const img = e.target;
            if (!img || img.tagName !== 'IMG' || img.dataset.fallbackApplied === '1') return;
            img.dataset.fallbackApplied = '1';
            const card = img.closest('[data-product-id]');
            const prod = card ? fallbackLookup.prodMap[card.dataset.productId] : null;
            const cat = prod ? fallbackLookup.catMap[prod.categoryId] : null;
            img.src = buildFallbackCoverDataUri(prod?.name || img.alt, cat?.accent);
        }, true);
    }

    // Gắn sự kiện click thẻ -> mở trang sản phẩm, và nút + Giỏ dùng stopPropagation
    function wireProductCardInteractions(container) {
        if (!container) return;

        container.querySelectorAll('[data-add-cart]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Chặn nổi bọt để không kích hoạt chuyển trang của thẻ cha (và xử lý thêm giỏ tại đây)
                e.stopPropagation();
                if (btn.disabled) return;
                const productId = btn.dataset.addCart;
                if (SketchShop.Cart && productId) {
                    SketchShop.Cart.addToCart(productId, 1);
                }
            });
        });

        container.querySelectorAll('.mm-card, .mobile-polaroid').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('[data-add-cart], a, button')) return;
                const url = card.dataset.detailUrl;
                if (url) {
                    window.location.href = url;
                }
            });

            if (card.classList.contains('mm-card')) {
                card.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' && e.target === card) {
                        e.preventDefault();
                        const url = card.dataset.detailUrl;
                        if (url) {
                            window.location.href = url;
                        }
                    }
                });
            }
        });
    }

    // Hiệu ứng tự vẽ các đường cong SVG bằng getTotalLength()
    function animateSvgPaths(svgEl) {
        if (!svgEl) return;
        const paths = Array.from(svgEl.querySelectorAll('path.mm-edge'));
        const reduced = prefersReducedMotion();

        paths.forEach((path, idx) => {
            const length = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 0;
            const isDashed = path.classList.contains('mm-edge--product');

            if (reduced || !length) {
                path.style.strokeDasharray = isDashed ? '7 6' : 'none';
                path.style.strokeDashoffset = '0';
                return;
            }

            path.style.transition = 'none';
            path.style.strokeDasharray = `${length}`;
            path.style.strokeDashoffset = `${length}`;
            path.dataset.pathLength = String(length);
        });

        if (reduced) return;

        // Ép trình duyệt chốt trạng thái nét vẽ ban đầu trước khi bật transition
        svgEl.getBoundingClientRect();

        // Kích hoạt chuyển động vẽ ở khung hình tiếp theo
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                paths.forEach((path, idx) => {
                    const isDashed = path.classList.contains('mm-edge--product');
                    const delay = path.classList.contains('mm-edge--trunk')
                        ? idx * 55
                        : 260 + (idx % 6) * 55;

                    path.style.transition = '';
                    path.style.transitionDelay = `${delay}ms`;
                    path.style.strokeDashoffset = '0';

                    const restoreDashed = () => {
                        path.style.transitionDelay = '';
                        if (isDashed) {
                            path.style.strokeDasharray = '7 6';
                        } else {
                            path.style.strokeDasharray = '';
                        }
                    };

                    path.addEventListener('transitionend', (ev) => {
                        if (ev.propertyName === 'stroke-dashoffset') {
                            restoreDashed();
                        }
                    }, { once: true });

                    // Dự phòng trường hợp tab bị ẩn không bắn transitionend
                    setTimeout(restoreDashed, 1400 + delay);
                });
            });
        });
    }

    let mindmapAbortController = null;
    const fallbackLookup = { prodMap: {}, catMap: {} };

    // Khởi tạo toàn bộ sân khấu Mind Map trên Desktop
    function initDesktopMindMap(categories, products) {
        if (mindmapAbortController) {
            mindmapAbortController.abort();
        }
        mindmapAbortController = new AbortController();
        const { signal } = mindmapAbortController;
        const viewport = document.getElementById('mindmap-viewport');
        const world = document.getElementById('mindmap-world');
        const svg = document.getElementById('mindmap-svg');
        const doodlesLayer = document.getElementById('mindmap-doodles');
        const nodesLayer = document.getElementById('mindmap-nodes');
        const quickCatsEl = document.getElementById('mindmap-quick-cats');
        const branchBanner = document.getElementById('mindmap-branch-banner');
        const branchCta = document.getElementById('mindmap-branch-cta');
        const clearBranchBtn = document.getElementById('btn-mindmap-clear-branch');
        const zoomInBtn = document.getElementById('btn-mindmap-zoom-in');
        const zoomOutBtn = document.getElementById('btn-mindmap-zoom-out');
        const zoomReadout = document.getElementById('mindmap-zoom-value');
        const centerBtn = document.getElementById('btn-mindmap-center');

        if (!viewport || !world || !svg || !nodesLayer) return null;

        const branches = buildLayoutData(categories, products);
        const branchMap = new Map(branches.map(b => [b.category.id, b]));

        // 1. Dựng đường cong SVG Bézier bậc 3 (Tâm -> Danh mục & Danh mục -> Sản phẩm)
        const svgNs = 'http://www.w3.org/2000/svg';
        svg.replaceChildren();

        branches.forEach((branch, bIdx) => {
            const trunkSign = bIdx % 2 === 0 ? 1 : -1;
            const trunkPath = document.createElementNS(svgNs, 'path');
            trunkPath.setAttribute('class', 'mm-edge mm-edge--trunk');
            trunkPath.setAttribute('stroke', branch.color);
            trunkPath.setAttribute('data-branch-id', branch.category.id);
            trunkPath.setAttribute(
                'd',
                buildOrganicBezier(CENTER_X, CENTER_Y, branch.catBox.x, branch.catBox.y, trunkSign, 0.14)
            );
            svg.appendChild(trunkPath);

            branch.cardBoxes.forEach((cardBox, cIdx) => {
                const subSign = (bIdx + cIdx) % 2 === 0 ? 1 : -1;
                const prodPath = document.createElementNS(svgNs, 'path');
                prodPath.setAttribute('class', 'mm-edge mm-edge--product');
                prodPath.setAttribute('stroke', branch.color);
                prodPath.setAttribute('data-branch-id', branch.category.id);
                prodPath.setAttribute(
                    'd',
                    buildOrganicBezier(branch.catBox.x, branch.catBox.y, cardBox.x, cardBox.y, subSign, 0.16)
                );
                svg.appendChild(prodPath);
            });
        });

        // 2. Dựng doodles trang trí trong thế giới ảo
        if (doodlesLayer) {
            doodlesLayer.innerHTML = DOODLE_ITEMS.map(d => `
                <img class="mindmap-doodle mindmap-doodle--${d.kind}"
                     src="${UI.escapeHtml(d.src)}"
                     alt=""
                     draggable="false"
                     data-depth="${d.depth}"
                     style="--dx:${d.x}px;--dy:${d.y}px;--dw:${d.width}px;--doodle-rot:${d.rot}deg;">
            `).join('');
        }

        // 3. Dựng nút trung tâm + nút danh mục + thẻ sản phẩm Polaroid
        const centerHtml = `
            <div class="mindmap-center" data-world-x="${CENTER_X}" data-world-y="${CENTER_Y}">
                <div class="mindmap-center-inner">
                    <img class="mindmap-center-mascot" src="assets/doodles/mascot.svg" alt="Mascot Tủ sách HCMUE" draggable="false">
                    <h2 class="mindmap-center-title">${UI.escapeHtml(SketchShop.CONFIG?.SHOP_NAME || 'Tủ sách HCMUE')}</h2>
                    <p class="mindmap-center-desc">Giáo trình chuẩn giảng đường &amp; sổ tay phác thảo cho sinh viên Sư phạm.</p>
                    <a class="btn btn-sm btn-accent" href="shop.html" draggable="false">Mở cửa hàng →</a>
                </div>
            </div>
        `;

        const branchesHtml = branches.map(branch => {
            const cat = branch.category;
            const catNode = `
                <button type="button"
                        class="mm-category-node"
                        style="--branch-color:${UI.escapeHtml(branch.color)};left:${Math.round(branch.catBox.x)}px;top:${Math.round(branch.catBox.y)}px;"
                        data-branch-id="${UI.escapeHtml(cat.id)}"
                        data-world-x="${Math.round(branch.catBox.x)}"
                        data-world-y="${Math.round(branch.catBox.y)}"
                        aria-pressed="false"
                        aria-label="Danh mục ${UI.escapeHtml(cat.name)}, ${branch.totalCount} sản phẩm">
                    <span class="mm-cat-name">${UI.escapeHtml(cat.name)}</span>
                    <span class="mm-cat-meta">
                        <span class="cat-dot" aria-hidden="true"></span>
                        <span>${branch.totalCount} sản phẩm</span>
                    </span>
                </button>
            `;

            const cardsHtml = branch.cardBoxes.map(cardBox => `
                <div class="mm-card-slot"
                     style="left:${Math.round(cardBox.x)}px;top:${Math.round(cardBox.y)}px;"
                     data-branch-id="${UI.escapeHtml(cat.id)}"
                     data-world-x="${Math.round(cardBox.x)}"
                     data-world-y="${Math.round(cardBox.y)}">
                    ${createProductCardMarkup(cardBox.product, cat, branch.color, { tilt: cardBox.tilt })}
                </div>
            `).join('');

            return catNode + cardsHtml;
        }).join('');

        nodesLayer.innerHTML = centerHtml + branchesHtml;
        wireProductCardInteractions(nodesLayer);

        // 4. Dựng thanh nhảy nhanh danh mục ở góc trên
        if (quickCatsEl) {
            quickCatsEl.innerHTML = branches.map(branch => `
                <button type="button"
                        class="quick-cat-pill"
                        style="--branch-color:${UI.escapeHtml(branch.color)};"
                        data-quick-cat="${UI.escapeHtml(branch.category.id)}"
                        aria-pressed="false">
                    <span class="cat-dot" aria-hidden="true"></span>
                    <span>${UI.escapeHtml(branch.category.name)}</span>
                </button>
            `).join('');
        }

        // Trạng thái camera pan/zoom
        const state = {
            panX: 0,
            panY: 0,
            scale: 0.65,
            activeBranchId: null,
            animRaf: null,
            suppressClick: false
        };

        function getViewportSize() {
            const rect = viewport.getBoundingClientRect();
            return {
                width: rect.width || viewport.clientWidth || 1200,
                height: rect.height || viewport.clientHeight || 640
            };
        }

        function computeDefaultCamera() {
            const { width: vpW, height: vpH } = getViewportSize();
            const topClearance = 66;
            const bottomClearance = 34;
            const availW = Math.max(320, vpW - 44);
            const availH = Math.max(320, vpH - topClearance - bottomClearance);
            const scale = clamp(Math.min(availW / 1840, availH / 1280), MIN_ZOOM, 0.74);
            const panX = vpW / 2 - CENTER_X * scale;
            const panY = topClearance + availH / 2 - CENTER_Y * scale;
            return { panX, panY, scale };
        }

        function clampCamera(panX, panY, scale) {
            const { width: vpW, height: vpH } = getViewportSize();
            const worldScaledW = WORLD_W * scale;
            const worldScaledH = WORLD_H * scale;
            const margin = 90;

            const minX = worldScaledW >= vpW
                ? vpW - worldScaledW - margin
                : (vpW - worldScaledW) / 2 - 160;
            const maxX = worldScaledW >= vpW
                ? margin
                : (vpW - worldScaledW) / 2 + 160;

            const minY = worldScaledH >= vpH
                ? vpH - worldScaledH - margin
                : (vpH - worldScaledH) / 2 - 120;
            const maxY = worldScaledH >= vpH
                ? margin
                : (vpH - worldScaledH) / 2 + 120;

            return {
                panX: clamp(panX, minX, maxX),
                panY: clamp(panY, minY, maxY),
                scale: clamp(scale, MIN_ZOOM, MAX_ZOOM)
            };
        }

        function applyCamera(panX, panY, scale) {
            const clamped = clampCamera(panX, panY, scale);
            state.panX = clamped.panX;
            state.panY = clamped.panY;
            state.scale = clamped.scale;

            world.style.transform = `translate3d(${state.panX.toFixed(2)}px, ${state.panY.toFixed(2)}px, 0) scale(${state.scale.toFixed(4)})`;

            if (zoomReadout) {
                zoomReadout.textContent = `${Math.round(state.scale * 100)}%`;
            }
            if (zoomInBtn) zoomInBtn.disabled = state.scale >= MAX_ZOOM - 0.005;
            if (zoomOutBtn) zoomOutBtn.disabled = state.scale <= MIN_ZOOM + 0.005;
        }

        function stopCameraAnimation() {
            if (state.animRaf) {
                cancelAnimationFrame(state.animRaf);
                state.animRaf = null;
            }
        }

        function animateToCamera(targetPanX, targetPanY, targetScale, duration = 420) {
            stopCameraAnimation();
            const target = clampCamera(targetPanX, targetPanY, targetScale);

            if (prefersReducedMotion() || duration <= 0) {
                applyCamera(target.panX, target.panY, target.scale);
                return;
            }

            const startX = state.panX;
            const startY = state.panY;
            const startScale = state.scale;
            const startTime = performance.now();

            function step(now) {
                const t = clamp((now - startTime) / duration, 0, 1);
                const ease = 1 - Math.pow(1 - t, 3);
                applyCamera(
                    startX + (target.panX - startX) * ease,
                    startY + (target.panY - startY) * ease,
                    startScale + (target.scale - startScale) * ease
                );
                if (t < 1) {
                    state.animRaf = requestAnimationFrame(step);
                } else {
                    state.animRaf = null;
                }
            }

            state.animRaf = requestAnimationFrame(step);
        }

        function zoomAroundPoint(nextScale, vx, vy) {
            const targetScale = clamp(nextScale, MIN_ZOOM, MAX_ZOOM);
            const wx = (vx - state.panX) / state.scale;
            const wy = (vy - state.panY) / state.scale;
            const nextPanX = vx - wx * targetScale;
            const nextPanY = vy - wy * targetScale;
            applyCamera(nextPanX, nextPanY, targetScale);
        }

        function setActiveBranch(catId) {
            state.activeBranchId = catId || null;
            const hasActive = Boolean(state.activeBranchId);
            world.classList.toggle('has-active-branch', hasActive);

            world.querySelectorAll('[data-branch-id]').forEach(el => {
                const match = hasActive && el.getAttribute('data-branch-id') === state.activeBranchId;
                el.classList.toggle('is-active', match);
                if (el.classList.contains('mm-category-node')) {
                    el.setAttribute('aria-pressed', String(match));
                }
            });

            if (quickCatsEl) {
                quickCatsEl.querySelectorAll('[data-quick-cat]').forEach(pill => {
                    const match = hasActive && pill.dataset.quickCat === state.activeBranchId;
                    pill.classList.toggle('is-active', match);
                    pill.setAttribute('aria-pressed', String(match));
                });
            }

            if (branchBanner && branchCta) {
                const activeBranch = hasActive ? branchMap.get(state.activeBranchId) : null;
                if (activeBranch) {
                    branchBanner.hidden = false;
                    branchBanner.style.setProperty('--branch-color', activeBranch.color);
                    branchCta.href = `shop.html?category=${encodeURIComponent(activeBranch.category.id)}`;
                    branchCta.textContent = `Xem tất cả ${activeBranch.category.name} →`;
                } else {
                    branchBanner.hidden = true;
                }
            }
        }

        function focusBranch(catId) {
            const branch = branchMap.get(catId);
            if (!branch) return;

            setActiveBranch(catId);

            // Tính khung bao quanh nút danh mục và các thẻ sản phẩm thuộc nhánh
            let minX = branch.catBox.x - branch.catBox.hw;
            let maxX = branch.catBox.x + branch.catBox.hw;
            let minY = branch.catBox.y - branch.catBox.hh;
            let maxY = branch.catBox.y + branch.catBox.hh;

            for (const c of branch.cardBoxes) {
                minX = Math.min(minX, c.x - c.hw);
                maxX = Math.max(maxX, c.x + c.hw);
                minY = Math.min(minY, c.y - c.hh);
                maxY = Math.max(maxY, c.y + c.hh);
            }

            const { width: vpW, height: vpH } = getViewportSize();
            const topPad = 104;
            const bottomPad = 68;
            const sidePad = 48;
            const availW = Math.max(260, vpW - sidePad * 2);
            const availH = Math.max(240, vpH - topPad - bottomPad);
            const boxW = Math.max(200, maxX - minX);
            const boxH = Math.max(200, maxY - minY);

            const targetScale = clamp(Math.min(availW / boxW, availH / boxH), 0.65, 1.15);
            const focusWorldX = (minX + maxX) / 2;
            const focusWorldY = (minY + maxY) / 2;
            const targetPanX = vpW / 2 - focusWorldX * targetScale;
            const targetPanY = topPad + availH / 2 - focusWorldY * targetScale;

            animateToCamera(targetPanX, targetPanY, targetScale, 460);
        }

        function resetToCenter() {
            setActiveBranch(null);
            const def = computeDefaultCamera();
            animateToCamera(def.panX, def.panY, def.scale, 420);
        }

        function ensureWorldPointVisible(wx, wy) {
            const { width: vpW, height: vpH } = getViewportSize();
            const targetScale = Math.max(state.scale, 0.78);
            const sx = state.panX + wx * state.scale;
            const sy = state.panY + wy * state.scale;

            const marginX = 120;
            const topSafe = 115;
            const bottomSafe = 120;

            const outOfView =
                sx < marginX ||
                sx > vpW - marginX ||
                sy < topSafe ||
                sy > vpH - bottomSafe ||
                state.scale < 0.72;

            if (outOfView) {
                const nextPanX = vpW / 2 - wx * targetScale;
                const nextPanY = (topSafe + (vpH - topSafe - bottomSafe) / 2) - wy * targetScale;
                animateToCamera(nextPanX, nextPanY, targetScale, 320);
            }
        }

        // 5. Sự kiện Pan bằng chuột / cảm ứng (bỏ qua kéo < 5px và nút/link bên trong)
        let pointerState = null;

            viewport.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            if (e.target.closest('.mindmap-hud, .mindmap-topbar, [data-add-cart]')) return;

            stopCameraAnimation();
            pointerState = {
                pointerId: e.pointerId,
                startX: e.clientX,
                startY: e.clientY,
                startPanX: state.panX,
                startPanY: state.panY,
                dragging: false
            };
        }, { signal });

        viewport.addEventListener('pointermove', (e) => {
            if (!pointerState || e.pointerId !== pointerState.pointerId) return;
            const dx = e.clientX - pointerState.startX;
            const dy = e.clientY - pointerState.startY;

            if (!pointerState.dragging && Math.hypot(dx, dy) >= DRAG_THRESHOLD) {
                pointerState.dragging = true;
                viewport.classList.add('is-grabbing');
                if (typeof viewport.setPointerCapture === 'function') {
                    try {
                        viewport.setPointerCapture(pointerState.pointerId);
                    } catch {
                        // Bỏ qua nếu trình duyệt không hỗ trợ capture cho target
                    }
                }
            }

            if (pointerState.dragging) {
                applyCamera(pointerState.startPanX + dx, pointerState.startPanY + dy, state.scale);
            }
        }, { signal });

        function finishPointer(e) {
            if (!pointerState || e.pointerId !== pointerState.pointerId) return;
            const wasDragging = pointerState.dragging;
            if (wasDragging) {
                state.suppressClick = true;
                setTimeout(() => {
                    state.suppressClick = false;
                }, 60);
            }
            viewport.classList.remove('is-grabbing');
            pointerState = null;
        }

        viewport.addEventListener('pointerup', finishPointer, { signal });
        viewport.addEventListener('pointercancel', finishPointer, { signal });

        // Chặn click vô tình ngay sau khi kéo pan
        viewport.addEventListener('click', (e) => {
            if (state.suppressClick) {
                e.preventDefault();
                e.stopPropagation();
                state.suppressClick = false;
            }
        }, { capture: true, signal });

        // 6. Sự kiện lăn chuột để zoom quanh con trỏ
        viewport.addEventListener('wheel', (e) => {
            e.preventDefault();
            stopCameraAnimation();
            const rect = viewport.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;
            const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
            zoomAroundPoint(state.scale * factor, mx, my);
        }, { passive: false, signal });

        // 7. Nút HUD (+/-, Về trung tâm) & Quick Categories & Category Nodes
        zoomInBtn?.addEventListener('click', () => {
            stopCameraAnimation();
            const { width, height } = getViewportSize();
            const next = clamp(state.scale + ZOOM_STEP, MIN_ZOOM, MAX_ZOOM);
            const wx = (width / 2 - state.panX) / state.scale;
            const wy = (height / 2 - state.panY) / state.scale;
            animateToCamera(width / 2 - wx * next, height / 2 - wy * next, next, 220);
        }, { signal });

        zoomOutBtn?.addEventListener('click', () => {
            stopCameraAnimation();
            const { width, height } = getViewportSize();
            const next = clamp(state.scale - ZOOM_STEP, MIN_ZOOM, MAX_ZOOM);
            const wx = (width / 2 - state.panX) / state.scale;
            const wy = (height / 2 - state.panY) / state.scale;
            animateToCamera(width / 2 - wx * next, height / 2 - wy * next, next, 220);
        }, { signal });

        centerBtn?.addEventListener('click', resetToCenter, { signal });
        clearBranchBtn?.addEventListener('click', () => setActiveBranch(null), { signal });

        quickCatsEl?.addEventListener('click', (e) => {
            const pill = e.target.closest('[data-quick-cat]');
            if (pill) {
                focusBranch(pill.dataset.quickCat);
            }
        }, { signal });

        nodesLayer.addEventListener('click', (e) => {
            const catBtn = e.target.closest('.mm-category-node');
            if (catBtn && catBtn.dataset.branchId) {
                focusBranch(catBtn.dataset.branchId);
            }
        }, { signal });

        // 8. Hỗ trợ bàn phím: tự pan vào khung nhìn khi Tab tới nút danh mục hoặc thẻ sản phẩm
        viewport.addEventListener('scroll', () => {
            if (viewport.scrollLeft !== 0) viewport.scrollLeft = 0;
            if (viewport.scrollTop !== 0) viewport.scrollTop = 0;
        }, { signal });

        nodesLayer.addEventListener('focusin', (e) => {
            const host = e.target.closest('.mm-category-node, .mm-card-slot, .mindmap-center');
            if (!host) return;
            const wx = Number(host.dataset.worldX);
            const wy = Number(host.dataset.worldY);
            if (!Number.isNaN(wx) && !Number.isNaN(wy)) {
                ensureWorldPointVisible(wx, wy);
            }
        }, { signal });

        // Phím tắt tiện lợi khi đang focus vào khung bản đồ
        viewport.addEventListener('keydown', (e) => {
            if (e.target !== viewport) return;
            const step = 90;
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                animateToCamera(state.panX + step, state.panY, state.scale, 180);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                animateToCamera(state.panX - step, state.panY, state.scale, 180);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                animateToCamera(state.panX, state.panY + step, state.scale, 180);
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                animateToCamera(state.panX, state.panY - step, state.scale, 180);
            } else if (e.key === '+' || e.key === '=') {
                e.preventDefault();
                zoomInBtn?.click();
            } else if (e.key === '-') {
                e.preventDefault();
                zoomOutBtn?.click();
            } else if (e.key === '0') {
                e.preventDefault();
                resetToCenter();
            }
        }, { signal });

        // 9. Hiệu ứng parallax nhẹ cho doodles theo con trỏ (tắt khi reduced-motion)
        let parallaxRaf = null;
        let lastMouse = { nx: 0, ny: 0 };

        function updateDoodlesParallax() {
            parallaxRaf = null;
            if (!doodlesLayer || prefersReducedMotion()) return;
            doodlesLayer.querySelectorAll('.mindmap-doodle').forEach(el => {
                const depth = Number(el.dataset.depth) || 0.04;
                const shiftX = (-lastMouse.nx * depth * 420).toFixed(1);
                const shiftY = (-lastMouse.ny * depth * 320).toFixed(1);
                el.style.setProperty('--px', `${shiftX}px`);
                el.style.setProperty('--py', `${shiftY}px`);
            });
        }

        viewport.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
            const rect = viewport.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            lastMouse.nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            lastMouse.ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            if (!parallaxRaf) {
                parallaxRaf = requestAnimationFrame(updateDoodlesParallax);
            }
        }, { signal });

        viewport.addEventListener('pointerleave', () => {
            lastMouse = { nx: 0, ny: 0 };
            if (!parallaxRaf) {
                parallaxRaf = requestAnimationFrame(updateDoodlesParallax);
            }
        }, { signal });

        // Căn góc nhìn ban đầu và phản hồi khi đổi kích thước cửa sổ
        const initialCam = computeDefaultCamera();
        applyCamera(initialCam.panX, initialCam.panY, initialCam.scale);
        animateSvgPaths(svg);

        global.addEventListener('resize', () => {
            applyCamera(state.panX, state.panY, state.scale);
        }, { signal });

        return { focusBranch, resetToCenter };
    }

    // Dựng cây danh mục dọc cho Mobile (< 768px)
    function renderMobileTree(categories, products) {
        const host = document.getElementById('mindmap-mobile-tree');
        if (!host) return;

        const branchesHtml = categories.map((cat, idx) => {
            const color = resolveBranchColor(cat, idx);
            const branchProds = pickBranchProducts(cat.id, products);
            const totalInCat = products.filter(p => p.categoryId === cat.id).length;

            const cardsHtml = branchProds.length
                ? branchProds.map((p, pIdx) => {
                    const tilt = (pIdx % 2 === 0 ? -0.9 : 0.9);
                    return createProductCardMarkup(p, cat, color, { mobile: true, tilt });
                }).join('')
                : `<p style="font-size:0.85rem;color:var(--ink-muted);">Chưa có sản phẩm trong danh mục này.</p>`;

            return `
                <details class="tree-branch" style="--branch-color:${UI.escapeHtml(color)};" ${idx === 0 ? 'open' : ''}>
                    <summary class="tree-branch-summary">
                        <span class="tree-branch-title">
                            <span class="cat-dot" aria-hidden="true"></span>
                            <span>${UI.escapeHtml(cat.name)}</span>
                        </span>
                        <span style="display:inline-flex;align-items:center;gap:8px;">
                            <span class="tree-branch-count">${totalInCat} SP</span>
                            <span class="tree-branch-chevron" aria-hidden="true">▾</span>
                        </span>
                    </summary>
                    <div class="tree-branch-body">
                        <div class="tree-branch-cards">${cardsHtml}</div>
                        <a class="btn btn-sm btn-secondary tree-branch-all" href="shop.html?category=${encodeURIComponent(cat.id)}">Xem tất cả →</a>
                    </div>
                </details>
            `;
        }).join('');

        host.innerHTML = `
            <div class="mobile-tree-hub">
                <img src="assets/doodles/mascot.svg" alt="Mascot Tủ sách HCMUE">
                <h2>${UI.escapeHtml(SketchShop.CONFIG?.SHOP_NAME || 'Tủ sách HCMUE')}</h2>
                <p>Chạm vào từng nhánh bên dưới để xem giáo trình nổi bật theo chuyên ngành.</p>
                <a class="btn btn-sm btn-accent" href="shop.html">Khám phá cửa hàng →</a>
            </div>
            <div class="mobile-tree-branches">${branchesHtml}</div>
        `;

        wireProductCardInteractions(host);
    }

    // Dựng dải "Bán chạy nhất" dùng UI.renderProductCard(...)
    function renderBestsellers(categories, products) {
        const grid = document.getElementById('bestsellers-grid');
        if (!grid) return;

        const catMap = Object.fromEntries(categories.map(c => [c.id, c]));
        let bestSellers = products.filter(p => Boolean(p.bestSeller));
        if (bestSellers.length === 0) {
            bestSellers = products.slice().sort((a, b) => (Number(b.soldCount) || 0) - (Number(a.soldCount) || 0)).slice(0, 4);
        }

        if (bestSellers.length === 0) {
            grid.innerHTML = `
                <div class="empty-sketch-box" style="grid-column:1 / -1;">
                    <p>Chưa có sản phẩm bán chạy để hiển thị.</p>
                    <a class="btn btn-accent" href="shop.html">Tới cửa hàng</a>
                </div>
            `;
            return;
        }

        grid.innerHTML = bestSellers.map(prod => {
            const cat = catMap[prod.categoryId] || null;
            return UI.renderProductCard(prod, cat);
        }).join('');
    }

    function renderHomePage() {
        const categories = Storage.getCategories();
        const products = Storage.getProducts();
        fallbackLookup.catMap = Object.fromEntries(categories.map(c => [c.id, c]));
        fallbackLookup.prodMap = Object.fromEntries(products.map(p => [p.id, p]));

        const nodesLayer = document.getElementById('mindmap-nodes');
        const mobileTree = document.getElementById('mindmap-mobile-tree');
        const bestGrid = document.getElementById('bestsellers-grid');

        if (!renderHomePage._fallbacksWired) {
            wireImageFallbacks(nodesLayer);
            wireImageFallbacks(mobileTree);
            wireImageFallbacks(bestGrid);
            renderHomePage._fallbacksWired = true;
        }

        initDesktopMindMap(categories, products);
        renderMobileTree(categories, products);
        renderBestsellers(categories, products);
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (document.body?.dataset?.page === 'home') {
            renderHomePage();
        }
    });

    // Đồng bộ lại trang chủ nếu dữ liệu sản phẩm/danh mục thay đổi từ tab Admin
    global.addEventListener('storage', (e) => {
        const keys = SketchShop.CONFIG?.STORAGE_KEYS;
        if (keys && (e.key === keys.products || e.key === keys.categories)) {
            if (document.body?.dataset?.page === 'home') {
                renderHomePage();
            }
        }
    });
})(window);

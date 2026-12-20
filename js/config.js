// config.js - Cấu hình chung: admin, localStorage keys, mã giảm giá
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});

    // Chỉ khung cửa hàng trong bài trình chiếu dùng kho riêng của thẻ hiện tại.
    const IN_LAB = global !== global.parent && global.name === 'hcmue-slide-web';
    const IN_PAGES = /\/pages\/[^/]+$/i.test((global.location?.pathname || '').replace(/\\/g, '/'));
    const ROOT_PREFIX = IN_PAGES ? '../' : '';

    // Chuyển đường dẫn tài nguyên theo vị trí trang hiện tại
    function assetUrl(relPath) {
        const s = String(relPath || '').trim();
        if (!s || /^(https?:|data:|blob:|\/|\.\.\/)/i.test(s)) return s;
        return ROOT_PREFIX + s.replace(/^\.\//, '');
    }

    // Chuyển đường dẫn trang HTML (index.html ở gốc, trang con ở pages/)
    function pageUrl(pagePath) {
        const s = String(pagePath || 'index.html').trim();
        if (/^(https?:|mailto:|tel:|#)/i.test(s)) return s;
        const clean = s.replace(/^(\.\.\/|\.\/|pages\/)/i, '');
        if (/^index\.html([?#].*)?$/i.test(clean)) {
            return IN_PAGES ? `../${clean}` : clean;
        }
        return IN_PAGES ? clean : `pages/${clean}`;
    }

    // Tài khoản admin mặc định
    const ADMIN = Object.freeze({
        id: 'admin-01',
        name: 'Quản trị viên HCMUE',
        email: '5aeon1tank@hcmue.edu.vn',
        password: 'hcmue.edu.vn',
        phone: '0900000000',
        address: '280 An Dương Vương, Phường 4, Quận 5, TP.HCM',
        role: 'admin',
        avatarColor: '#E85D4A'
    });

    const STORAGE_KEYS = {
        users: 'users',
        products: 'products',
        categories: 'categories',
        orders: 'orders',
        cart: 'cart',
        semester: 'sketch_semester_v1',
        feedback: 'sketch_feedback_v1',
        seedVersion: 'seedVersion',
        currentUser: 'currentUser',
        theme: 'sketch_theme',
        seeded: 'sketch_seeded_v1'
    };
    if (IN_LAB) {
        for (const key of Object.keys(STORAGE_KEYS)) STORAGE_KEYS[key] = 'sketch_lab_v1:' + STORAGE_KEYS[key];
    }
    Object.freeze(STORAGE_KEYS);

    const COUPONS = Object.freeze({
        SALE10: {
            code: 'SALE10',
            percent: 10,
            label: 'Giảm 10% giá trị đơn hàng'
        },
        HCMUE10: {
            code: 'HCMUE10',
            percent: 10,
            label: 'Ưu đãi sinh viên HCMUE 10%'
        },
        FREESHIP: {
            code: 'FREESHIP',
            fixed: 25000,
            label: 'Giảm 25.000₫ phí vận chuyển'
        }
    });

    const ORDER_STATUSES = Object.freeze([
        { key: 'pending', label: 'Chờ xác nhận', badgeClass: 'status--pending' },
        { key: 'confirmed', label: 'Đã xác nhận', badgeClass: 'status--confirmed' },
        { key: 'ready', label: 'Sẵn sàng nhận', badgeClass: 'status--ready' },
        { key: 'shipping', label: 'Đang giao hàng', badgeClass: 'status--shipping' },
        { key: 'delivered', label: 'Đã giao', badgeClass: 'status--delivered' },
        { key: 'cancelled', label: 'Đã hủy', badgeClass: 'status--cancelled' }
    ]);

    const BANK_INFO = Object.freeze({
        bankName: 'Ngân hàng Vietcombank – CN TP.HCM',
        accountNo: '0123 456 789',
        accountName: 'TU SACH SINH VIEN HCMUE'
    });

    SketchShop.CONFIG = Object.freeze({
        SHOP_NAME: 'Tủ sách HCMUE',
        SHOP_TAGLINE: 'Góc giáo trình & sổ tay phác thảo giảng đường',
        ADMIN,
        IN_LAB,
        STORAGE_KEYS,
        COUPONS,
        ORDER_STATUSES,
        BANK_INFO,
        PICKUP_POINTS: ['Sảnh A · 280 An Dương Vương', 'Quầy thư viện · 222 Lê Văn Sỹ'],
        PICKUP_SLOTS: ['08:00 – 10:00', '10:00 – 11:30', '13:30 – 16:00'],
        SHIPPING_FEE: 25000,
        FREE_SHIP_THRESHOLD: 200000,
        DEPOSIT_PERCENT: 30,
        SHOP_PAGE_SIZE: 8,
        IN_PAGES,
        assetUrl,
        pageUrl
    });
})(window);

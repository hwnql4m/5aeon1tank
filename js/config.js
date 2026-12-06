/* ==========================================================================
   CONFIG.JS — Hằng số cấu hình dùng chung (Admin, Storage Keys, Mã giảm giá)
   ========================================================================== */
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});

    // Tài khoản quản trị cố định cho bản demo front-end
    const ADMIN = Object.freeze({
        id: 'admin-01',
        name: 'Quản trị viên HCMUE',
        email: 'admin@shop.com',
        password: 'admin123',
        phone: '0900000000',
        address: '280 An Dương Vương, Phường 4, Quận 5, TP.HCM',
        role: 'admin',
        avatarColor: '#E85D4A'
    });

    const STORAGE_KEYS = Object.freeze({
        users: 'users',
        products: 'products',
        categories: 'categories',
        orders: 'orders',
        cart: 'cart',
        currentUser: 'currentUser',
        theme: 'sketch_theme',
        seeded: 'sketch_seeded_v1'
    });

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
        STORAGE_KEYS,
        COUPONS,
        ORDER_STATUSES,
        BANK_INFO,
        SHIPPING_FEE: 25000,
        FREE_SHIP_THRESHOLD: 200000,
        SHOP_PAGE_SIZE: 8
    });
})(window);

// Phản hồi văn bản: productId = null là khảo sát đơn, không tính vào điểm sách.
(function (global) {
    'use strict';

    const { CONFIG, Storage, UI } = global.SketchShop;
    const key = CONFIG.STORAGE_KEYS.feedback;
    const maxLength = 400;
    const identity = row => JSON.stringify([row.orderId, row.productId, row.userId]);

    function eligible(order, userId, productId) {
        if (!order || order.userId !== userId) return false;
        const owner = order.isGuest ? userId === null : !!userId;
        return owner && (productId === null ||
            (order.status === 'delivered' && order.items.some(i => i.productId === productId)));
    }

    // Đơn khách chỉ được sửa từ biên nhận vừa tạo hoặc sau khi khớp mã đơn và SĐT.
    function canEdit(order, productId, guest) {
        if (guest) {
            return !!order?.isGuest && guest.id === order.id && guest.phone === order.phone &&
                eligible(order, null, productId);
        }
        const session = Storage.getCurrentUser();
        if (!session || order?.isGuest) return false;
        const user = session.role === 'admin' ? session : Storage.getUserById(session.id);
        return user && !user.locked && eligible(order, user.id, productId);
    }

    function valid(rating, comment, productId) {
        return Number.isInteger(rating) && rating >= 1 && rating <= 5 &&
            typeof comment === 'string' && comment.length <= maxLength &&
            !/data:image|;base64,/i.test(comment) && (productId === null || comment.trim() !== '');
    }

    function list() {
        const rows = Storage.readJson(key, []);
        if (!Array.isArray(rows) || !rows.length) return [];
        const orders = new Map(Storage.getOrders().map(o => [o.id, o]));
        const entries = new Map();
        for (const row of rows) {
            if (row && eligible(orders.get(row.orderId), row.userId, row.productId)
                && valid(row.rating, row.comment, row.productId)) {
                const { orderId, productId, userId, rating, comment, updatedAt, seen } = row;
                entries.set(identity(row), {
                    orderId, productId, userId, rating, comment, seen: seen === true,
                    ...(row.sample === true ? { sample: true } : {}),
                    updatedAt: typeof updatedAt === 'string' ? updatedAt : ''
                });
            }
        }
        return [...entries.values()];
    }

    function save(orderId, productId, rating, comment, guest) {
        const order = Storage.getOrderById(orderId);
        if (!canEdit(order, productId, guest)) {
            return 'Bạn không thể gửi phản hồi này. Hãy kiểm tra tài khoản và trạng thái đơn.';
        }
        if (!valid(rating, comment, productId)) {
            return `Chọn từ 1 đến 5 sao và nhập nhận xét bằng văn bản (tối đa ${maxLength} ký tự).`;
        }
        const entry = { orderId, productId, userId: order.userId, rating, comment: comment.trim(), seen: false, updatedAt: new Date().toISOString() };
        const rows = list();
        const index = rows.findIndex(row => identity(row) === identity(entry));
        if (index === -1) rows.push(entry);
        else {
            if (rows[index].rating === rating && rows[index].comment === entry.comment) return '';
            if (rows[index].sample) entry.sample = true;
            rows[index] = entry;
        }
        try {
            Storage.writeJson(key, rows);
        } catch {
            return 'Chưa lưu được phản hồi. Hãy kiểm tra dung lượng trình duyệt.';
        }
        return '';
    }

    function markSeen(entry) {
        if (Storage.getCurrentUser()?.role !== 'admin') return false;
        const rows = list();
        const current = rows.find(r => identity(r) === identity(entry));
        if (!current || current.updatedAt !== entry.updatedAt) return false;
        current.seen = true;
        try {
            Storage.writeJson(key, rows);
            return true;
        } catch {
            return false;
        }
    }

    function editor(order, product = null, rows = list(), guest = null) {
        const productId = product?.productId ?? null;
        if (!canEdit(order, productId, guest)) return '';
        const prev = rows.find(r => r.orderId === order.id && r.productId === productId && r.userId === order.userId);
        const subject = product ? `Đánh giá · ${UI.escapeHtml(product.name)}` : 'Trải nghiệm đặt hàng của bạn';
        return `<form class="feedback-form" data-feedback-order="${UI.escapeHtml(order.id)}" data-feedback-product="${UI.escapeHtml(productId || '')}">
            <fieldset>
                <legend>${subject}</legend>
                <label class="field-label">Điểm của bạn
                    <select class="field-select" name="rating" required>
                        <option value="">Chọn số sao</option>
                        ${[5, 4, 3, 2, 1].map(n => `<option value="${n}" ${prev?.rating === n ? 'selected' : ''}>${n} sao · ${'★'.repeat(n)}</option>`).join('')}
                    </select>
                </label>
                <label class="field-label">${product ? 'Nhận xét về sách' : 'Góp ý về đặt hàng (không bắt buộc)'} · tối đa ${maxLength} ký tự
                    <textarea name="comment" class="field-textarea" maxlength="${maxLength}" rows="2" ${product ? 'required' : ''}>${UI.escapeHtml(prev?.comment || '')}</textarea>
                </label>
                <button class="btn btn-primary btn-sm" type="submit">${prev ? 'Cập nhật' : 'Gửi'} ${product ? 'đánh giá' : 'góp ý'}</button>
                <p role="status"></p>
            </fieldset>
        </form>`;
    }

    function wire(container, guest = null) {
        container.querySelectorAll('.feedback-form').forEach(form => {
            form.addEventListener('submit', event => {
                event.preventDefault();
                const productId = form.dataset.feedbackProduct || null;
                const issue = save(form.dataset.feedbackOrder, productId,
                    Number(form.elements.rating.value), form.elements.comment.value, guest);
                form.querySelector('[role="status"]').textContent = issue || 'Đã lưu. Bạn có thể chỉnh sửa bất cứ lúc nào.';
                if (!issue) form.querySelector('button').textContent = productId ? 'Cập nhật đánh giá' : 'Cập nhật góp ý';
            });
        });
    }

    function renderProduct(productId) {
        const host = document.getElementById('product-reviews');
        const rows = list().filter(r => r.productId === productId)
            .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        const average = rows.length ? (rows.reduce((sum, r) => sum + r.rating, 0) / rows.length).toFixed(1) : '—';
        host.hidden = false;
        host.innerHTML = `<div class="sketch-panel-head">
                <h2 id="reviews-heading">Đánh giá sách</h2>
                <strong class="rating-summary"><span id="review-average">${average}</span>/5 ★ · <span id="review-count">${rows.length}</span> lượt đánh giá</strong>
            </div>
            ${rows.map(r => `<article class="review">
                <strong aria-label="${r.rating} trên 5 sao">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</strong>
                <small>${r.sample ? 'Đánh giá mẫu' : 'Đã mua sản phẩm'} · ${UI.formatDate(r.updatedAt)}</small>
                <p>${UI.escapeHtml(r.comment)}</p>
            </article>`).join('') || '<p>Chưa có nhận xét. Bạn có thể đánh giá từ lịch sử đơn hàng sau khi nhận sách.</p>'}`;
    }

    global.SketchShop.Feedback = { list, markSeen, editor, wire, renderProduct };
})(window);

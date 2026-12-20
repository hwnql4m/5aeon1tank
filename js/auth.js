// auth.js - Đăng ký, đăng nhập, bảo vệ trang và hồ sơ tài khoản
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});
    const { CONFIG, Storage, Validate, UI } = SketchShop;

    const AVATAR_COLORS = ['#E85D4A', '#1E8A7A', '#D98A1C', '#2F64B8', '#C44569'];

    function getSafeRedirect(fallback = 'index.html') {
        const params = new URLSearchParams(window.location.search);
        const raw = params.get('redirect');
        if (!raw) return fallback;
        // Chặn redirect ra trang ngoài
        if (/^(https?:|\/\/|javascript:|data:)/i.test(raw) || raw.includes('\\')) {
            return fallback;
        }
        if (/^(?:pages\/)?[a-zA-Z0-9_-]+\.html([?#].*)?$/.test(raw)) {
            return raw.replace(/^pages\//i, '');
        }
        return fallback;
    }

    function toSessionUser(user) {
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone || '',
            role: user.role || 'customer',
            avatarColor: user.avatarColor || '#E85D4A',
            loggedInAt: new Date().toISOString()
        };
    }

    function phoneError(value, exceptId) {
        const error = Validate.validatePhone(value);
        if (error) return error;
        const phone = Validate.normalizePhone(value);
        const taken = [CONFIG.ADMIN, ...Storage.getUsers()].some(u =>
            u.id !== exceptId && Validate.normalizePhone(u.phone) === phone);
        return taken ? 'Số điện thoại này đã được sử dụng.' : '';
    }

    function findAccount(identifier) {
        const input = String(identifier || '').trim().toLowerCase();
        const isEmail = input.includes('@');
        const error = isEmail ? Validate.validateEmail(input) : Validate.validatePhone(input);
        if (error) return { error: 'Vui lòng nhập email hoặc số điện thoại hợp lệ.' };
        const phone = Validate.normalizePhone(input);
        const matches = [CONFIG.ADMIN, ...Storage.getUsers()].filter(u => isEmail
            ? u.email.toLowerCase() === input : Validate.normalizePhone(u.phone) === phone);
        if (matches.length > 1) return { error: 'Số điện thoại bị trùng. Hãy dùng email đăng nhập.' };
        return matches.length ? { user: matches[0] } : { error: 'Không tìm thấy tài khoản.' };
    }

    function register({ name, email, phone, password, confirmPassword }) {
        const errors = {};
        const normEmail = String(email || '').trim().toLowerCase();

        const nameErr = Validate.validateName(name);
        if (nameErr) errors.name = nameErr;

        const emailErr = Validate.validateEmail(email);
        if (emailErr) {
            errors.email = emailErr;
        } else if (
            normEmail === CONFIG.ADMIN.email.toLowerCase() ||
            Storage.getUserByEmail(normEmail)
        ) {
            errors.email = 'Email này đã được đăng ký tài khoản.';
        }

        const phoneErr = phoneError(phone);
        if (phoneErr) errors.phone = phoneErr;

        const passErr = Validate.validatePassword(password);
        if (passErr) errors.password = passErr;

        const confErr = Validate.validateConfirmPassword(password, confirmPassword);
        if (confErr) errors.confirmPassword = confErr;

        if (Object.keys(errors).length > 0) {
            return { ok: false, errors };
        }

        const users = Storage.getUsers();
        const newUser = {
            id: Storage.generateId('usr'),
            name: String(name).trim(),
            email: normEmail,
            phone: Validate.normalizePhone(phone),
            password: String(password),
            address: '',
            role: 'customer',
            locked: false,
            avatarColor: AVATAR_COLORS[users.length % AVATAR_COLORS.length],
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        const session = toSessionUser(newUser);
        try {
            Storage.saveBatch({ [CONFIG.STORAGE_KEYS.users]: users, [CONFIG.STORAGE_KEYS.currentUser]: session });
        } catch {
            return { ok: false, errors: {}, error: 'Chưa lưu được tài khoản. Hãy kiểm tra dung lượng trình duyệt.' };
        }
        return { ok: true, user: session };
    }

    function login(identifier, password) {
        const errors = {};
        const { user, error } = findAccount(identifier);
        if (error) errors.email = error;
        if (!password) errors.password = 'Vui lòng nhập mật khẩu.';
        if (Object.keys(errors).length > 0) return { ok: false, errors };

        if (user.locked) {
            return {
                ok: false,
                error: 'Tài khoản này đang bị khóa. Vui lòng liên hệ quản trị viên.'
            };
        }
        if (user.password !== String(password)) {
            return { ok: false, errors: { password: 'Mật khẩu không chính xác.' } };
        }

        const session = toSessionUser(user);
        Storage.setCurrentUser(session);
        return { ok: true, user: session, isAdmin: user === CONFIG.ADMIN };
    }

    function logout(redirectTo = 'index.html') {
        Storage.clearCurrentUser();
        if (UI) UI.toast('Bạn đã đăng xuất.', 'info', 2200);
        window.location.href = CONFIG.pageUrl(redirectTo);
    }

    function requireLogin(currentRelativeUrl) {
        const current = Storage.getCurrentUser();
        if (!current) {
            window.location.replace(CONFIG.pageUrl(`login.html?redirect=${encodeURIComponent(currentRelativeUrl)}`));
            return false;
        }
        if (current.role !== 'admin') {
            const dbUser = Storage.getUserById(current.id);
            if (!dbUser || dbUser.locked) {
                Storage.clearCurrentUser();
                window.location.replace(CONFIG.pageUrl(`login.html?redirect=${encodeURIComponent(currentRelativeUrl)}`));
                return false;
            }
        }
        return true;
    }

    function requireAdmin() {
        const current = Storage.getCurrentUser();
        if (!current || current.role !== 'admin') {
            window.location.replace(CONFIG.pageUrl(current ? 'account.html' : 'login.html?redirect=admin.html'));
            return false;
        }
        return true;
    }

    function updateProfile({ name, phone, address }) {
        const current = Storage.getCurrentUser();
        if (!current) return { ok: false, error: 'Chưa đăng nhập.' };

        const errors = {};
        const nameErr = Validate.validateName(name);
        if (nameErr) errors.name = nameErr;
        const phoneErr = phoneError(phone, current.id);
        if (phoneErr) errors.phone = phoneErr;
        if (Object.keys(errors).length > 0) return { ok: false, errors };

        const cleanName = String(name).trim();
        const cleanPhone = Validate.normalizePhone(phone);
        const cleanAddr = String(address || '').trim();

        if (current.role !== 'admin') {
            const users = Storage.getUsers();
            const target = users.find(u => u.id === current.id);
            if (target) {
                target.name = cleanName;
                target.phone = cleanPhone;
                target.address = cleanAddr;
                Storage.saveUsers(users);
            }
        }

        const nextSession = { ...current, name: cleanName, phone: cleanPhone };
        Storage.setCurrentUser(nextSession);
        return { ok: true, user: nextSession };
    }

    function changePassword({ currentPassword, newPassword, confirmPassword }) {
        const current = Storage.getCurrentUser();
        if (!current) return { ok: false, error: 'Chưa đăng nhập.' };
        if (current.role === 'admin') {
            return { ok: false, error: 'Tài khoản Admin dùng mật khẩu cố định trong js/config.js.' };
        }

        const users = Storage.getUsers();
        const target = users.find(u => u.id === current.id);
        if (!target) return { ok: false, error: 'Không tìm thấy tài khoản.' };

        const errors = {};
        if (!currentPassword) {
            errors.currentPassword = 'Vui lòng nhập mật khẩu hiện tại.';
        } else if (target.password !== currentPassword) {
            errors.currentPassword = 'Mật khẩu hiện tại chưa đúng.';
        }

        const newErr = Validate.validatePassword(newPassword);
        if (newErr) errors.newPassword = newErr;

        const confErr = Validate.validateConfirmPassword(newPassword, confirmPassword);
        if (confErr) errors.confirmPassword = confErr;

        if (Object.keys(errors).length > 0) return { ok: false, errors };

        target.password = String(newPassword);
        Storage.saveUsers(users);
        return { ok: true };
    }

    // Ẩn/hiện mật khẩu
    function wirePasswordToggles() {
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', () => {
                const input = btn.parentElement.querySelector('input');
                if (!input) return;
                const show = input.type === 'password';
                input.type = show ? 'text' : 'password';
                btn.setAttribute('aria-pressed', String(show));
                btn.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
            });
        });
    }

    // Trang đăng nhập
    function wirePasswordReset(loginInput) {
        const dialog = document.getElementById('reset-dialog');
        const form = document.getElementById('reset-form');
        const identifier = document.getElementById('reset-identifier');
        const send = document.getElementById('send-otp');
        const fields = document.getElementById('reset-fields');
        const hint = document.getElementById('otp-hint');
        const input = document.getElementById('otp-code');
        const error = document.getElementById('reset-error');
        // ponytail: mã demo chỉ sống trong hộp thoại; OTP thật cần xác minh ngoài trình duyệt.
        let challenge;
        let timeout;

        function invalidate(reason = '') {
            clearTimeout(timeout);
            challenge = null;
            input.value = hint.textContent = '';
            hint.hidden = true;
            error.textContent = reason;
        }

        document.getElementById('forgot-password').addEventListener('click', () => {
            identifier.value = loginInput.value;
            dialog.showModal();
        });
        document.getElementById('close-reset').addEventListener('click', () => dialog.close());
        function restart() {
            invalidate();
            fields.hidden = true;
            send.textContent = 'Tạo mã xác minh';
        }
        dialog.addEventListener('close', () => {
            form.reset();
            restart();
        });
        identifier.addEventListener('input', restart);
        send.addEventListener('click', () => {
            const { user } = findAccount(identifier.value);
            if (!Storage.isDemoUser(user) || user.locked) {
                invalidate('Hãy dùng email hoặc SĐT của tài khoản khách mẫu đang hoạt động.');
                return;
            }
            const last = challenge?.code;
            invalidate();
            let code;
            do {
                code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
            } while (code === last);
            challenge = { code, userId: user.id, expires: Date.now() + 90000, attempts: 5 };
            timeout = setTimeout(() => invalidate('Mã đã hết hạn. Hãy gửi lại mã.'), 90000);
            hint.innerHTML = `Mã OTP mô phỏng: <strong id="demo-otp">${code}</strong> · hiệu lực 90 giây.`;
            fields.hidden = hint.hidden = false;
            send.textContent = 'Gửi lại mã';
            input.focus();
        });
        form.addEventListener('submit', event => {
            event.preventDefault();
            if (fields.hidden) return send.click();
            if (!challenge || Date.now() >= challenge.expires) {
                invalidate('Mã đã hết hạn hoặc không còn hiệu lực. Hãy gửi lại mã.');
                return;
            }
            if (input.value.trim() !== challenge.code) {
                if (--challenge.attempts === 0) invalidate('Đã hết lượt thử. Hãy gửi lại mã.');
                else error.textContent = `Sai mã xác minh. Còn ${challenge.attempts} lượt thử.`;
                return;
            }
            const password = document.getElementById('reset-password').value;
            const confirm = document.getElementById('reset-confirm').value;
            const issue = Validate.validatePassword(password) || Validate.validateConfirmPassword(password, confirm);
            if (issue) {
                error.textContent = issue;
                return;
            }
            const users = Storage.getUsers();
            const user = users.find(u => u.id === challenge.userId);
            if (!Storage.isDemoUser(user) || user.locked || findAccount(identifier.value).user?.id !== user.id) {
                invalidate('Tài khoản mẫu không còn hợp lệ.');
                return;
            }
            user.password = password;
            try {
                Storage.saveUsers(users);
            } catch {
                error.textContent = 'Không thể lưu mật khẩu. Hãy kiểm tra dung lượng trình duyệt.';
                return;
            }
            invalidate();
            loginInput.value = identifier.value;
            dialog.close();
            document.getElementById('login-password').focus();
            UI.toast('Đã đổi mật khẩu. Hãy đăng nhập lại.', 'success');
        });
    }

    function initLoginPage() {
        const form = document.getElementById('login-form');
        if (!form) return;

        wirePasswordToggles();

        const redirectTarget = getSafeRedirect('index.html');
        const switchLink = document.getElementById('link-to-register');
        if (switchLink && redirectTarget !== 'index.html') {
            switchLink.href = CONFIG.pageUrl(`register.html?redirect=${encodeURIComponent(redirectTarget)}`);
        }

        const existing = Storage.getCurrentUser();
        if (existing) {
            window.location.replace(CONFIG.pageUrl(existing.role === 'admin' ? 'admin.html' : redirectTarget));
            return;
        }

        const emailInput = document.getElementById('login-email');
        wirePasswordReset(emailInput);
        const passInput = document.getElementById('login-password');
        const generalErr = document.getElementById('login-general-error');

        document.getElementById('reset-demo-data').addEventListener('click', () => {
            UI.openModal({
                title: 'Khôi phục dữ liệu mẫu',
                width: 480,
                contentHtml: `
                    <div class="auth-form">
                        <p>Quên mật khẩu? Chỉ đặt lại mật khẩu của khách mẫu, giữ nguyên giỏ hàng, đơn và các tài khoản khác.</p>
                        <button class="btn btn-primary" type="button" id="restore-demo-password">Khôi phục mật khẩu khách mẫu</button>
                        <button class="btn btn-secondary" type="button" id="restore-demo-all">Đặt lại toàn bộ cửa hàng…</button>
                    </div>`,
                onMount(box, close) {
                    box.querySelector('#restore-demo-password').addEventListener('click', () => {
                        close();
                        try {
                            const email = Storage.restoreDemoPassword();
                            if (!email) {
                                generalErr.textContent = 'Không tìm thấy khách mẫu. Bạn có thể đặt lại toàn bộ cửa hàng.';
                                return;
                            }
                            Validate.clearFormErrors(form);
                            emailInput.value = email;
                            passInput.value = '';
                            passInput.focus();
                            UI.toast('Đã khôi phục mật khẩu ban đầu cho khách mẫu.', 'success');
                        } catch {
                            generalErr.textContent = 'Chưa lưu được mật khẩu. Vui lòng kiểm tra dung lượng trình duyệt.';
                        }
                    });
                    box.querySelector('#restore-demo-all').addEventListener('click', async () => {
                        close();
                        const ok = await UI.confirmModal({
                            title: 'Đặt lại toàn bộ cửa hàng?',
                            message: 'Thao tác này xóa tài khoản tự tạo, đơn, giỏ, dự toán và phản hồi trên trình duyệt này, rồi nạp lại dữ liệu mẫu. Không thể hoàn tác.',
                            confirmText: 'Xóa và nạp lại mẫu',
                            danger: true
                        });
                        if (!ok) return;
                        try {
                            Storage.resetDemoData({ keepAdminSession: false });
                            form.reset();
                            Validate.clearFormErrors(form);
                            UI.updateCartBadge();
                            UI.toast('Đã khôi phục toàn bộ dữ liệu mẫu.', 'success');
                        } catch {
                            generalErr.textContent = 'Không thể đặt lại cửa hàng. Hãy kiểm tra dung lượng trình duyệt.';
                        }
                    });
                }
            });
        });

        [emailInput, passInput].forEach(el => {
            el.addEventListener('input', () => {
                Validate.clearFieldError(el);
                if (generalErr) generalErr.textContent = '';
            });
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            Validate.clearFormErrors(form);
            if (generalErr) generalErr.textContent = '';

            const res = login(emailInput.value, passInput.value);
            if (!res.ok) {
                if (res.errors?.email) Validate.showFieldError(emailInput, res.errors.email);
                if (res.errors?.password) Validate.showFieldError(passInput, res.errors.password);
                if (res.error && generalErr) generalErr.textContent = res.error;
                UI.toast(res.error || 'Đăng nhập chưa thành công.', 'error');
                return;
            }

            UI.toast(`Chào mừng ${res.user.name}!`, 'success', 1800);
            window.location.href = CONFIG.pageUrl(res.isAdmin ? 'admin.html' : redirectTarget);
        });
    }

    // Trang đăng ký
    function initRegisterPage() {
        const form = document.getElementById('register-form');
        if (!form) return;

        wirePasswordToggles();

        const redirectTarget = getSafeRedirect('index.html');
        const switchLink = document.getElementById('link-to-login');
        if (switchLink && redirectTarget !== 'index.html') {
            switchLink.href = CONFIG.pageUrl(`login.html?redirect=${encodeURIComponent(redirectTarget)}`);
        }

        const fields = {
            name: document.getElementById('reg-name'),
            email: document.getElementById('reg-email'),
            phone: document.getElementById('reg-phone'),
            password: document.getElementById('reg-password'),
            confirmPassword: document.getElementById('reg-confirm')
        };

        Object.values(fields).forEach(input => {
            input.addEventListener('input', () => Validate.clearFieldError(input));
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            Validate.clearFormErrors(form);

            const res = register({
                name: fields.name.value,
                email: fields.email.value,
                phone: fields.phone.value,
                password: fields.password.value,
                confirmPassword: fields.confirmPassword.value
            });

            if (!res.ok) {
                Object.entries(res.errors).forEach(([key, msg]) => {
                    if (fields[key]) Validate.showFieldError(fields[key], msg);
                });
                UI.toast(res.error || 'Vui lòng kiểm tra lại các trường báo lỗi.', 'error');
                return;
            }

            UI.toast('Đăng ký thành công! Đã tự động đăng nhập.', 'success', 2000);
            window.location.href = CONFIG.pageUrl(redirectTarget);
        });
    }

    // Trang tài khoản
    function initAccountPage() {
        const root = document.getElementById('account-app');
        if (!root) return;
        if (!requireLogin('account.html' + window.location.hash)) return;

        const current = Storage.getCurrentUser();
        const initialTab = window.location.hash === '#orders' ? 'orders' : 'profile';

        function render(activeTab = initialTab) {
            const freshSession = Storage.getCurrentUser() || current;
            const freshUser = freshSession.role === 'admin' ? CONFIG.ADMIN : (Storage.getUserById(freshSession.id) || freshSession);
            const orders = Storage.getOrdersByUser(freshSession.id, freshSession.email);
            const feedback = SketchShop.Feedback.list();
            const avatarLetters = freshUser.name.trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase();

            root.innerHTML = `
                <div class="account-layout">
                    <aside class="account-sidebar-card">
                        <div class="account-profile-brief">
                            <div class="account-avatar-lg" style="background:${UI.escapeHtml(freshUser.avatarColor || '#E85D4A')}">${UI.escapeHtml(avatarLetters)}</div>
                            <div>
                                <h2 style="font-size:1.1rem;">${UI.escapeHtml(freshUser.name)}</h2>
                                <p style="font-size:0.82rem;color:var(--ink-muted);word-break:break-word;">${UI.escapeHtml(freshUser.email)}</p>
                            </div>
                        </div>

                        <div class="account-tabs" role="tablist" aria-label="Mục tài khoản">
                            <button type="button" class="account-tab-btn ${activeTab === 'profile' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'profile'}" data-tab="profile">Thông tin cá nhân</button>
                            <button type="button" class="account-tab-btn ${activeTab === 'password' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'password'}" data-tab="password">Đổi mật khẩu</button>
                            <button type="button" class="account-tab-btn ${activeTab === 'orders' ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === 'orders'}" data-tab="orders">Lịch sử đơn hàng (${orders.length})</button>
                        </div>

                        ${freshSession.role === 'admin' ? `<a class="btn btn-primary btn-sm" href="${CONFIG.pageUrl('admin.html')}">Vào trang Quản trị</a>` : ''}
                        <button type="button" class="btn btn-danger btn-sm" id="account-logout-btn">Đăng xuất</button>
                    </aside>

                    <section class="sketch-panel">
                        <div id="tab-panel-profile" ${activeTab !== 'profile' ? 'hidden' : ''}>
                            <h1 style="margin-bottom:6px;">Thông tin cá nhân</h1>
                            <p style="color:var(--ink-soft);margin-bottom:18px;">Cập nhật họ tên, số điện thoại và địa chỉ giao hàng mặc định của bạn.</p>
                            <form id="profile-form" class="auth-form" novalidate>
                                <div class="form-group">
                                    <label class="field-label" for="acc-email">Email</label>
                                    <input class="field-input" id="acc-email" type="email" value="${UI.escapeHtml(freshUser.email)}" disabled>
                                </div>
                                <div class="form-group">
                                    <label class="field-label" for="acc-name">Họ và tên <span class="req-star">*</span></label>
                                    <input class="field-input" id="acc-name" type="text" value="${UI.escapeHtml(freshUser.name)}" aria-describedby="acc-name-error">
                                    <p class="field-error" id="acc-name-error"></p>
                                </div>
                                <div class="form-group">
                                    <label class="field-label" for="acc-phone">Số điện thoại <span class="req-star">*</span></label>
                                    <input class="field-input" id="acc-phone" type="tel" value="${UI.escapeHtml(freshUser.phone || '')}" aria-describedby="acc-phone-error">
                                    <p class="field-error" id="acc-phone-error"></p>
                                </div>
                                <div class="form-group">
                                    <label class="field-label" for="acc-address">Địa chỉ giao hàng mặc định</label>
                                    <input class="field-input" id="acc-address" type="text" placeholder="Nhập địa chỉ nhận sách..." value="${UI.escapeHtml(freshUser.address || '')}">
                                </div>
                                <div>
                                    <button type="submit" class="btn btn-accent">Lưu thay đổi</button>
                                </div>
                            </form>
                        </div>

                        <div id="tab-panel-password" ${activeTab !== 'password' ? 'hidden' : ''}>
                            <h1 style="margin-bottom:6px;">Đổi mật khẩu</h1>
                            <p style="color:var(--ink-soft);margin-bottom:18px;">Mật khẩu mới cần có tối thiểu 6 ký tự.</p>
                            ${freshSession.role === 'admin' ? `
                                <div class="demo-hint-box">Tài khoản quản trị viên sử dụng thông tin đăng nhập cố định trong tệp <code>js/config.js</code>.</div>
                            ` : `
                                <form id="password-form" class="auth-form" novalidate>
                                    <div class="form-group">
                                        <label class="field-label" for="cur-pass">Mật khẩu hiện tại</label>
                                        <div class="password-wrap">
                                            <input class="field-input" id="cur-pass" type="password" aria-describedby="cur-pass-error">
                                            <button type="button" class="toggle-password" aria-label="Hiện mật khẩu" aria-pressed="false">${eyeIcons()}</button>
                                        </div>
                                        <p class="field-error" id="cur-pass-error"></p>
                                    </div>
                                    <div class="form-group">
                                        <label class="field-label" for="new-pass">Mật khẩu mới (≥ 6 ký tự)</label>
                                        <div class="password-wrap">
                                            <input class="field-input" id="new-pass" type="password" aria-describedby="new-pass-error">
                                            <button type="button" class="toggle-password" aria-label="Hiện mật khẩu" aria-pressed="false">${eyeIcons()}</button>
                                        </div>
                                        <p class="field-error" id="new-pass-error"></p>
                                    </div>
                                    <div class="form-group">
                                        <label class="field-label" for="conf-pass">Nhập lại mật khẩu mới</label>
                                        <div class="password-wrap">
                                            <input class="field-input" id="conf-pass" type="password" aria-describedby="conf-pass-error">
                                            <button type="button" class="toggle-password" aria-label="Hiện mật khẩu" aria-pressed="false">${eyeIcons()}</button>
                                        </div>
                                        <p class="field-error" id="conf-pass-error"></p>
                                    </div>
                                    <div>
                                        <button type="submit" class="btn btn-primary">Cập nhật mật khẩu</button>
                                    </div>
                                </form>
                            `}
                        </div>

                        <div id="tab-panel-orders" ${activeTab !== 'orders' ? 'hidden' : ''}>
                            <h1 style="margin-bottom:6px;">Lịch sử đơn hàng</h1>
                            <p style="color:var(--ink-soft);margin-bottom:18px;">Theo dõi trạng thái xử lý và chi tiết từng đơn hàng đã đặt.</p>
                            ${orders.length === 0 ? `
                                <div class="empty-sketch-box">
                                    <p>Bạn chưa đặt đơn hàng nào.</p>
                                    <a class="btn btn-accent" href="${CONFIG.pageUrl('shop.html')}">Khám phá cửa hàng</a>
                                </div>
                            ` : `
                                <div style="display:grid;gap:14px;" id="account-orders-list">
                                    ${orders.map(o => renderOrderCard(o, feedback)).join('')}
                                </div>
                            `}
                        </div>
                    </section>
                </div>
            `;

            wireAccountEvents();
            SketchShop.Feedback.wire(root);
        }

        function renderOrderCard(order, feedback) {
            const pickup = order.deliveryMethod === 'pickup';
            const st = UI.getStatusInfo(order.status, order);
            const flow = ['pending', 'confirmed', pickup ? 'ready' : 'shipping', 'delivered'];
            const currentIdx = flow.indexOf(order.status);

            return `
                <article class="order-card" data-order-id="${UI.escapeHtml(order.id)}">
                    <div class="order-card-head">
                        <div>
                            <strong>Đơn hàng #${UI.escapeHtml(order.id)}</strong>
                            <p style="font-size:0.82rem;color:var(--ink-muted);">Ngày đặt: ${UI.formatDateTime(order.createdAt)}</p>
                        </div>
                        <span class="status-badge ${st.badgeClass}" data-order-status="${UI.escapeHtml(order.status)}">${UI.escapeHtml(st.label)}</span>
                    </div>

                    ${order.status === 'cancelled' ? '' : `
                        <div class="order-stepper" aria-label="Tiến trình giao hàng">
                            ${flow.map((k, idx) => {
                                const info = UI.getStatusInfo(k, order);
                                return `<span class="order-step-dot ${currentIdx >= idx ? 'is-done' : ''}">${UI.escapeHtml(info.label)}</span>`;
                            }).join('')}
                        </div>
                    `}

                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                        <span style="font-size:0.9rem;">${order.items.length} mặt hàng • Tổng: <strong style="color:var(--cat-1);">${UI.formatVND(order.total)}</strong></span>
                        <span style="font-size:0.84rem;color:var(--ink-muted);">${UI.paymentLabel(order)}</span>
                    </div>

                    ${UI.pickupInfo(order)}
                    ${feedback.some(r => r.orderId === order.id && r.productId === null) ? `
                        <a class="edit-survey" href="checkout.html?orderId=${encodeURIComponent(order.id)}">Chỉnh sửa góp ý đặt hàng</a>
                    ` : ''}
                    <details>
                        <summary style="font-weight:700;font-size:0.875rem;cursor:pointer;">Xem chi tiết sản phẩm &amp; giao nhận</summary>
                        <div style="margin-top:10px;padding-top:10px;border-top:1.5px dashed var(--border-soft);display:grid;gap:6px;font-size:0.875rem;">
                            <p><strong>Người nhận:</strong> ${UI.escapeHtml(order.customerName)} (${UI.escapeHtml(order.phone)})${pickup ? '' : ' – ' + UI.escapeHtml(order.address)}</p>
                            ${order.note ? `<p><strong>Ghi chú:</strong> ${UI.escapeHtml(order.note)}</p>` : ''}
                            <ul style="padding-left:18px;margin:4px 0;">
                                ${order.items.map(i => `<li>${UI.escapeHtml(i.name)} × ${i.quantity} — <strong>${UI.formatVND(i.lineTotal)}</strong></li>`).join('')}
                            </ul>
                        </div>
                    </details>
                    ${order.status === 'delivered' ? `
                        <details class="order-reviews">
                            <summary>Đánh giá sách đã nhận</summary>
                            ${order.items.map(item => SketchShop.Feedback.editor(order, item, feedback)).join('')}
                        </details>
                    ` : ''}
                </article>
            `;
        }

        function eyeIcons() {
            return `<svg class="icon-eye" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg><svg class="icon-eye-off" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.7 5.1A10.7 10.7 0 0 1 22 12c-1.7 3.4-5.4 7-10 7a9.7 9.7 0 0 1-4-.8"/><path d="M2 2l20 20"/><path d="M6.6 6.6A10.6 10.6 0 0 0 2 12c1.7 3.4 5.4 7 10 7"/></svg>`;
        }

        function wireAccountEvents() {
            wirePasswordToggles();

            root.querySelectorAll('[data-tab]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const tab = btn.dataset.tab;
                    window.history.replaceState(null, '', tab === 'orders' ? '#orders' : '#profile');
                    render(tab);
                });
            });

            document.getElementById('account-logout-btn')?.addEventListener('click', () => {
                logout('index.html');
            });

            const profForm = document.getElementById('profile-form');
            if (profForm) {
                const nameEl = document.getElementById('acc-name');
                const phoneEl = document.getElementById('acc-phone');
                const addrEl = document.getElementById('acc-address');
                [nameEl, phoneEl].forEach(el => el.addEventListener('input', () => Validate.clearFieldError(el)));

                profForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    Validate.clearFormErrors(profForm);
                    const res = updateProfile({ name: nameEl.value, phone: phoneEl.value, address: addrEl.value });
                    if (!res.ok) {
                        if (res.errors?.name) Validate.showFieldError(nameEl, res.errors.name);
                        if (res.errors?.phone) Validate.showFieldError(phoneEl, res.errors.phone);
                        return;
                    }
                    UI.renderHeader('account');
                    UI.toast('Đã cập nhật thông tin tài khoản!', 'success');
                    render('profile');
                });
            }

            const passForm = document.getElementById('password-form');
            if (passForm) {
                const curEl = document.getElementById('cur-pass');
                const newEl = document.getElementById('new-pass');
                const confEl = document.getElementById('conf-pass');
                [curEl, newEl, confEl].forEach(el => el.addEventListener('input', () => Validate.clearFieldError(el)));

                passForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    Validate.clearFormErrors(passForm);
                    const res = changePassword({
                        currentPassword: curEl.value,
                        newPassword: newEl.value,
                        confirmPassword: confEl.value
                    });
                    if (!res.ok) {
                        if (res.errors?.currentPassword) Validate.showFieldError(curEl, res.errors.currentPassword);
                        if (res.errors?.newPassword) Validate.showFieldError(newEl, res.errors.newPassword);
                        if (res.errors?.confirmPassword) Validate.showFieldError(confEl, res.errors.confirmPassword);
                        if (res.error) UI.toast(res.error, 'error');
                        return;
                    }
                    passForm.reset();
                    UI.toast('Đổi mật khẩu thành công!', 'success');
                });
            }
        }

        global.addEventListener('storage', event => {
            if (event.key === CONFIG.STORAGE_KEYS.currentUser && Storage.getCurrentUser()?.id !== current.id) {
                global.location.reload();
            } else if (event.key === CONFIG.STORAGE_KEYS.orders && global.location.hash === '#orders') {
                render('orders');
            }
        });
        render(initialTab);
    }

    document.addEventListener('DOMContentLoaded', () => {
        const page = document.body.dataset.page;
        if (page === 'login') initLoginPage();
        if (page === 'register') initRegisterPage();
        if (page === 'account') initAccountPage();
    });

    SketchShop.Auth = {
        getSafeRedirect,
        register,
        login,
        logout,
        requireLogin,
        requireAdmin,
        updateProfile,
        changePassword
    };
})(window);

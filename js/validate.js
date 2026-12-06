/* ==========================================================================
   VALIDATE.JS — Kiểm tra dữ liệu biểu mẫu và hiển thị lỗi inline từng trường
   ========================================================================== */
(function (global) {
    'use strict';

    const SketchShop = global.SketchShop || (global.SketchShop = {});

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const PHONE_REGEX = /^0\d{9}$/;

    function validateName(value) {
        const trimmed = String(value || '').trim();
        if (!trimmed) return 'Vui lòng nhập họ và tên.';
        if (trimmed.length < 2) return 'Họ và tên cần ít nhất 2 ký tự.';
        return '';
    }

    function validateEmail(value) {
        const trimmed = String(value || '').trim();
        if (!trimmed) return 'Vui lòng nhập địa chỉ email.';
        if (!EMAIL_REGEX.test(trimmed)) return 'Email không đúng định dạng (vd: ten@domain.com).';
        return '';
    }

    function validatePhone(value) {
        const cleaned = String(value || '').trim().replace(/\s+/g, '');
        if (!cleaned) return 'Vui lòng nhập số điện thoại.';
        if (!PHONE_REGEX.test(cleaned)) return 'Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0.';
        return '';
    }

    function validatePassword(value) {
        const str = String(value || '');
        if (!str) return 'Vui lòng nhập mật khẩu.';
        if (str.length < 6) return 'Mật khẩu phải có ít nhất 6 ký tự.';
        return '';
    }

    function validateConfirmPassword(password, confirm) {
        const conf = String(confirm || '');
        if (!conf) return 'Vui lòng nhập lại mật khẩu.';
        if (conf !== String(password || '')) return 'Mật khẩu xác nhận không khớp.';
        return '';
    }

    function validateRequired(value, label = 'trường này') {
        const trimmed = String(value || '').trim();
        if (!trimmed) return `Vui lòng nhập ${label}.`;
        return '';
    }

    function getErrorElement(inputEl) {
        if (!inputEl) return null;
        const described = inputEl.getAttribute('aria-describedby');
        if (described) {
            const byId = document.getElementById(described.split(' ')[0]);
            if (byId && byId.classList.contains('field-error')) return byId;
        }
        const group = inputEl.closest('.form-group');
        return group ? group.querySelector('.field-error') : null;
    }

    function showFieldError(inputEl, message) {
        if (!inputEl) return;
        const errEl = getErrorElement(inputEl);
        if (message) {
            inputEl.classList.add('is-invalid');
            inputEl.setAttribute('aria-invalid', 'true');
            if (errEl) errEl.textContent = message;
        } else {
            clearFieldError(inputEl);
        }
    }

    function clearFieldError(inputEl) {
        if (!inputEl) return;
        inputEl.classList.remove('is-invalid');
        inputEl.removeAttribute('aria-invalid');
        const errEl = getErrorElement(inputEl);
        if (errEl) errEl.textContent = '';
    }

    function clearFormErrors(formEl) {
        if (!formEl) return;
        formEl.querySelectorAll('.is-invalid').forEach(el => clearFieldError(el));
        formEl.querySelectorAll('.field-error').forEach(el => { el.textContent = ''; });
    }

    SketchShop.Validate = {
        validateName,
        validateEmail,
        validatePhone,
        validatePassword,
        validateConfirmPassword,
        validateRequired,
        showFieldError,
        clearFieldError,
        clearFormErrors
    };
})(window);

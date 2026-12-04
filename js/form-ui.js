
document.addEventListener('click', function (e) {
    var btn = e.target.closest('.toggle-password');
    if (!btn) return;
    var input = btn.parentElement.querySelector('input');
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.setAttribute('aria-pressed', String(show));
    btn.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
});

var password = document.getElementById('reg-password');
var confirmInput = document.getElementById('reg-confirm');

// Chỉ trang đăng ký có 2 ô này
if (password && confirmInput) {
    var rules = {
        length: function (v) { return v.length >= 8; },
        number: function (v) { return /[0-9]/.test(v); },
        letter: function (v) { return /[A-Za-z]/.test(v); }
    };
    var strength = document.querySelector('.strength');
    var items = document.querySelectorAll('.checklist li');

    // Calc Password
    function passwordLevel(v) {
        var passed = 0;
        items.forEach(function (li) {
            var ok = rules[li.dataset.rule](v);
            li.classList.toggle('ok', ok);
            if (ok) passed++;
        });
        if (!v) return 0;
        return passed === 3 && v.length >= 12 ? 4 : passed;
    }

    function checkMatch() {
        var wrong = confirmInput.value && confirmInput.value !== password.value;
        confirmInput.setCustomValidity(wrong ? 'Mật khẩu nhập lại không khớp' : '');
    }

    password.addEventListener('input', function () {
        strength.dataset.level = passwordLevel(password.value);
        checkMatch();
    });
    confirmInput.addEventListener('input', checkMatch);
}

var form = document.querySelector('.auth-form');
if (form) {
    form.addEventListener('submit', function (event) {
        event.preventDefault();
        document.querySelector('.auth-status').textContent = 'Đây là bản mẫu. Thông tin chưa được gửi.';
    });
    form.querySelector('button[type="submit"]').disabled = false;
}

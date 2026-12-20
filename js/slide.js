// Bài trình chiếu chạy độc lập. Vị trí nằm trên URL, ví dụ #4 hoặc ?all#5.
(function () {
    'use strict';

    const byId = id => document.getElementById(id);
    const deck = byId('deck');
    const slides = [...deck.querySelectorAll('.slide')];
    const toc = byId('toc');
    const help = byId('help');
    const notes = byId('notes');
    const lab = byId('lab');
    const labBtn = byId('labBtn');
    const showAll = new URLSearchParams(location.search).has('all');
    let current = 0;

    const links = slides.map((slide, index) => {
        const title = slide.querySelector('h1, h2');
        title.id = 'slide-title-' + (index + 1);
        slide.setAttribute('aria-labelledby', title.id);
        const item = document.createElement('li');
        const link = document.createElement('button');
        link.type = 'button';
        link.addEventListener('click', () => {
            toc.close();
            show(index);
        });
        item.append(link);
        toc.querySelector('ol').append(item);
        return link;
    });

    function reveal(visible) {
        const slide = slides[current];
        const answer = slide.querySelector('.frag');
        const pending = answer && !visible;
        if (answer) {
            answer.hidden = !visible;
            slide.querySelector('[data-reveal]').hidden = visible;
        }
        byId('step').hidden = !pending;
        byId('nextBtn').setAttribute('aria-label', pending ? 'Hiện ý tiếp theo' : 'Trang tiếp theo');
    }

    function show(index, expanded = false, page) {
        const target = Math.min(slides.length - 1, Math.max(0, index));
        const slide = slides[target];
        const speech = slide.querySelector('.speech');
        slides[current].hidden = true;
        links[current].removeAttribute('aria-current');
        slide.classList.toggle('back', target < current);
        current = target;
        slide.hidden = false;
        slide.scrollTop = 0;
        links[current].setAttribute('aria-current', 'page');
        reveal(showAll || expanded || !lab.hidden);

        byId('prevBtn').disabled = current === 0;
        byId('nextBtn').disabled = current === slides.length - 1;
        byId('count').textContent = `${current + 1} / ${slides.length}`;
        byId('progress').value = current + 1;
        byId('currentTitle').textContent = ' · ' + slide.querySelector('h1, h2').textContent;
        byId('chapter').textContent = current ? slide.querySelector('.eyebrow').textContent : 'Tủ sách HCMUE';
        byId('speaker').textContent = speech.dataset.speaker;
        byId('timing').textContent = speech.dataset.time;
        byId('speech').textContent = lab.hidden ? speech.textContent : slide.querySelector('.lab-source').dataset.talk;
        notes.scrollTop = 0;
        const hash = '#' + (current + 1);
        if (location.hash !== hash) history.replaceState(null, '', hash);
        byId('labSelect').selectedIndex = current;
        lab.dispatchEvent(new CustomEvent('lessonchange', { detail: page }));
    }

    function fromHash() {
        const page = /^#\d+$/.test(location.hash) ? Number(location.hash.slice(1)) : 1;
        show(page - 1);
    }

    function move(direction, skip = false) {
        const answer = slides[current].querySelector('.frag');
        const forward = direction > 0;
        if (lab.hidden && answer && !showAll && !skip && answer.hidden === forward) return reveal(forward);
        const target = current + direction;
        if (slides[target]) show(target, skip || direction < 0);
    }

    function toggleNotes() {
        notes.hidden = !notes.hidden;
        byId('notesBtn').setAttribute('aria-expanded', String(!notes.hidden));
    }

    function toggleLab(event) {
        const link = event?.currentTarget.closest('a[data-lab]');
        if (link) {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
        }
        lab.hidden = !lab.hidden;
        byId('viewport').hidden = !lab.hidden;
        labBtn.setAttribute('aria-expanded', String(!lab.hidden));
        labBtn.setAttribute('aria-label', lab.hidden ? 'Thực hành code và web' : 'Về slide');
        labBtn.querySelector('span').textContent = lab.hidden ? 'Thực hành' : 'Về slide';
        const notesBtn = byId('notesBtn');
        notesBtn.querySelector('span').textContent = lab.hidden ? 'Ghi chú' : 'Giải thích';
        notesBtn.title = lab.hidden ? 'Ghi chú người nói (N)' : 'Giải thích code (N)';
        notesBtn.setAttribute('aria-label', lab.hidden ? 'Ghi chú người nói' : 'Giải thích code');
        const url = new URL(location.href);
        if (lab.hidden) url.searchParams.delete('lab');
        else url.searchParams.set('lab', '1');
        history.replaceState(null, '', url);
        show(current, false, link?.getAttribute('href'));
        if (event?.currentTarget.id === 'coverLab') byId('htmlBtn').click();
        (lab.hidden ? labBtn : lab).focus({ preventScroll: true });
    }

    function openPanel(panel) {
        if (panel === toc) {
            links.forEach((link, index) => {
                link.textContent = slides[index].querySelector('h1, h2').textContent;
            });
        }
        panel.showModal();
        if (panel === toc) links[current].focus();
    }

    const fs = byId('fsBtn');
    fs.hidden = !document.fullscreenEnabled;
    async function fullscreen() {
        if (fs.hidden) return;
        const notice = byId('screenNotice');
        notice.textContent = '';
        try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
        } catch {
            notice.textContent = 'Trình duyệt không cho phép toàn màn hình. Trên máy tính, bạn có thể thử phím F11.';
            setTimeout(() => { notice.textContent = ''; }, 5000);
        }
    }

    document.addEventListener('fullscreenchange', () => {
        const active = !!document.fullscreenElement;
        fs.setAttribute('aria-pressed', String(active));
        fs.title = active ? 'Thoát toàn màn hình (F)' : 'Toàn màn hình (F)';
    });
    byId('progress').max = slides.length;
    byId('prevBtn').addEventListener('click', () => move(-1));
    byId('nextBtn').addEventListener('click', () => move(1));
    byId('tocBtn').addEventListener('click', () => openPanel(toc));
    byId('helpBtn').addEventListener('click', () => openPanel(help));
    byId('notesBtn').addEventListener('click', toggleNotes);
    labBtn.addEventListener('click', toggleLab);
    byId('coverLab').addEventListener('click', toggleLab);
    byId('closeLab').addEventListener('click', toggleLab);
    deck.querySelectorAll('a[data-lab]').forEach(link => link.addEventListener('click', toggleLab));
    byId('labSelect').addEventListener('change', event => show(event.target.selectedIndex));
    fs.addEventListener('click', fullscreen);
    deck.querySelectorAll('[data-reveal]').forEach(button => button.addEventListener('click', () => reveal(true)));
    window.addEventListener('hashchange', fromHash);
    fromHash();
    if (new URLSearchParams(location.search).has('lab')) toggleLab();

    document.addEventListener('keydown', event => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
        const key = event.key.toLowerCase();
        if (toc.open || help.open) {
            if (key === 'm' && toc.open) toc.close();
            if (key === '?' && help.open) help.close();
            return;
        }
        if (key === 'escape' && !notes.hidden) return toggleNotes();
        if (key === 'escape' && !lab.hidden && !event.target.matches('textarea, select')) return toggleLab();
        if (event.target.matches('input, textarea, select') || event.target.isContentEditable) return;
        if (key === ' ' && event.target.closest('button, a')) return;
        switch (key) {
            case 'arrowright': move(1, event.shiftKey); break;
            case 'pagedown':
            case ' ': move(1); break;
            case 'arrowleft':
            case 'pageup': move(-1); break;
            case 'home': show(0); break;
            case 'end': show(slides.length - 1); break;
            case 'm': openPanel(toc); break;
            case 'c': toggleLab(); break;
            case 'n': toggleNotes(); break;
            case 'f': fullscreen(); break;
            case '?': openPanel(help); break;
            default: return;
        }
        event.preventDefault();
    });

    let start;
    deck.addEventListener('touchstart', event => {
        start = event.touches.length === 1 && !event.target.closest('input, button, a, label')
            ? event.touches[0] : null;
    }, { passive: true });
    deck.addEventListener('touchend', event => {
        if (!start) return;
        const dx = event.changedTouches[0].clientX - start.clientX;
        const dy = event.changedTouches[0].clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
    }, { passive: true });

    // Tính theo mốc thời gian để không bị chậm khi người nói chuyển sang thẻ demo.
    const duration = (11 * 60 + 30) * 1000;
    const timerBtn = byId('timerBtn');
    let remaining = duration;
    let deadline;
    let interval;

    function drawTime() {
        const seconds = Math.ceil(remaining / 1000);
        const pad = n => String(n).padStart(2, '0');
        byId('timer').textContent = seconds ? pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60) : 'Hết giờ';
    }

    function pause() {
        clearInterval(interval);
        interval = null;
        timerBtn.textContent = remaining && remaining < duration ? 'Tiếp tục' : 'Bắt đầu';
        drawTime();
    }

    function tick() {
        remaining = Math.max(0, deadline - Date.now());
        if (remaining) drawTime();
        else pause();
    }

    timerBtn.addEventListener('click', () => {
        if (interval) {
            tick();
            return pause();
        }
        deadline = Date.now() + (remaining || duration);
        timerBtn.textContent = 'Tạm dừng';
        interval = setInterval(tick, 250);
        tick();
    });
    byId('resetTimer').addEventListener('click', () => {
        remaining = duration;
        pause();
    });

    // Các ví dụ chỉ thay đổi giao diện của slide, không nạp kho dữ liệu cửa hàng.
    const money = value => value.toLocaleString('vi-VN') + '₫';

    function onChoice(id, update) {
        const buttons = byId(id).querySelectorAll('button');
        function select(choice) {
            buttons.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
            update(choice);
        }
        buttons.forEach(button => button.addEventListener('click', () => select(button)));
        select(byId(id).querySelector('[aria-pressed="true"]'));
    }

    onChoice('thumbs', button => {
        const image = button.querySelector('img');
        byId('preview').src = image.src;
        byId('preview').alt = image.alt;
    });

    const budget = byId('budget');
    const books = [...byId('estimate').querySelectorAll('[type="checkbox"]')];
    const suggest = byId('suggest');
    const balance = byId('balance');

    function estimate() {
        const chosen = books.filter(book => book.checked);
        const total = chosen.reduce((sum, book) => sum + Number(book.value), 0);
        byId('cost').textContent = money(total);
        const gap = total - budget.valueAsNumber;
        const valid = budget.validity.valid && Number.isSafeInteger(budget.valueAsNumber);
        byId('budgetLabel').textContent = valid ? money(budget.valueAsNumber) : 'này';
        balance.classList.toggle('warning', !valid || gap > 0);
        balance.textContent = valid ? (gap > 0 ? 'Còn thiếu ' : 'Còn dư ') + money(Math.abs(gap))
            : 'Nhập số nguyên từ 0 đến 999.999.999₫.';
        const extras = chosen.filter(book => book.hasAttribute('data-extra')).sort((a, b) => b.value - a.value);
        const skipped = [];
        let saving = 0;
        for (const book of extras) {
            if (!valid || saving >= gap) break;
            skipped.push(book);
            saving += Number(book.value);
        }
        suggest.hidden = !skipped.length;
        suggest.textContent = `Bỏ ${skipped.length} cuốn tham khảo (−${money(saving)})`;
        return skipped;
    }

    byId('estimate').addEventListener('input', estimate);
    suggest.addEventListener('click', () => {
        estimate().forEach(book => { book.checked = false; });
        estimate();
    });
    byId('resetBudget').addEventListener('click', () => {
        budget.value = budget.defaultValue;
        books.forEach(book => { book.checked = book.defaultChecked; });
        estimate();
    });
    estimate();

    onChoice('delivery', button => {
        const fee = Number(button.value);
        const total = 180000 - 18000 + fee;
        const deposit = Math.round(total * 0.3);
        byId('shipping').textContent = money(fee);
        byId('orderTotal').textContent = money(total);
        byId('deposit').textContent = money(deposit);
        byId('remainder').textContent = money(total - deposit);
    });

    const pickup = byId('pickup');
    const code = byId('pickupCode');
    const confirm = pickup.querySelector('[type="submit"]');
    const result = byId('pickupResult');
    const hint = result.textContent;
    pickup.addEventListener('submit', event => {
        event.preventDefault();
        if (confirm.disabled) return;
        const matched = code.value.trim().toUpperCase() === byId('sampleCode').textContent;
        code.setAttribute('aria-invalid', String(!matched));
        result.classList.toggle('warning', !matched);
        result.textContent = matched ? 'Đã giao · Đã thu 113.400₫ · Còn trả 0₫.'
            : 'Sai mã. Đơn vẫn sẵn sàng nhận, chưa thu thêm tiền.';
        code.disabled = confirm.disabled = matched;
    });
    pickup.addEventListener('reset', () => {
        code.disabled = confirm.disabled = false;
        code.removeAttribute('aria-invalid');
        result.classList.remove('warning');
        result.textContent = hint;
    });

    onChoice('rating', button => {
        const stars = Number(button.value);
        const mean = (5 + 4 + 5 + stars) / 4;
        byId('average').textContent = mean.toFixed(1).replace('.', ',') + ' / 5';
        byId('formula').textContent = `(5 + 4 + 5 + ${stars}) ÷ 4`;
    });
})();

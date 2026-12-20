// Trích đoạn đi cùng từng slide. Code nhập tay không bao giờ chạy trong trang cửa hàng.
(function () {
    'use strict';

    const byId = id => document.getElementById(id);
    const lab = byId('lab');
    const lessons = [...document.querySelectorAll('#deck .lab-source')];
    const menu = byId('labSelect');
    const input = byId('labInput');
    const code = byId('labCode');
    const files = byId('labFile');
    const result = byId('labResult');
    const preview = byId('labPreview');
    const web = byId('labWeb');
    const stage = byId('labWindow');
    const site = lab.querySelector('.lab-site');
    const htmlEditor = byId('htmlEditor');
    const htmlInput = byId('htmlInput');
    const htmlStatus = byId('htmlStatus');
    const htmlPaint = byId('htmlPaint');
    const drafts = new Map();
    let lesson;
    let webLesson;
    let liveTimer;
    let original;
    let runner;
    let fontSize = 16;

    lessons.forEach((source, index) => {
        const label = String(index + 1).padStart(2, '0') + ' · ' + source.dataset.title;
        menu.add(new Option(label, String(index + 1)));
    });

    function showCode() {
        const lines = input.value.split('\n');
        const fragment = document.createDocumentFragment();
        const tokens = /\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`|\b(?:const|let|function|new|return|if|else|for|of|while|do|break|true|false|null|undefined|Infinity|class)\b|\b\d+\b/g;
        for (const line of lines) {
            const row = document.createElement('span');
            let start = 0;
            for (const match of line.matchAll(tokens)) {
                row.append(line.slice(start, match.index));
                const part = document.createElement('span');
                part.textContent = match[0];
                const c = match[0][0];
                part.className = c === '/' ? 'comment' : /["'`]/.test(c) ? 'string' : /\d/.test(c) ? 'number' : 'keyword';
                row.append(part);
                start = match.index + match[0].length;
            }
            row.append(line.slice(start));
            fragment.append(row);
        }
        code.replaceChildren(fragment);
    }

    function focusExcerpt() {
        const first = code.querySelector('.excerpt');
        if (first) code.scrollTop += first.getBoundingClientRect().top - code.getBoundingClientRect().top - 12;
    }
    new ResizeObserver(focusExcerpt).observe(code);

    // Các dòng còn lại là dữ liệu thử và lời gọi hàm, không nằm trong tệp gốc.
    function showReferences() {
        files.replaceChildren();
        const offsets = (lesson.dataset.at || '1').split(' ').map(Number);
        lesson.dataset.lines.split(' ').forEach((ref, index) => {
            const [file, range] = ref.split(':');
            const [from, to] = range.split('-').map(Number);
            const start = offsets[index] - 1;
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = file + ':' + from + (from === to ? '' : '–' + to);
            button.title = 'Tô sáng đoạn trích trong mã gốc';
            button.setAttribute('aria-pressed', 'false');
            button.addEventListener('click', () => {
                const active = button.getAttribute('aria-pressed') === 'false';
                for (const item of files.children) item.setAttribute('aria-pressed', String(active && item === button));
                [...code.children].forEach((row, i) => row.classList.toggle('excerpt', active && i >= start && i <= start + to - from));
                focusExcerpt();
            });
            if (index) files.append(' · ');
            files.append(button);
        });
    }

    function edit(active) {
        const previous = active ? code : input;
        const scroll = previous.scrollTop / Math.max(1, previous.scrollHeight - previous.clientHeight);
        code.hidden = active;
        input.hidden = !active;
        byId('editCode').textContent = active ? 'Xem code' : 'Sửa code';
        for (const button of files.children) {
            button.disabled = active || input.value !== original;
            button.setAttribute('aria-pressed', 'false');
        }
        if (active) input.focus();
        else showCode();
        const current = active ? input : code;
        current.scrollTop = scroll * (current.scrollHeight - current.clientHeight);
    }

    function print(text, error = false) {
        result.classList.toggle('error', error);
        result.textContent = text;
        result.scrollTop = 0;
    }

    // Hàm này chỉ chạy trong iframe sandbox có origin riêng. Worker có thể bị dừng
    // nếu người thuyết trình vô tình viết vòng lặp không kết thúc.
    function runIsolated() {
        window.onmessage = event => {
            if (event.source !== parent || typeof event.data !== 'string') return;
            const prefix = `"use strict"; const lines = []; const console = { log(...values) {
                if (lines.length < 40) lines.push(values.map(v => typeof v === 'object' ? JSON.stringify(v) : String(v)).join(' ').slice(0, 1000));
            }};`;
            const file = new Blob([prefix, '\n', event.data, '\npostMessage(lines.join("\\n"));'], { type: 'text/javascript' });
            const url = URL.createObjectURL(file);
            const worker = new Worker(url);
            URL.revokeObjectURL(url);
            function finish(text, error) {
                worker.terminate();
                parent.postMessage({ text, error }, '*');
            }
            worker.onmessage = e => finish(String(e.data).slice(0, 5000) || 'Đã chạy. Dùng console.log để in kết quả.', false);
            worker.onerror = e => {
                e.preventDefault();
                const line = Math.max(1, e.lineno - prefix.split('\n').length);
                finish('Dòng ' + line + ': ' + e.message, true);
            };
        };
    }

    function stopRunner() {
        if (runner) {
            clearTimeout(runner.timeout);
            runner.remove();
            runner = null;
        }
    }

    window.addEventListener('message', event => {
        if (!runner || event.source !== runner.contentWindow || event.origin !== 'null') return;
        if (typeof event.data?.text !== 'string') return;
        print(event.data.text, event.data.error === true);
        stopRunner();
    });

    function run() {
        if (!htmlEditor.hidden) return applyHtml();
        stopRunner();
        const source = input.value;
        const html = lesson.dataset.lines.startsWith('css/');
        preview.hidden = !html;
        result.hidden = html;
        const policy = "default-src 'none'; base-uri 'none'; form-action 'none';";
        if (html) {
            print('');
            preview.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="${policy} style-src 'unsafe-inline'">
                <style>:root { --ink:#1e1b18; --border-ink:#1e1b18; --bg-card:#fffdf8; --radius-sm:6px;
                --ease-spring:cubic-bezier(.34,1.56,.64,1); --ease-ink:cubic-bezier(.22,1,.36,1);
                --shadow-ink-sm:2px 2px #1e1b18; --shadow-ink:4px 4px #1e1b18; }
                body { margin:8px; font-family:system-ui; }</style>` + source;
            return;
        }

        preview.removeAttribute('srcdoc');
        print('Đang chạy…');
        const frame = document.createElement('iframe');
        runner = frame;
        frame.hidden = true;
        frame.title = 'Chạy ví dụ JavaScript';
        frame.sandbox = 'allow-scripts';
        frame.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy"
            content="${policy} script-src 'unsafe-inline'; worker-src blob:"><script>(${runIsolated.toString()})()</script>`;
        frame.onload = () => {
            if (frame !== runner) return;
            clearTimeout(frame.timeout);
            frame.timeout = setTimeout(() => {
                stopRunner();
                print('Đã dừng sau 2 giây. Kiểm tra vòng lặp và thử lại.', true);
            }, 2000);
            frame.contentWindow.postMessage(source, '*');
        };
        frame.timeout = setTimeout(() => {
            stopRunner();
            print('Chưa mở được trình chạy code. Hãy bấm Chạy để thử lại.', true);
        }, 8000);
        lab.append(frame);
    }

    function resizeWeb() {
        const width = stage.clientWidth;
        if (!width) return;
        const mode = lab.hidden ? (width > 400 && stage.parentElement.dataset.width) : byId('labWidth').value;
        const target = mode === 'fit' ? width : Number(mode) || (width >= 540 ? Math.max(width, 960) : width);
        const scale = Math.min(1, width / target);
        web.style.width = target + 'px';
        web.style.height = Math.floor(stage.clientHeight / scale) + 'px';
        web.style.transform = 'scale(' + scale + ')';
        byId('webSize').textContent = target + ' px · ' + Math.round(scale * 100) + '%';
    }

    function openPage(page) {
        web.src = page;
        byId('labRoute').selectedIndex = 0;
    }

    // Dùng chung một website khi chuyển giữa khung trên slide và chế độ code.
    function mountWeb(source, page) {
        const slot = lab.hidden ? source.closest('.slide').querySelector('.live-mount') : site;
        if (!slot) return;
        if (stage.parentElement !== slot) {
            const before = slot === site ? site.querySelector('.lab-foot') : null;
            if (slot.moveBefore) slot.moveBefore(stage, before);
            else slot.insertBefore(stage, before);
        }
        if (source !== webLesson || (page && !source.closest('.slide').querySelector('.live-mount'))) {
            openPage(page || source.dataset.web);
        }
        webLesson = source;
        resizeWeb();
    }

    // HTML trực tiếp: tách văn bản và thuộc tính trình bày, không chèn HTML nhập tay vào web.
    function tellWeb(action, fields = {}) {
        web.contentWindow.postMessage({ lab: action, ...fields }, window.origin === 'null' ? '*' : window.origin);
    }

    function paintHtml() {
        htmlPaint.replaceChildren();
        for (const part of htmlInput.value.split(/("[^"]*"|<\/?button\b|\b(?:class|style)=)/g)) {
            const token = document.createElement('span');
            token.className = part.startsWith('"') ? 'string' : part.startsWith('<') ? 'keyword' : '';
            token.textContent = part;
            htmlPaint.append(token);
        }
        htmlPaint.append('\n');
        htmlPaint.scrollTop = htmlInput.scrollTop;
    }

    function loadControl() {
        clearTimeout(liveTimer);
        htmlInput.disabled = true;
        htmlInput.value = '';
        paintHtml();
        htmlStatus.textContent = 'Đang lấy nút trên web…';
        tellWeb('control');
    }

    function liveHtml(active) {
        clearTimeout(liveTimer);
        lab.classList.toggle('live-html', active);
        htmlEditor.hidden = htmlStatus.hidden = !active;
        byId('sourceBtn').setAttribute('aria-pressed', String(!active));
        byId('htmlBtn').setAttribute('aria-pressed', String(active));
        byId('runCode').textContent = active ? 'Áp dụng' : '▶ Chạy';
        byId('labTip').textContent = active
            ? 'Đổi chữ, thử btn-accent hoặc btn-primary, sửa border-radius. Bấm nút vừa sửa trên web để thử chức năng.'
            : lesson.dataset.tip;
        if (!active) return tellWeb('restore');
        if (lab.dataset.view === 'code') lab.querySelector('[value="both"]').click();
        loadControl();
    }

    function applyHtml() {
        clearTimeout(liveTimer);
        if (htmlInput.disabled) return;
        const template = document.createElement('template');
        template.innerHTML = htmlInput.value.trim();
        const button = template.content.firstElementChild;
        const allowed = ['color', 'background-color', 'border-color', 'border-radius', 'font-weight'];
        if (template.content.childNodes.length !== 1 || button?.tagName !== 'BUTTON' || button.children.length
            || button.getAttributeNames().some(k => k !== 'style' && k !== 'class')
            || !/^btn( btn-(?:primary|secondary|accent|sm|block|ghost|danger))*$/.test(button.className)
            || !button.textContent.trim() || button.textContent.trim().length > 80
            || (button.getAttribute('style') || '').split(';').some(rule => {
                if (!rule.trim()) return false;
                const [property, value] = rule.split(':').map(s => s.trim());
                return !allowed.includes(property) || !CSS.supports(property, value);
            })) {
            htmlStatus.textContent = 'Dùng một nút có chữ, class btn và kiểu màu, bo góc hoặc độ đậm. Web vẫn giữ bản hợp lệ gần nhất.';
            return;
        }
        const { color, backgroundColor, borderColor, borderRadius, fontWeight } = button.style;
        tellWeb('appearance', { label: button.textContent.trim(), classes: button.className,
            color, backgroundColor, borderColor, borderRadius, fontWeight });
        htmlStatus.textContent = 'Đã áp dụng trên web · Chức năng của nút vẫn giữ nguyên.';
    }

    byId('htmlBtn').addEventListener('click', () => liveHtml(true));
    byId('sourceBtn').addEventListener('click', () => liveHtml(false));
    web.addEventListener('load', () => {
        if (!htmlEditor.hidden) loadControl();
    });
    window.addEventListener('message', event => {
        if (event.source !== web.contentWindow || event.origin !== window.origin) return;
        const message = event.data;
        if (message?.lab === 'key' && ['ArrowLeft', 'ArrowRight', 'PageDown', 'PageUp', 'c', 'n'].includes(message.key)) {
            document.body.dispatchEvent(new KeyboardEvent('keydown', { key: message.key, shiftKey: message.shift, bubbles: true }));
        }
        if (htmlEditor.hidden || message?.lab !== 'control') return;
        htmlInput.disabled = !message.html;
        htmlInput.value = message.html;
        paintHtml();
        htmlStatus.textContent = message.html ? 'Sửa trực tiếp · Web tự cập nhật sau 350 ms.'
            : 'Trang này chưa có nút phù hợp. Hãy chọn Trang chủ hoặc Toán rời rạc trong Đi tới trang.';
    });
    htmlInput.addEventListener('scroll', () => { htmlPaint.scrollTop = htmlInput.scrollTop; });
    htmlInput.addEventListener('input', () => {
        paintHtml();
        clearTimeout(liveTimer);
        liveTimer = setTimeout(applyHtml, 350);
    });

    function pending() {
        stopRunner();
        preview.hidden = true;
        result.hidden = false;
        print('Đã sửa · Bấm Chạy hoặc Ctrl + Enter để xem kết quả.');
    }

    lab.addEventListener('lessonchange', event => {
        const source = lessons[menu.selectedIndex];
        if (event.detail && lab.dataset.view === 'code') lab.querySelector('[value="both"]').click();
        if (source !== lesson && !htmlEditor.hidden) liveHtml(false);
        mountWeb(source, event.detail);
        if (lab.hidden || source === lesson) return;
        lesson = source;
        original = source.textContent.replace(/^ {20}/gm, '').trim();
        input.value = drafts.get(source) ?? original;
        showReferences();
        byId('labTip').textContent = source.dataset.tip;
        edit(false);
        code.scrollTop = 0;
        lab.scrollTop = 0;
        if (drafts.has(source)) pending();
        else run();
    });

    input.addEventListener('input', () => {
        if (input.value === original) drafts.delete(lesson);
        else drafts.set(lesson, input.value);
        pending();
    });
    byId('editCode').addEventListener('click', () => edit(input.hidden));
    byId('resetCode').addEventListener('click', () => {
        if (!htmlEditor.hidden) return loadControl();
        drafts.delete(lesson);
        input.value = original;
        edit(false);
        code.scrollTop = 0;
        run();
    });
    byId('runCode').addEventListener('click', run);
    lab.addEventListener('keydown', event => {
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            run();
        }
    });
    byId('copyCode').addEventListener('click', async event => {
        const button = event.currentTarget;
        const editor = htmlEditor.hidden ? input : htmlInput;
        try {
            await navigator.clipboard.writeText(editor.value);
            button.textContent = 'Đã chép';
        } catch {
            if (editor === input) edit(true);
            editor.select();
            button.textContent = 'Ctrl + C';
        }
        setTimeout(() => { button.textContent = 'Sao chép'; }, 1800);
    });

    function zoom(delta) {
        fontSize = Math.min(26, Math.max(13, fontSize + delta));
        lab.style.setProperty('--code-size', fontSize + 'px');
        focusExcerpt();
    }
    byId('larger').addEventListener('click', () => zoom(1));
    byId('smaller').addEventListener('click', () => zoom(-1));
    const views = lab.querySelectorAll('.lab-views button');
    views.forEach(button => button.addEventListener('click', () => {
        lab.dataset.view = button.value;
        views.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    }));

    byId('labRoute').addEventListener('change', event => {
        if (event.target.value) openPage(event.target.value);
    });
    byId('labWidth').addEventListener('change', resizeWeb);
    new ResizeObserver(resizeWeb).observe(stage);
    byId('resetWeb').addEventListener('click', () => {
        if (!confirm('Nạp lại đơn, tài khoản và giỏ mẫu trong khung thực hành? Thay đổi ở đây sẽ mất. Cửa hàng bên ngoài không bị ảnh hưởng.')) return;
        const target = new URL(lesson.dataset.web, location.href);
        target.searchParams.set('lab-reset', menu.value);
        openPage(target.href);
    });
})();

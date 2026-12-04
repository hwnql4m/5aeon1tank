const search = document.querySelector('.site-search');
const query = search.querySelector('input');
const panel = search.querySelector('.search-suggestions');
const list = panel.querySelector('[role="listbox"]');
const noSuggestions = panel.querySelector('p');
const count = document.querySelector('#catalog-count');
const empty = document.querySelector('#catalog-empty');

const words = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replaceAll('đ', 'd').match(/[a-z0-9]+/g) ?? [];
const books = [...document.querySelectorAll('.product-card')].map(card => {
    const heading = card.querySelector('h3');
    return { card, heading, title: heading.textContent, words: words(heading.textContent) };
});
let suggestions = [];
let active = -1;

function oneEdit(a, b) {
    if (a.length > b.length) [a, b] = [b, a];
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
    return a.slice(i + 1) === b.slice(i + 1)
        || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

function rank(term, word) {
    if (word === term) return 0;
    if (word.startsWith(term)) return 1;
    if (term.length >= 3 && [-1, 0, 1].some(offset => {
        const length = term.length + offset;
        return word.length >= length && oneEdit(term, word.slice(0, length));
    })) return 3;
    return Infinity;
}

function setActive(index) {
    list.children[active]?.setAttribute('aria-selected', 'false');
    active = index;
    if (index < 0) {
        query.removeAttribute('aria-activedescendant');
    } else {
        const option = list.children[index];
        option.setAttribute('aria-selected', 'true');
        query.setAttribute('aria-activedescendant', option.id);
        option.scrollIntoView({ block: 'nearest' });
    }
}

function closeSuggestions() {
    panel.hidden = true;
    query.setAttribute('aria-expanded', 'false');
    setActive(-1);
}

function update() {
    const terms = words(query.value);
    const matches = [];
    for (const book of books) {
        const score = terms.reduce((total, term) => total + Math.min(...book.words.map(word => rank(term, word))), 0);
        book.card.hidden = score === Infinity;
        if (!book.card.hidden) matches.push({ book, score });
    }
    count.textContent = `${matches.length} đầu sách`;
    empty.hidden = matches.length > 0;
    setActive(-1);
    suggestions = terms.length
        ? matches.sort((a, b) => a.score - b.score).slice(0, 5).map(match => match.book)
        : [];
    list.replaceChildren(...suggestions.map((book, i) => {
        const option = document.createElement('li');
        option.id = 'book-suggestion-' + i;
        option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', 'false');
        option.textContent = book.title;
        return option;
    }));
    list.hidden = suggestions.length === 0;
    noSuggestions.hidden = !list.hidden;
    panel.hidden = terms.length === 0 || document.activeElement !== query;
    query.setAttribute('aria-expanded', String(!panel.hidden && !list.hidden));
}

function choose(book) {
    query.value = book.title;
    update();
    closeSuggestions();
    book.heading.tabIndex = -1;
    book.heading.focus();
}

query.addEventListener('focus', update);
query.addEventListener('input', update);
query.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && !panel.hidden) {
        event.preventDefault();
        closeSuggestions();
    } else if (event.key === 'Enter' && active >= 0) {
        event.preventDefault();
        choose(suggestions[active]);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (panel.hidden) update();
        if (!suggestions.length) return;
        event.preventDefault();
        const last = suggestions.length - 1;
        setActive(event.key === 'ArrowDown' ? (active === last ? 0 : active + 1) : (active <= 0 ? last : active - 1));
    }
});

list.addEventListener('mousedown', event => { event.preventDefault(); });
list.addEventListener('click', event => {
    const index = [...list.children].indexOf(event.target.closest('[role="option"]'));
    if (index >= 0) choose(suggestions[index]);
});
search.addEventListener('focusout', event => {
    if (!search.contains(event.relatedTarget)) closeSuggestions();
});
search.addEventListener('submit', event => {
    event.preventDefault();
    closeSuggestions();
    document.querySelector('#catalog-title').focus();
});

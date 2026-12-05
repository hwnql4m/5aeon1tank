const progress = document.querySelector('.page-progress');
const finish = () => { progress.dataset.done = ''; };
if (document.readyState === 'complete') finish();
else window.addEventListener('load', finish, { once: true });

const account = document.querySelector('.account-menu');
document.addEventListener('click', event => {
    if (account.open && !account.contains(event.target)) account.open = false;
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && account.open) {
        account.open = false;
        account.querySelector('summary').focus();
    }
});



document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".site-header");
    const subNav = document.getElementById("subNav");
    if (!header || !subNav) return;
    let lastScrollY = window.scrollY;
    let ticking = false;
    const scrollThreshold = 12; 
    const updateHeaderOnScroll = () => {
        const currentScrollY = Math.max(0, window.scrollY);
        const diff = currentScrollY - lastScrollY;
        header.classList.toggle("is-scrolled", currentScrollY > 10);
        if (currentScrollY <= 60) {
            subNav.classList.remove("hide-nav");
            lastScrollY = currentScrollY;
        } 
        else if (Math.abs(diff) >= scrollThreshold) {
            if (diff > 0) {
                subNav.classList.add("hide-nav");
            } else {
                subNav.classList.remove("hide-nav");
            }
            lastScrollY = currentScrollY;
        }
        ticking = false;
    };
    window.addEventListener("scroll", () => {
        if (!ticking) {
            window.requestAnimationFrame(updateHeaderOnScroll);
            ticking = true;
        }
    }, { passive: true });
});


document.addEventListener("DOMContentLoaded", () => {
    const hoursEl = document.getElementById("fs-hours");
    const minutesEl = document.getElementById("fs-minutes");
    const secondsEl = document.getElementById("fs-seconds");
    if (!hoursEl || !minutesEl || !secondsEl) return;

    let remainingSeconds = 3 * 3600 + 45 * 60 + 59; // 03:45:59

    setInterval(() => {
        if (remainingSeconds <= 0) return;
        remainingSeconds--;

        const h = String(Math.floor(remainingSeconds / 3600)).padStart(2, "0");
        const m = String(Math.floor((remainingSeconds % 3600) / 60)).padStart(2, "0");
        const s = String(remainingSeconds % 60).padStart(2, "0");

        hoursEl.textContent = h;
        minutesEl.textContent = m;
        secondsEl.textContent = s;
    }, 1000);
});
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

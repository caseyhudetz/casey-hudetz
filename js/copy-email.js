// Email links copy the address and show a short confirmation instead of opening a mail app.
// The mailto: address stays in the HTML so agents and visitors without JavaScript still get it.
(() => {
    let toast, timer;

    function show(message) {
        if (!toast) {
            toast = document.createElement('div');
            toast.setAttribute('role', 'status');
            toast.style.cssText = 'position:fixed;left:50%;bottom:2rem;z-index:1000;width:max-content;max-width:calc(100vw - 2rem);padding:1rem 1.5rem;border-radius:12px;background:#1A1A1A;color:#FAFAFA;font:500 .9rem/1.4 Inter,-apple-system,BlinkMacSystemFont,sans-serif;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.2);opacity:0;transform:translate(-50%,12px);transition:opacity .2s ease,transform .2s ease;pointer-events:none';
            document.body.append(toast);
            toast.offsetWidth; // Let the first appearance animate.
        }
        toast.textContent = message;
        toast.style.opacity = '1';
        toast.style.transform = 'translate(-50%,0)';
        clearTimeout(timer);
        timer = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translate(-50%,12px)';
            timer = setTimeout(() => { toast.textContent = ''; }, 250);
        }, 2500);
    }

    async function copy(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            const field = document.createElement('textarea');
            field.value = text;
            field.style.cssText = 'position:fixed;top:0;opacity:0';
            document.body.append(field);
            field.select();
            const copied = document.execCommand('copy');
            field.remove();
            return copied;
        }
    }

    document.addEventListener('click', async event => {
        const link = event.target.closest('a[href^="mailto:"]');
        const email = link && link.getAttribute('href').slice(7).split('?')[0];
        if (!email) return;
        event.preventDefault();
        const copied = await copy(email);
        link.focus({ preventScroll: true });
        show(copied ? 'Email copied to clipboard' : `Email: ${email}`);
    });
})();

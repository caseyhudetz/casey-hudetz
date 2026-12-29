// Scroll details for the homepage and talk pages: pictures that act out their project and the current section in the name bar.
(() => {
    const stories = [...document.querySelectorAll('[data-scroll-story]')];
    const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
    const sections = links.map(link => document.querySelector(link.getAttribute('href')));
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const header = document.querySelector('.header');
    const introLinks = document.getElementById('section-links');
    let queued = false;

    function update() {
        queued = false;
        const height = innerHeight;
        for (const el of stories) {
            if (still.matches) { el.style.removeProperty('--p'); continue; }
            const box = el.getBoundingClientRect();
            const middle = box.top + box.height / 2;
            // 0 when the picture's middle nears the bottom of the screen, 1 just above the center.
            const travelled = (height * .82 - middle) / (height * .44);
            // Pictures already on screen when the page opens still get their full story.
            const start = Math.max(0, travelled - scrollY / (height * .44));
            const p = (travelled - start) / Math.max(.45, 1 - start);
            el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3));
        }
        // The bar takes over the section links once the opening ones scroll away.
        if (introLinks) header.classList.toggle('past-intro', introLinks.getBoundingClientRect().bottom < header.offsetHeight);

        let current = -1;
        sections.forEach((section, i) => { if (section && section.getBoundingClientRect().top < height * .4) current = i; });
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = links.length - 1;
        links.forEach((link, i) => i === current ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current'));
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    still.addEventListener('change', queue);
    update();
})();

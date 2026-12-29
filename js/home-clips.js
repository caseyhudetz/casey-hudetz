// Homepage previews: one talk thumbnail plays once, project cards play on hover and two cards follow the scroll.
(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;

    function silentVideo(src, loop) {
        const video = Object.assign(document.createElement('video'), { muted: true, loop, playsInline: true, src });
        video.setAttribute('aria-hidden', 'true');
        return video;
    }

    // The IxDA thumbnail plays its five seconds once when it comes into view, then again on hover.
    document.querySelectorAll('.talk-thumb[data-src]').forEach(thumb => {
        let video;
        const play = () => {
            if (!video) {
                video = silentVideo(thumb.dataset.src, false);
                video.style.opacity = 0;
                video.addEventListener('playing', () => { video.style.opacity = 1; }, { once: true });
                thumb.append(video);
            }
            if (video.ended) video.currentTime = 0;
            video.play().catch(() => {});
        };
        const seen = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) { seen.disconnect(); play(); }
        }, { threshold: 1, rootMargin: '0px 0px -15% 0px' });
        seen.observe(thumb);
        thumb.closest('a').addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') play(); });
    });

    // Project cards play a preview while a mouse or keyboard focus is on them.
    document.querySelectorAll('.nfx-card[data-clip]').forEach(card => {
        const media = card.querySelector('.nfx-card-media');
        let video, active = false;
        function start() {
            active = true;
            if (!video) {
                video = silentVideo(card.dataset.clip, true);
                video.addEventListener('playing', () => video.classList.toggle('on', active));
                media.append(video);
            }
            video.play().catch(() => {});
        }
        function stop() {
            active = false;
            if (!video) return;
            video.classList.remove('on');
            video.pause();
        }
        card.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') start(); });
        card.addEventListener('pointerleave', stop);
        card.addEventListener('focus', () => { if (card.matches(':focus-visible')) start(); });
        card.addEventListener('blur', stop);
    });

    // Scrolling turns the brick model and runs the contraption. Scrolling back rewinds them.
    const FRAMES = 36, SIDE = 6;
    const cards = [...document.querySelectorAll('.nfx-card[data-scrub]')].map(card => {
        const layer = document.createElement('span');
        layer.className = 'scrub';
        layer.setAttribute('aria-hidden', 'true');
        card.querySelector('.nfx-card-media').append(layer);
        return { layer, src: card.dataset.scrub, frame: -1, loaded: false };
    });
    let queued = false;
    function update() {
        queued = false;
        for (const card of cards) {
            const box = card.layer.getBoundingClientRect();
            if (!box.height || box.top > innerHeight * 2 || box.bottom < -innerHeight) continue;
            if (!card.loaded) {
                card.loaded = true;
                const sheet = new Image();
                sheet.onload = () => { card.layer.style.backgroundImage = `url("${sheet.src}")`; card.layer.classList.add('on'); };
                sheet.src = card.src;
            }
            // Starts as the card enters from below and finishes while it is still well in view.
            const p = (innerHeight * .95 - (box.top + box.height / 2)) / (innerHeight * .62);
            const frame = Math.round(Math.min(1, Math.max(0, p)) * (FRAMES - 1));
            if (frame === card.frame) continue;
            card.frame = frame;
            card.layer.style.backgroundPosition = `${frame % SIDE * 20}% ${Math.floor(frame / SIDE) * 20}%`;
        }
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    update();
})();

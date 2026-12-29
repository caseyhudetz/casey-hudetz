// Homepage clips: a silent stage clip beside the introduction and previews on project cards.
(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;

    // The stage clip loads only where it shows. Its button pauses and plays it.
    const stage = document.querySelector('.stage');
    const film = stage?.querySelector('video');
    const toggle = stage?.querySelector('.stage-toggle');
    const wide = matchMedia('(min-width: 900px)');
    let paused = false;
    function runStage(visible) {
        if (!wide.matches || !visible || paused) return film.pause();
        if (!film.src) film.src = film.dataset.src;
        film.play().catch(() => {});
    }
    if (film && !still) {
        toggle.hidden = false;
        toggle.addEventListener('click', () => {
            paused = !paused;
            toggle.textContent = paused ? 'Play' : 'Pause';
            runStage(true);
        });
        let visible = false;
        new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; runStage(visible); }).observe(stage);
        wide.addEventListener('change', () => runStage(visible));
    }

    // Project cards play a preview while a mouse or keyboard focus is on them.
    if (still) return;
    document.querySelectorAll('.nfx-card[data-clip]').forEach(card => {
        const media = card.querySelector('.nfx-card-media');
        let video, active = false;
        function start() {
            active = true;
            if (!video) {
                video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, src: card.dataset.clip });
                video.setAttribute('aria-hidden', 'true');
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
})();

/**
 * Casey Hudetz Portfolio - Main JavaScript
 */
(function() {
    'use strict';

    // DOM Elements
    const header = document.querySelector('.header');
    const modal = document.getElementById('video-modal');
    const modalOverlay = modal.querySelector('.modal-overlay');
    const modalClose = modal.querySelector('.modal-close');
    const modalVideoContainer = document.getElementById('modal-video-container');
    const readerModal = document.getElementById('reader-modal');
    const readerOverlay = readerModal.querySelector('.reader-overlay');
    const readerClose = readerModal.querySelector('.reader-close');
    const readerShare = document.querySelector('.reader-share');
    const readerArticle = document.getElementById('reader-article');

    // Email copy-to-clipboard functionality (hero section)
    const copyEmailBtn = document.getElementById('copy-email');
    const emailToast = document.getElementById('email-toast');
    const contactEmailToast = document.getElementById('contact-email-toast');
    const emailToastTimers = new WeakMap();

    function showEmailToast(toast) {
        if (!toast) return;
        const existingTimer = emailToastTimers.get(toast);
        if (existingTimer) clearTimeout(existingTimer);
        toast.classList.add('show');
        const timer = setTimeout(() => toast.classList.remove('show'), 2500);
        emailToastTimers.set(toast, timer);
    }

    async function copyToClipboard(email, toast = emailToast) {
        try {
            await navigator.clipboard.writeText(email);
            showEmailToast(toast);
        } catch (err) {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = email;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            showEmailToast(toast);
        }
    }

    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', () => copyToClipboard(copyEmailBtn.dataset.email));
    }

    // Contact section email copy-to-clipboard
    const contactCopyEmailBtn = document.getElementById('contact-copy-email');
    if (contactCopyEmailBtn) {
        contactCopyEmailBtn.addEventListener('click', () => copyToClipboard(contactCopyEmailBtn.dataset.email, contactEmailToast));
    }

    // On phones, enhance the existing links with a disclosure.
    const sectionToggle = document.getElementById('section-toggle');
    if (sectionToggle) {
        const links = document.getElementById('section-links');
        const isOpen = () => sectionToggle.getAttribute('aria-expanded') === 'true';
        const setOpen = open => sectionToggle.setAttribute('aria-expanded', String(open));
        sectionToggle.addEventListener('click', () => setOpen(!isOpen()));
        document.addEventListener('click', event => {
            if (isOpen() && !sectionToggle.contains(event.target)) setOpen(false);
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && isOpen()) {
                setOpen(false);
                sectionToggle.focus();
            }
        });
        links.addEventListener('focusout', event => {
            if (event.relatedTarget && !links.contains(event.relatedTarget) && event.relatedTarget !== sectionToggle) {
                setOpen(false);
            }
        });
        window.matchMedia('(max-width: 680px)').addEventListener?.('change', () => setOpen(false));
        sectionToggle.hidden = false;
    }

    // Reveal the compact name header after the opening screen.
    let ticking = false;
    function updateHeader() {
        header.classList.toggle('scrolled', window.scrollY > 50);
        ticking = false;
    }
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateHeader);
            ticking = true;
        }
    }, { passive: true });
    updateHeader();

    // Scroll-triggered fade-in animations
    const fadeElements = document.querySelectorAll('.fade-in');
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -80px 0px',
        threshold: 0.1
    };

    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    fadeElements.forEach(el => fadeObserver.observe(el));

    // Video embed URL helper
    function getVideoEmbedUrl(url) {
        const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
        if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1&playsinline=1&title=0&byline=0&portrait=0`;
        const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
        if (youtubeMatch) return `https://www.youtube.com/embed/${youtubeMatch[1]}?autoplay=1&playsinline=1&rel=0`;
        return null;
    }

    // Keep the source links usable without scripts and for modified clicks.
    const inlinePlayer = document.getElementById('inline-player');
    if (inlinePlayer) {
        const closeButton = inlinePlayer.querySelector('button');
        const original = inlinePlayer.querySelector('a');
        let trigger = null;

        function closeInline(restoreFocus = true) {
            if (!trigger) return;
            const media = inlinePlayer.querySelector('video, iframe');
            if (media.tagName === 'VIDEO') {
                media.pause();
                media.removeAttribute('src');
                media.load();
            }
            media.remove();
            inlinePlayer.hidden = true;
            inlinePlayer.remove();
            if (restoreFocus) trigger.focus();
            trigger = null;
        }

        function showInline(event) {
            if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const link = event.currentTarget;
            const embed = getVideoEmbedUrl(link.href);
            if (!embed && !/\.mp4$/i.test(link.pathname)) return;
            event.preventDefault();
            if (trigger?.href === link.href) return closeInline();
            closeInline(false);
            trigger = link;
            const feature = link.closest('.selection');
            const label = feature?.querySelector('h3').textContent || link.querySelector('img')?.alt || link.textContent;
            const media = document.createElement(embed ? 'iframe' : 'video');
            if (embed) {
                media.title = label;
                media.allow = 'autoplay; fullscreen; picture-in-picture';
                media.allowFullscreen = true;
            } else {
                media.setAttribute('aria-label', label);
                media.controls = true;
                media.playsInline = true;
                media.autoplay = true;
            }

            if (feature) {
                feature.append(inlinePlayer);
            } else {
                // Finish the current thumbnail row before spanning all columns.
                let end = link;
                while (end.nextElementSibling?.matches('.video-item') &&
                       end.nextElementSibling.offsetTop === link.offsetTop) {
                    end = end.nextElementSibling;
                }
                end.after(inlinePlayer);
            }
            original.href = link.href;
            inlinePlayer.hidden = false;
            media.src = embed || link.href;
            inlinePlayer.append(media);
            closeButton.focus({ preventScroll: true });
            inlinePlayer.scrollIntoView({ block: 'nearest' });
        }

        document.querySelectorAll('a[data-inline-video]').forEach(link => {
            link.addEventListener('click', showInline);
        });
        closeButton.addEventListener('click', () => closeInline());
        inlinePlayer.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !document.fullscreenElement) closeInline();
        });
        document.querySelectorAll('.film-collections details').forEach(group => {
            group.addEventListener('toggle', () => {
                if (!group.open && group.contains(inlinePlayer)) closeInline(false);
            });
        });
    }

    // Video Modal
    function openVideoModal(videoUrl) {
        const isDirectVideo = /\.(mp4|webm|ogg)(?:[?#]|$)/i.test(videoUrl);
        modalVideoContainer.innerHTML = '';

        if (isDirectVideo) {
            const video = document.createElement('video');
            video.src = videoUrl;
            video.controls = true;
            video.autoplay = true;
            video.playsInline = true;
            video.preload = 'metadata';
            modalVideoContainer.appendChild(video);
        } else {
            const embedUrl = getVideoEmbedUrl(videoUrl);
            if (!embedUrl) return;
            const iframe = document.createElement('iframe');
            iframe.src = embedUrl;
            iframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
            iframe.setAttribute('allowfullscreen', '');
            modalVideoContainer.appendChild(iframe);
        }

        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        modalClose.focus();
    }

    function closeVideoModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        setTimeout(() => { modalVideoContainer.innerHTML = ''; }, 300);
    }

    // Video items click handlers
    document.querySelectorAll('.video-item[data-video], .podcast-video[data-video], .podcast-video-embed[data-video], .community-video-item[data-video], .fta-video-embed[data-video]').forEach(item => {
        item.addEventListener('click', () => openVideoModal(item.dataset.video));
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVideoModal(item.dataset.video); }
        });
    });

    modalClose.addEventListener('click', closeVideoModal);
    modalOverlay.addEventListener('click', closeVideoModal);

    // AI Experiments Carousel
    const carouselTrack = document.getElementById('experiments-track');
    const carouselDots = document.querySelectorAll('.experiments-carousel .carousel-dot');
    const prevBtn = document.querySelector('.carousel-prev');
    const nextBtn = document.querySelector('.carousel-next');
    const firstVideo = document.getElementById('experiment-video-1');
    let currentSlide = 0;
    const totalSlides = carouselTrack ? carouselTrack.children.length : 0;

    function updateCarousel() {
        if (!carouselTrack) return;
        carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
        carouselDots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
        // Pause all videos except current
        document.querySelectorAll('.experiment-video').forEach((video, i) => {
            if (i !== currentSlide) video.pause();
        });
    }

    function goToSlide(index) {
        currentSlide = Math.max(0, Math.min(index, totalSlides - 1));
        updateCarousel();
    }

    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
        nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    }

    carouselDots.forEach(dot => {
        dot.addEventListener('click', () => goToSlide(parseInt(dot.dataset.slide)));
    });

    // Swipe support for experiments carousel
    if (carouselTrack) {
        let touchStartX = 0;
        let touchEndX = 0;
        carouselTrack.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
        carouselTrack.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) goToSlide(currentSlide + 1);
                else goToSlide(currentSlide - 1);
            }
        }, { passive: true });
    }

    // First video autoplay (muted) with click to restart
    if (firstVideo) {
        const experimentsSection = document.getElementById('experiments');
        const autoplayObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && currentSlide === 0) {
                    firstVideo.play().catch(() => {});
                } else {
                    firstVideo.pause();
                }
            });
        }, { threshold: 0.3 });

        if (experimentsSection) autoplayObserver.observe(experimentsSection);

        firstVideo.addEventListener('click', () => {
            firstVideo.currentTime = 0;
            firstVideo.muted = false;
            firstVideo.controls = true;
            firstVideo.play();
        });
    }

    // Animated Films Carousel
    const filmsTrack = document.getElementById('films-track');
    const filmsDots = document.querySelectorAll('.films-dots .carousel-dot');
    const filmsPrevBtn = document.querySelector('.films-prev');
    const filmsNextBtn = document.querySelector('.films-next');
    const firstFilmEmbed = document.getElementById('film-embed-1');
    let currentFilmSlide = 0;
    const totalFilmSlides = 3;

    function updateFilmsCarousel() {
        if (!filmsTrack) return;
        filmsTrack.style.transform = `translateX(-${currentFilmSlide * 100}%)`;
        filmsDots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentFilmSlide);
        });
    }

    function goToFilmSlide(index) {
        currentFilmSlide = Math.max(0, Math.min(index, totalFilmSlides - 1));
        updateFilmsCarousel();

        // Update first film embed for autoplay behavior
        if (firstFilmEmbed && currentFilmSlide === 0) {
            const currentSrc = firstFilmEmbed.src;
            if (!currentSrc.includes('autoplay=1')) {
                firstFilmEmbed.src = currentSrc.replace('autoplay=0', 'autoplay=1');
            }
        }
    }

    if (filmsPrevBtn && filmsNextBtn) {
        filmsPrevBtn.addEventListener('click', () => goToFilmSlide(currentFilmSlide - 1));
        filmsNextBtn.addEventListener('click', () => goToFilmSlide(currentFilmSlide + 1));
    }

    filmsDots.forEach(dot => {
        dot.addEventListener('click', () => goToFilmSlide(parseInt(dot.dataset.slide)));
    });

    // Swipe support for films carousel
    if (filmsTrack) {
        let touchStartX = 0;
        filmsTrack.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
        filmsTrack.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) goToFilmSlide(currentFilmSlide + 1);
                else goToFilmSlide(currentFilmSlide - 1);
            }
        }, { passive: true });
    }

    // First film autoplay on scroll
    if (firstFilmEmbed) {
        const filmsSection = document.getElementById('films');
        const filmAutoplayObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && currentFilmSlide === 0) {
                    const currentSrc = firstFilmEmbed.src;
                    if (!currentSrc.includes('autoplay=1')) {
                        firstFilmEmbed.src = currentSrc.replace('autoplay=0', 'autoplay=1');
                    }
                }
            });
        }, { threshold: 0.3 });

        if (filmsSection) filmAutoplayObserver.observe(filmsSection);
    }

    // Reader Modal
    let currentArticleId = null;

    function openReader(articleId) {
        const template = document.getElementById(`article-${articleId}`);
        if (!template) return;
        currentArticleId = articleId;
        readerArticle.innerHTML = template.innerHTML;
        readerModal.classList.add('active');
        readerModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        readerClose.focus();
        history.pushState({ article: articleId }, '', `#${articleId}`);
    }

    function closeReader() {
        readerModal.classList.remove('active');
        readerModal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        currentArticleId = null;
        if (window.location.hash) history.pushState({}, '', window.location.pathname);
    }

    document.querySelectorAll('.writing-card[data-article]').forEach(card => {
        card.addEventListener('click', () => openReader(card.dataset.article));
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openReader(card.dataset.article); }
        });
    });

    readerClose.addEventListener('click', closeReader);
    readerOverlay.addEventListener('click', closeReader);

    readerShare.addEventListener('click', async () => {
        const url = window.location.href;
        const title = readerArticle.querySelector('h1')?.textContent || 'Article';
        if (navigator.share) {
            try { await navigator.share({ title, url }); }
            catch (err) { if (err.name !== 'AbortError') console.error(err); }
        } else {
            await navigator.clipboard.writeText(url);
            const span = readerShare.querySelector('span');
            const original = span.textContent;
            span.textContent = 'Copied!';
            setTimeout(() => { span.textContent = original; }, 2000);
        }
    });

    if (window.location.hash) {
        const articleId = window.location.hash.slice(1);
        if (document.getElementById(`article-${articleId}`)) {
            setTimeout(() => openReader(articleId), 100);
        }
    }

    window.addEventListener('popstate', (e) => {
        if (e.state?.article) openReader(e.state.article);
        else if (readerModal.classList.contains('active')) closeReader();
    });

    // Image error handling with better fallback
    document.querySelectorAll('.video-item img, .podcast-video img, .podcast-video-embed img').forEach(img => {
        img.addEventListener('error', function() {
            if (this.src.includes('maxresdefault')) {
                this.src = this.src.replace('maxresdefault', 'hqdefault');
            } else if (this.src.includes('hqdefault')) {
                this.src = this.src.replace('hqdefault', 'mqdefault');
            } else {
                this.style.display = 'none';
                const placeholder = document.createElement('div');
                placeholder.style.cssText = 'width:100%;height:100%;position:absolute;top:0;left:0;display:flex;align-items:center;justify-content:center;background:var(--color-bg-alt);color:var(--color-text-muted);font-size:0.85rem;';
                placeholder.textContent = 'Video';
                this.parentNode.appendChild(placeholder);
            }
        });
    });

    // Image Lightbox with Gallery Navigation
    const lightbox = document.getElementById('image-lightbox');
    const lightboxOverlay = lightbox?.querySelector('.lightbox-overlay');
    const lightboxClose = lightbox?.querySelector('.lightbox-close');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxPrev = lightbox?.querySelector('.lightbox-prev');
    const lightboxNext = lightbox?.querySelector('.lightbox-next');
    const lightboxCounter = document.getElementById('lightbox-counter');

    let galleryImages = [];
    let currentGalleryIndex = 0;

    const galleryItems = document.querySelectorAll('.gallery-item[data-image]');
    galleryItems.forEach((item, index) => {
        galleryImages.push(item.dataset.image);
        item.addEventListener('click', () => openGalleryLightbox(index));
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGalleryLightbox(index); }
        });
    });

    function openGalleryLightbox(index) {
        if (!lightbox || !lightboxImage || galleryImages.length === 0) return;
        currentGalleryIndex = index;
        updateGalleryLightbox();
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
    }

    function updateGalleryLightbox() {
        lightboxImage.src = galleryImages[currentGalleryIndex];
        if (lightboxCounter) {
            lightboxCounter.textContent = `${currentGalleryIndex + 1} / ${galleryImages.length}`;
        }
        if (lightboxPrev) {
            lightboxPrev.classList.toggle('hidden', galleryImages.length <= 1);
        }
        if (lightboxNext) {
            lightboxNext.classList.toggle('hidden', galleryImages.length <= 1);
        }
    }

    function galleryPrevious() {
        currentGalleryIndex = (currentGalleryIndex - 1 + galleryImages.length) % galleryImages.length;
        updateGalleryLightbox();
    }

    function galleryNext() {
        currentGalleryIndex = (currentGalleryIndex + 1) % galleryImages.length;
        updateGalleryLightbox();
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        setTimeout(() => { if (lightboxImage) lightboxImage.src = ''; }, 300);
    }

    if (lightboxPrev) lightboxPrev.addEventListener('click', galleryPrevious);
    if (lightboxNext) lightboxNext.addEventListener('click', galleryNext);
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxOverlay) lightboxOverlay.addEventListener('click', closeLightbox);

    document.addEventListener('keydown', (e) => {
        if (lightbox?.classList.contains('active')) {
            if (e.key === 'ArrowLeft') galleryPrevious();
            if (e.key === 'ArrowRight') galleryNext();
        }
    });

    if (lightbox) {
        let touchStartX = 0;
        lightbox.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
        lightbox.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) galleryNext();
                else galleryPrevious();
            }
        }, { passive: true });
    }

    // Escape key handler for all modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (modal.classList.contains('active')) closeVideoModal();
            if (readerModal.classList.contains('active')) closeReader();
            if (lightbox?.classList.contains('active')) closeLightbox();
        }
    });
})();

(function loadNeighborhoodExperiments() {
    const script = document.createElement('script');
    script.src = 'js/neighborhood-experiments.js?v=20261009-modern-1';
    script.defer = true;
    document.body.appendChild(script);
})();

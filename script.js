document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.classList.add('js');
    initMobileMenu();
    initBlogControls();
    initGallery();
});

function initMobileMenu() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (!navToggle || !navMenu) return;

    const setMobileMenu = (open) => {
        navMenu.classList.toggle('active', open);
        navToggle.setAttribute('aria-expanded', String(open));
    };

    navToggle.addEventListener('click', () => {
        setMobileMenu(!navMenu.classList.contains('active'));
    });

    navMenu.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => setMobileMenu(false));
    });

    document.addEventListener('click', (event) => {
        if (!navToggle.contains(event.target) && !navMenu.contains(event.target)) {
            setMobileMenu(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && navMenu.classList.contains('active')) {
            setMobileMenu(false);
            navToggle.focus();
        }
    });

    const desktop = window.matchMedia('(min-width: 53.01rem)');
    desktop.addEventListener('change', () => setMobileMenu(false));
}

function initBlogControls() {
    document.querySelectorAll('.filter-btn').forEach(button => {
        button.setAttribute('aria-pressed', String(button.classList.contains('active')));
    });
    document.querySelectorAll('.read-more-btn').forEach(button => {
        button.setAttribute('aria-expanded', 'false');
    });
}

// Blog filtering - global for blog.html
function filterBlog(category, btn) {
    document.querySelectorAll('.filter-btn').forEach(button => {
        const active = button === btn;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    });

    document.querySelectorAll('.blog-card').forEach(card => {
        const show = category === 'all' || card.dataset.category === category;
        card.style.display = show ? '' : 'none';
    });
}

// Blog read more/less toggle - global for blog.html
function toggleBlogPost(btn) {
    const card = btn.closest('.blog-card');
    if (!card) return;
    const expanded = card.classList.toggle('expanded');
    btn.textContent = expanded ? 'Read less' : 'Read more';
    btn.setAttribute('aria-expanded', String(expanded));
}

// Gallery lightbox - global for gallery.html
function initGallery() {
    const tiles = Array.from(document.querySelectorAll('.photo-tile'));
    const lightbox = document.querySelector('.gallery-lightbox');
    if (!tiles.length || !lightbox) return;

    const image = lightbox.querySelector('img');
    const closeButton = lightbox.querySelector('.lightbox-close');
    const previousButton = lightbox.querySelector('.lightbox-prev');
    const nextButton = lightbox.querySelector('.lightbox-next');
    const pageRegions = [
        document.querySelector('.navbar'),
        document.querySelector('.gallery-hero'),
        document.querySelector('main'),
        document.querySelector('.footer')
    ].filter(Boolean);
    let activeIndex = 0;
    let lastFocusedTile = null;

    const visibleTiles = () => tiles.filter(tile => !tile.hidden);

    function showPhoto(index) {
        const availableTiles = visibleTiles();
        activeIndex = (index + availableTiles.length) % availableTiles.length;
        const tile = availableTiles[activeIndex];
        const tileImage = tile.querySelector('img');
        image.src = tile.dataset.full || tileImage.dataset.src || tileImage.currentSrc || tileImage.src;
        image.alt = tileImage.alt;

        [activeIndex - 1, activeIndex + 1].forEach(adjacentIndex => {
            const adjacent = availableTiles[(adjacentIndex + availableTiles.length) % availableTiles.length];
            if (adjacent?.dataset.full) {
                const preload = new Image();
                preload.src = adjacent.dataset.full;
            }
        });
    }

    function openLightbox(tile) {
        const availableTiles = visibleTiles();
        lastFocusedTile = tile;
        showPhoto(availableTiles.indexOf(tile));
        lightbox.hidden = false;
        pageRegions.forEach(region => region.setAttribute('inert', ''));
        document.body.style.overflow = 'hidden';
        closeButton.focus();
    }

    function closeLightbox() {
        lightbox.hidden = true;
        image.removeAttribute('src');
        image.alt = '';
        pageRegions.forEach(region => region.removeAttribute('inert'));
        document.body.style.overflow = '';
        if (lastFocusedTile) lastFocusedTile.focus();
    }

    tiles.forEach(tile => tile.addEventListener('click', () => openLightbox(tile)));
    closeButton.addEventListener('click', closeLightbox);
    previousButton.addEventListener('click', () => showPhoto(activeIndex - 1));
    nextButton.addEventListener('click', () => showPhoto(activeIndex + 1));

    document.querySelectorAll('.gallery-more-btn').forEach(button => {
        const section = document.getElementById(button.dataset.galleryLoad);
        if (!section) return;
        const batchSize = Number(button.dataset.batch) || 6;
        const status = button.closest('.gallery-more-control').querySelector('.gallery-load-status');
        const total = section.querySelectorAll('.photo-tile').length;

        button.addEventListener('click', () => {
            const remaining = Array.from(section.querySelectorAll('.gallery-extra[hidden]'));
            remaining.slice(0, batchSize).forEach(tile => {
                const tileImage = tile.querySelector('img[data-src]');
                if (tileImage && !tileImage.src) tileImage.src = tileImage.dataset.src;
                tile.hidden = false;
            });

            const left = section.querySelectorAll('.gallery-extra[hidden]').length;
            const shown = total - left;
            status.textContent = left
                ? `Showing ${shown} of ${total} photos.`
                : `All ${total} photos are now shown.`;
            if (!left) {
                button.innerHTML = 'All photos shown <span aria-hidden="true">✓</span>';
                button.disabled = true;
                status.tabIndex = -1;
                status.focus();
            } else {
                const nextBatch = Math.min(batchSize, left);
                button.innerHTML = `Show ${nextBatch} more photos <span aria-hidden="true">+</span>`;
            }
        });
    });

    lightbox.addEventListener('click', event => {
        if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', event => {
        if (lightbox.hidden) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            closeLightbox();
        }
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            showPhoto(activeIndex - 1);
        }
        if (event.key === 'ArrowRight') {
            event.preventDefault();
            showPhoto(activeIndex + 1);
        }
        if (event.key === 'Tab') {
            const controls = [closeButton, previousButton, nextButton].filter(button => !button.disabled);
            const firstControl = controls[0];
            const lastControl = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === firstControl) {
                event.preventDefault();
                lastControl.focus();
            } else if (!event.shiftKey && document.activeElement === lastControl) {
                event.preventDefault();
                firstControl.focus();
            }
        }
    });
}

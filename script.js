/**
 * Hycaro Moraes Nutricionista - Script de Animações e Interatividade
 * Arquivo: animed.js
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. INICIALIZAÇÃO DE REVELAÇÃO EM SCROLL (Intersection Observer)
    initScrollReveal();

    // 2. SCROLLSPY E STICKY NAVBAR EFEITO
    initNavbarEffects();

    // 3. CARROSSEL DO CONSULTÓRIO (LOCALIZAÇÃO)
    initLocationSlider();

    // 4. CARROSSEL DE FEEDBACK / DEPOIMENTOS
    initFeedbackSlider();

    // 5. TOQUES ADICIONAIS DE INTERATIVIDADE E EFICIÊNCIA
    initInteractiveEffects();
});

/**
 * 1. Intersection Observer para Animações de Reveal / Fade-In em Scroll
 */
function initScrollReveal() {
    // Adiciona classe .hidden para elementos chave caso não estejam marcados no HTML
    const autoRevealSelectors = [
        '.plan-card',
        '.partner-card',
        '.app-features li',
        '.app-image',
        '.ebook-image',
        '.ebook-content',
        '.about-image',
        '.about-text',
        '.contact-card',
        '.address-card-model',
        '.map-container-model',
        '.section-title'
    ];

    autoRevealSelectors.forEach(selector => {
        document.querySelectorAll(selector).forEach((el, index) => {
            if (!el.classList.contains('hidden')) {
                el.classList.add('hidden');
                // Atraso escalonado para itens em grade
                el.style.transitionDelay = `${(index % 4) * 0.12}s`;
            }
        });
    });

    const observerElements = document.querySelectorAll('.hidden');
    if (observerElements.length === 0) return;

    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.15
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                // Otimização: desobserva o elemento após animado
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    observerElements.forEach(el => revealObserver.observe(el));
}

/**
 * 2. Efeitos da Barra de Navegação: Sombra ao rolar + ScrollSpy (Link Ativo)
 */
function initNavbarEffects() {
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar?.classList.add('navbar-scrolled');
        } else {
            navbar?.classList.remove('navbar-scrolled');
        }

        // Scrollspy
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 120;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });
}

/**
 * 3. Carrossel de Fotos do Consultório (Localização) com Suporte a Swipe e Auto-play
 */
let locationIndex = 0;
let locationAutoplayTimer = null;

function initLocationSlider() {
    const track = document.getElementById('sliderTrack');
    if (!track) return;

    const slides = track.querySelectorAll('.slide');
    const thumbs = document.querySelectorAll('.location-thumbs .thumb');
    const totalSlides = slides.length || 4;

    function updateLocationSlider() {
        track.style.transform = `translateX(-${locationIndex * 100}%)`;

        thumbs.forEach((thumb, idx) => {
            if (idx === locationIndex) {
                thumb.classList.add('active');
            } else {
                thumb.classList.remove('active');
            }
        });
    }

    window.moveSlide = function (direction) {
        locationIndex += direction;
        if (locationIndex < 0) {
            locationIndex = totalSlides - 1;
        } else if (locationIndex >= totalSlides) {
            locationIndex = 0;
        }
        updateLocationSlider();
        resetLocationAutoplay();
    };

    window.currentSlide = function (index) {
        locationIndex = index;
        updateLocationSlider();
        resetLocationAutoplay();
    };

    // Suporte a gestos de swipe para mobile
    let startX = 0;
    let endX = 0;

    const sliderContainer = track.parentElement;
    if (sliderContainer) {
        sliderContainer.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            stopLocationAutoplay();
        }, { passive: true });

        sliderContainer.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            handleLocationSwipe();
            startLocationAutoplay();
        }, { passive: true });
    }

    function handleLocationSwipe() {
        const threshold = 40;
        if (startX - endX > threshold) {
            window.moveSlide(1);
        } else if (endX - startX > threshold) {
            window.moveSlide(-1);
        }
    }

    function startLocationAutoplay() {
        stopLocationAutoplay();
        locationAutoplayTimer = setInterval(() => {
            window.moveSlide(1);
        }, 5000);
    }

    function stopLocationAutoplay() {
        if (locationAutoplayTimer) clearInterval(locationAutoplayTimer);
    }

    function resetLocationAutoplay() {
        stopLocationAutoplay();
        startLocationAutoplay();
    }

    sliderContainer?.addEventListener('mouseenter', stopLocationAutoplay);
    sliderContainer?.addEventListener('mouseleave', startLocationAutoplay);

    updateLocationSlider();
    startLocationAutoplay();
}

/**
 * 4. Carrossel de Feedbacks / Depoimentos Responsivo e Suave
 */
let currentFeedbackIndex = 0;

function initFeedbackSlider() {
    const track = document.getElementById('feedbackTrack');
    if (!track) return;

    const cards = track.querySelectorAll('.feedback-card');
    if (cards.length === 0) return;

    function getCardStep() {
        const firstCard = cards[0];
        const computedStyle = window.getComputedStyle(track);
        const gap = parseInt(computedStyle.gap || computedStyle.gridColumnGap || '30', 10);
        return firstCard.offsetWidth + gap;
    }

    function updateFeedbackSlider() {
        const step = getCardStep();
        const maxIndex = cards.length - 1;

        if (currentFeedbackIndex < 0) {
            currentFeedbackIndex = maxIndex;
        } else if (currentFeedbackIndex > maxIndex) {
            currentFeedbackIndex = 0;
        }

        track.style.transform = `translateX(-${currentFeedbackIndex * step}px)`;
    }

    window.moveFeedback = function (direction) {
        currentFeedbackIndex += direction;
        updateFeedbackSlider();
    };

    window.addEventListener('resize', () => {
        updateFeedbackSlider();
    });

    // Suporte a Swipe no Mobile
    let touchStartX = 0;
    let touchEndX = 0;
    const feedbackContainer = track.parentElement;

    if (feedbackContainer) {
        feedbackContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
        }, { passive: true });

        feedbackContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].clientX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 40) {
                if (diff > 0) {
                    window.moveFeedback(1);
                } else {
                    window.moveFeedback(-1);
                }
            }
        }, { passive: true });
    }

    updateFeedbackSlider();
}

/**
 * 5. Efeitos Interativos Extras
 */
function initInteractiveEffects() {
    // Transições para cards ao passar o mouse
    const hoverCards = document.querySelectorAll('.plan-card, .partner-card, .feedback-card');
    hoverCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1), box-shadow 0.3s ease';
        });
    });

    // Rolagem suave para links do menu
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const headerOffset = 70;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

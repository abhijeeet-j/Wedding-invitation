/* ==============================================
   ROYAL WEDDING — ANIMATION & COUNTDOWN ENGINE
   ============================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ─── 0. ENTRY ANIMATION (TEMPLE DOORS) ───
    setTimeout(() => {
        const doors = document.getElementById('temple-doors');
        if(doors) doors.classList.add('open');
    }, 1000);

    // ─── 0.5. TEXT SPLITTING (Letter Reveal) ───
    const nameHeadings = document.querySelectorAll('.names h1:not(.ampersand)');
    nameHeadings.forEach(h1 => {
        const text = h1.textContent;
        h1.textContent = '';
        [...text].forEach((char, i) => {
            const span = document.createElement('span');
            span.textContent = char === ' ' ? '\u00A0' : char;
            span.className = 'letter';
            // Stagger letter reveals
            span.style.transitionDelay = `${(i * 0.06)}s`;
            h1.appendChild(span);
        });
    });

    // ─── 1. FLOATING PARTICLES (Gold, Shimmers, Petals) ───
    const particlesContainer = document.getElementById('particles');
    const PARTICLE_COUNT = 30;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = document.createElement('div');
        
        // Randomly assign type (50% gold dot, 25% shimmer, 25% petal)
        const rand = Math.random();
        if (rand < 0.25) {
            p.className = 'particle petal';
            p.textContent = ['🌸', '🌺', '🍃'][Math.floor(Math.random() * 3)];
        } else if (rand < 0.5) {
            p.className = 'particle shimmer';
            p.textContent = '✨';
        } else {
            p.className = 'particle gold-dot';
        }

        p.style.left = Math.random() * 100 + '%';
        p.style.animationDuration = (Math.random() * 8 + 7) + 's';
        p.style.animationDelay = (Math.random() * 10) + 's';
        particlesContainer.appendChild(p);
    }

    // ─── 2. SCROLL ANIMATION ENGINE ───
    let hasTriggeredConfetti = false;
    const animatedElements = document.querySelectorAll(
        '.anim-fade-up, .anim-scale-in, .anim-slide-right, .anim-slide-left, .anim-card-rise, .anim-expand, .stagger-list, footer'
    );

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;

                // Footer Confetti trigger
                if (el.tagName.toLowerCase() === 'footer' && !hasTriggeredConfetti) {
                    triggerConfetti();
                    hasTriggeredConfetti = true;
                }

                const delay = parseInt(el.getAttribute('data-delay') || '0', 10);
                setTimeout(() => {
                    el.classList.add('visible');

                    // Stagger all direct children inside stagger-list
                    if (el.classList.contains('stagger-list')) {
                        const children = el.children;
                        Array.from(children).forEach((child, i) => {
                            setTimeout(() => {
                                child.style.transitionDelay = (i * 0.08) + 's';
                                child.style.opacity = '1';
                                child.style.transform = 'translateY(0)';
                            }, 50); // Initial kick-off delay
                        });
                    }
                }, delay);
            } else {
                // Reset on scroll-out (excluding footer)
                if (entry.target.tagName.toLowerCase() !== 'footer') {
                    entry.target.classList.remove('visible');

                    if (entry.target.classList.contains('stagger-list')) {
                        const children = entry.target.children;
                        Array.from(children).forEach(child => {
                            child.style.opacity = '0';
                            child.style.transform = 'translateY(12px)';
                            child.style.transitionDelay = '0s';
                        });
                    }
                }
            }
        });
    }, {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    });

    animatedElements.forEach(el => observer.observe(el));


    // ─── 2.6. CELEBRATION CONFETTI FINALE ───
    function triggerConfetti() {
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            const isFlower = Math.random() > 0.6;
            confetti.className = 'confetti';
            confetti.textContent = isFlower ? ['🌸', '🌼', '✨'][Math.floor(Math.random() * 3)] : '';
            if(!isFlower) {
                confetti.style.width = '8px';
                confetti.style.height = '14px';
                confetti.style.backgroundColor = Math.random() > 0.5 ? 'var(--bright-gold)' : 'var(--deep-gold)';
            }
            confetti.style.left = 50 + (Math.random() * 100 - 50) + 'vw';
            confetti.style.top = '-50px';
            confetti.style.fontSize = isFlower ? '1.5rem' : 'initial';
            
            // Physics
            const duration = Math.random() * 3 + 2;
            confetti.style.transition = `transform ${duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity ${duration}s ease`;
            
            document.body.appendChild(confetti);

            setTimeout(() => {
                const xMove = (Math.random() * 400 - 200) + 'px';
                const yMove = '120vh'; // fall to bottom
                const rotation = Math.random() * 720 + 'deg';
                confetti.style.transform = `translate(${xMove}, ${yMove}) rotate(${rotation})`;
                confetti.style.opacity = '0';
            }, 50);

            // Cleanup
            setTimeout(() => confetti.remove(), duration * 1000);
        }
    }

    // ─── 2.7. SCROLL DOWN INDICATOR LOGIC ───
    const scrollIndicator = document.getElementById('scrollIndicator');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            const nextSection = document.getElementById('countdown-section');
            if (nextSection) {
                nextSection.scrollIntoView({ behavior: 'smooth' });
            }
        });

        // Hide indicator after scrolling 100px
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                scrollIndicator.classList.add('scrolled-past');
            } else {
                scrollIndicator.classList.remove('scrolled-past');
            }
        }, { passive: true });
    }

    // ─── 3. COUNTDOWN TIMER ───
    // Wedding date: Sunday, 12th July 2026, 12:00 PM (noon) IST
    // Using ISO 8601 with IST offset (+05:30)
    const weddingDate = new Date('2026-07-12T12:00:00+05:30').getTime();

    const daysEl   = document.getElementById('cd-days');
    const hoursEl  = document.getElementById('cd-hours');
    const minsEl   = document.getElementById('cd-minutes');
    const secsEl   = document.getElementById('cd-seconds');

    function padZero(n) {
        return n < 10 ? '0' + n : String(n);
    }

    function updateCountdown() {
        const now = Date.now();
        const diff = weddingDate - now;

        if (diff <= 0) {
            daysEl.textContent   = '🎉';
            hoursEl.textContent  = '00';
            minsEl.textContent   = '00';
            secsEl.textContent   = '00';
            return;
        }

        const days    = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours   = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        // Animate number changes
        animateNumber(daysEl, padZero(days));
        animateNumber(hoursEl, padZero(hours));
        animateNumber(minsEl, padZero(minutes));
        animateNumber(secsEl, padZero(seconds));
    }

    function animateNumber(el, newVal) {
        if (el.textContent !== newVal) {
            el.style.transform = 'scale(1.15)';
            el.style.transition = 'transform 0.15s ease';
            el.textContent = newVal;
            setTimeout(() => {
                el.style.transform = 'scale(1)';
            }, 150);
        }
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // ─── 4. BACKGROUND MUSIC PLAYER ───
    const bgMusic = document.getElementById('bgMusic');
    const musicToggle = document.getElementById('musicToggle');
    const musicLabel = document.querySelector('.music-label');
    let isMusicPlaying = false;

    if (bgMusic) bgMusic.volume = 0.5;

    function playMusic() {
        if (!isMusicPlaying && bgMusic) {
            bgMusic.play().then(() => {
                musicToggle.classList.add('playing');
                musicLabel.textContent = 'Playing...';
                isMusicPlaying = true;
            }).catch((err) => {
                console.log("Autoplay blocked by browser policy. Awaiting user interaction.");
            });
        }
    }

    playMusic();

    const interactionEvents = ['click', 'scroll', 'touchstart'];
    const unlockMusic = () => {
        if (!isMusicPlaying) playMusic();
        interactionEvents.forEach(e => document.removeEventListener(e, unlockMusic));
    };
    interactionEvents.forEach(e => document.addEventListener(e, unlockMusic, { once: true }));

    if (musicToggle) {
        musicToggle.addEventListener('click', (e) => {
            e.stopPropagation(); 
            if (isMusicPlaying) {
                bgMusic.pause();
                musicToggle.classList.remove('playing');
                musicLabel.textContent = 'Tap for Music';
                isMusicPlaying = false;
            } else {
                playMusic();
            }
        });
    }

    // ─── 5. SMOOTH CINEMATIC AUTO-SCROLL ENGINE ───
    let isAutoScrolling = false;
    let scrollRequest = null;
    let scrollAccumulator = 0;
    let autoScrollStartTime = 0;
    let inactivityTimer = null;
    const scrollSpeed = 1.25; // Pixels per frame
    const STOP_GRACE_PERIOD = 300; // Faster response
    const RESUME_DELAY = 500; // 0.5 seconds of silence to resume
    
    function startAutoScroll() {
        if (isAutoScrolling) return;
        isAutoScrolling = true;
        autoScrollStartTime = Date.now();
        
        // Ensure scroll behavior is auto for programmatic control
        document.documentElement.style.scrollBehavior = 'auto';
        
        // Reset accumulator to current scroll position
        scrollAccumulator = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
        
        // Cache scroll height for performance
        let scrollHeight = Math.max(
            document.body.scrollHeight, document.documentElement.scrollHeight,
            document.body.offsetHeight, document.documentElement.offsetHeight
        );
        
        function step() {
            if (!isAutoScrolling) return;
            
            scrollAccumulator += scrollSpeed;
            window.scrollTo(0, scrollAccumulator);
            
            const currentScroll = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
            if ((window.innerHeight + currentScroll) >= scrollHeight - 5) {
                stopAutoScroll(true); // Forced stop (no grace period)
                return;
            }
            
            scrollRequest = requestAnimationFrame(step);
        }
        
        scrollRequest = requestAnimationFrame(step);
    }

    function stopAutoScroll(force = false) {
        if (!isAutoScrolling) return;
        
        // Grace period to prevent accidental stops
        if (!force && (Date.now() - autoScrollStartTime < STOP_GRACE_PERIOD)) {
            return;
        }

        isAutoScrolling = false;
        if (scrollRequest) {
            cancelAnimationFrame(scrollRequest);
            scrollRequest = null;
        }
    }

    // ─── 5.5. INACTIVITY TRACKER (AUTO-RESUME) ───
    function handleUserInteraction() {
        stopAutoScroll(); // Stop if scrolling
        
        clearTimeout(inactivityTimer);
        
        // Check if we reached the bottom locally
        const currentScroll = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight;
        
        if ((window.innerHeight + currentScroll) < scrollHeight - 10) {
            inactivityTimer = setTimeout(() => {
                startAutoScroll();
            }, RESUME_DELAY);
        }
    }

    // List of events that signal user activity
    const activityEvents = ['mousedown', 'wheel', 'touchstart', 'scroll', 'keydown'];
    activityEvents.forEach(eventName => {
        window.addEventListener(eventName, handleUserInteraction, { passive: true });
    });

    // Initial start
    inactivityTimer = setTimeout(startAutoScroll, 2000);

});

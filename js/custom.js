/* =====================================================
   More-Ways | אתר דוגמה ללימוד Bootstrap
   © 2019–2026 More-Ways · bootstrap.more-ways.co.il
   JavaScript נקי, בלי jQuery
   ===================================================== */

document.addEventListener('DOMContentLoaded', function () {
    'use strict';

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- תפריט: רקע כהה אחרי גלילה ---------- */
    var navbar = document.getElementById('main-nav');

    function updateNavbar() {
        navbar.classList.toggle('scrolled', window.scrollY > 80);
    }
    updateNavbar();
    window.addEventListener('scroll', updateNavbar, { passive: true });

    /* ---------- סגירת התפריט במובייל אחרי לחיצה על קישור ---------- */
    var navCollapse = document.getElementById('nav-links');
    navCollapse.querySelectorAll('.nav-link').forEach(function (link) {
        link.addEventListener('click', function () {
            if (navCollapse.classList.contains('show')) {
                bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
            }
        });
    });

    /* ---------- אנימציות כניסה בגלילה (במקום WOW.js) ---------- */
    var revealItems = document.querySelectorAll('.reveal');

    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealItems.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
        var revealObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealItems.forEach(function (el) { revealObserver.observe(el); });
    }

    /* ---------- מונים (במקום counterUp + Waypoints) ---------- */
    function runCounter(el) {
        var target = parseInt(el.getAttribute('data-target'), 10) || 0;
        if (reduceMotion || target === 0) {
            el.textContent = target;
            return;
        }
        var duration = 2000;
        var start = null;

        function step(timestamp) {
            if (!start) { start = timestamp; }
            var progress = Math.min((timestamp - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);   // easeOutCubic
            el.textContent = Math.round(target * eased);
            if (progress < 1) { requestAnimationFrame(step); }
        }
        requestAnimationFrame(step);
    }

    var counters = document.querySelectorAll('.counter-num');
    if ('IntersectionObserver' in window) {
        var counterObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    runCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.6 });
        counters.forEach(function (el) { counterObserver.observe(el); });
    } else {
        counters.forEach(runCounter);
    }

    /* ---------- סליידר מסכים (במקום bxSlider) ---------- */
    var track = document.querySelector('.screens-track');
    var prevBtn = document.querySelector('.slider-prev');
    var nextBtn = document.querySelector('.slider-next');

    function slideStep() {
        var item = track.querySelector('.screens-item');
        var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        return item.offsetWidth + gap;
    }

    // באתר RTL: "הבא" זז שמאלה (scrollLeft שלילי)
    function slide(direction) {
        track.scrollBy({ left: -direction * slideStep(), behavior: 'smooth' });
    }

    function atEnd() {
        return Math.abs(track.scrollLeft) + track.clientWidth >= track.scrollWidth - 5;
    }

    prevBtn.addEventListener('click', function () { slide(-1); });
    nextBtn.addEventListener('click', function () { slide(1); });

    // הפעלה אוטומטית, עוצרת כשהעכבר מעל הסליידר
    var autoTimer = null;
    function startAuto() {
        if (reduceMotion) { return; }
        stopAuto();
        autoTimer = setInterval(function () {
            if (atEnd()) {
                track.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
                slide(1);
            }
        }, 4000);
    }
    function stopAuto() {
        clearInterval(autoTimer);
    }

    var slider = document.querySelector('.screens-slider');
    slider.addEventListener('mouseenter', stopAuto);
    slider.addEventListener('mouseleave', startAuto);
    slider.addEventListener('focusin', stopAuto);
    slider.addEventListener('focusout', startAuto);
    track.addEventListener('touchstart', stopAuto, { passive: true });
    startAuto();

    /* ---------- טופס צור קשר: פתיחת הודעה בוואטסאפ ---------- */
    var form = document.getElementById('contact-form');
    var WHATSAPP_NUMBER = '972586659111';

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        var name = document.getElementById('name');
        var message = document.getElementById('message');
        var valid = true;

        [name, message].forEach(function (field) {
            var empty = field.value.trim() === '';
            field.classList.toggle('is-invalid', empty);
            if (empty) { valid = false; }
        });
        if (!valid) { return; }

        var phone = document.getElementById('phone').value.trim();
        var subject = document.getElementById('subject').value.trim();

        var text = 'שלום, שמי ' + name.value.trim();
        if (phone)   { text += '\nטלפון: ' + phone; }
        if (subject) { text += '\nנושא: ' + subject; }
        text += '\n\n' + message.value.trim();

        window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });

    form.querySelectorAll('.form-control').forEach(function (field) {
        field.addEventListener('input', function () { field.classList.remove('is-invalid'); });
    });

    /* ---------- שנה נוכחית בזכויות היוצרים ---------- */
    document.getElementById('year').textContent = new Date().getFullYear();
});

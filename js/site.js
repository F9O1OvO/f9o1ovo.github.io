(function () {
    'use strict';

    var themeKey = 'site-theme';
    var themeToggle = document.getElementById('theme-toggle');

    function setTheme(theme) {
        var isDark = theme === 'dark';
        document.body.classList.toggle('dark-mode', isDark);
        document.documentElement.classList.toggle('dark-mode-pending', isDark);
        if (themeToggle) {
            themeToggle.innerHTML = '<i class="fa fa-' + (isDark ? 'sun-o' : 'moon-o') + '"></i>';
            themeToggle.title = isDark ? '切换浅色模式' : '切换深色模式';
            themeToggle.setAttribute('aria-label', themeToggle.title);
        }
    }

    setTheme(localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light');
    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            var next = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
            localStorage.setItem(themeKey, next);
            setTheme(next);
        });
    }

    var topButton = document.getElementById('site-scroll-top');
    var progress = document.getElementById('reading-progress');

    function onScroll() {
        var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        if (topButton) topButton.classList.toggle('is-visible', scrollTop > 420);
        if (progress) {
            var pageHeight = document.documentElement.scrollHeight - window.innerHeight;
            progress.style.width = (pageHeight > 0 ? Math.min(scrollTop / pageHeight * 100, 100) : 0) + '%';
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (topButton) {
        topButton.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    var lightbox;
    function closeLightbox() {
        if (!lightbox) return;
        lightbox.parentNode.removeChild(lightbox);
        lightbox = null;
        document.body.classList.remove('lightbox-open');
    }

    document.addEventListener('click', function (event) {
        var image = event.target;
        if (!image.matches || !image.matches('article .post-body img')) return;
        if (lightbox) return;
        event.preventDefault();
        lightbox = document.createElement('div');
        lightbox.className = 'image-lightbox';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.setAttribute('aria-label', '查看大图，点击任意位置关闭');
        var largeImage = document.createElement('img');
        largeImage.src = image.currentSrc || image.src;
        largeImage.alt = image.alt || '';
        lightbox.appendChild(largeImage);
        lightbox.addEventListener('click', closeLightbox);
        document.body.classList.add('lightbox-open');
        document.body.appendChild(lightbox);
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeLightbox();
    });

    var copyButton = document.querySelector('.post-copy-link');
    if (copyButton) {
        var copyLabel = copyButton.innerHTML;
        var copyTimer = 0;
        var copySeq = 0;
        copyButton.addEventListener('click', function () {
            var link = copyButton.getAttribute('data-link') || window.location.href;
            var seq = ++copySeq;
            clearTimeout(copyTimer);
            var done = function () {
                if (seq !== copySeq) return;
                copyButton.innerHTML = '<i class="fa fa-check"></i> 已复制';
                clearTimeout(copyTimer);
                copyTimer = setTimeout(function () {
                    if (seq !== copySeq) return;
                    copyButton.innerHTML = copyLabel;
                }, 1800);
            };
            var fallback = function () {
                var helper = document.createElement('textarea');
                helper.value = link;
                helper.setAttribute('readonly', '');
                helper.style.position = 'fixed';
                helper.style.opacity = '0';
                document.body.appendChild(helper);
                helper.select();
                var copied = false;
                try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
                document.body.removeChild(helper);
                if (copied) done();
            };
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(link).then(done, fallback);
                return;
            }
            fallback();
        });
    }
})();

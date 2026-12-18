// assets/js/about.js —— 关于我页面：记录导航栏高度、滚动到卡片区域时显现两张卡片 #aboutCards
(() => {
    const nav = document.querySelector('site-nav');
    const root = document.documentElement;
    const aboutCards = document.getElementById('aboutCards');

    // 把导航栏实际高度写进 --nav-h，保证首屏与卡片屏高度精确衔接（滚动到底时卡片正好占满第二屏）
    function updateNavHeight() {
        if (!nav) return;
        const height = Math.round(nav.getBoundingClientRect().height);
        if (height > 0) root.style.setProperty('--nav-h', height + 'px');
    }

    function updateReveal() {
        if (!aboutCards) return;
        const rect = aboutCards.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.85) {
            aboutCards.classList.add('visible');
        }
    }

    function refresh() {
        updateNavHeight();
        updateReveal();
    }

    window.addEventListener('scroll', updateReveal, { passive: true });
    window.addEventListener('load', refresh);
    window.addEventListener('resize', refresh);
    if (nav && 'ResizeObserver' in window) {
        new ResizeObserver(updateNavHeight).observe(nav);
    }
    refresh();
})();

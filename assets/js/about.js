// assets/js/about.js —— 关于我页面：技能卡片 #techCard 滚动显现
(() => {
    const techCard = document.getElementById('techCard');
    if (!techCard) return;

    function updateReveal() {
        const rect = techCard.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.7) {
            techCard.classList.add('visible');
        }
    }

    window.addEventListener('scroll', updateReveal, { passive: true });
    window.addEventListener('load', updateReveal);
    window.addEventListener('resize', updateReveal);
})();

// assets/js/milestone.js —— 个人里程碑页面：施工提示弹窗
(() => {
    // 页面加载完成后显示通知
    document.addEventListener('DOMContentLoaded', () => {
        const modal = document.getElementById('notificationModal');
        if (!modal) return;
        setTimeout(() => {
            modal.classList.add('show');
        }, 300);
    });

    // 点击关闭按钮或弹窗背景都可以关闭通知
    document.addEventListener('click', (event) => {
        const modal = document.getElementById('notificationModal');
        if (!modal) return;
        if (event.target === modal || event.target.closest('.notification-close')) {
            modal.classList.remove('show');
        }
    });
})();

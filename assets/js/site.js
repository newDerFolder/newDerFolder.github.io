// assets/js/site.js —— 全站共享导航组件 <site-nav>
// 用法：各页面在 <head> 中以 defer 引入本文件，在 <body> 头部写 <site-nav></site-nav>，
//      并在 <body data-page="页面名"> 标注当前页面（用于高亮导航项）。
// 导航项只在这里维护一份，href 为相对 pages/ 目录的文件名。

const NAV_ITEMS = [
    { page: 'home',      href: 'home.html',      label: '🏠 首页' },
    { page: 'game',      href: 'game.html',      label: '🎮 游戏下载' },
    { page: 'software',  href: 'software.html',  label: '📦 软件下载' },
    { page: 'tools',     href: 'tools.html',     label: '🛠️ 开发工具下载' },
    { page: 'community', href: 'community.html', label: '💬 加入交流群或社区' },
    { page: 'milestone', href: 'milestone.html', label: '🏆 里程碑' },
    { page: 'about',     href: 'about.html',     label: '👤 关于我' },
    { page: 'links',     href: 'links.html',     label: '🔗 链接友站' },
];

class SiteNav extends HTMLElement {
    connectedCallback() {
        // 优先读取 <body data-page>，否则按当前文件名推断
        const currentPage = (
            document.body.dataset.page ||
            window.location.pathname.split('/').pop().replace(/\.html$/i, '') ||
            'home'
        ).toLowerCase();

        const itemsHTML = NAV_ITEMS.map((item) => {
            const currentAttr = item.page === currentPage ? ' aria-current="page"' : '';
            return `<li><a href="${item.href}" role="button" class="outline"${currentAttr}>${item.label}</a></li>`;
        }).join('');

        this.innerHTML = `<nav aria-label="站点导航"><ul>${itemsHTML}</ul></nav>`;
    }
}

customElements.define('site-nav', SiteNav);

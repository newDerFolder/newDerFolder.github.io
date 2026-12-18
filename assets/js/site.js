// assets/js/site.js —— 全站共享导航组件 <site-nav>
// 用法：各页面在 <head> 中以 defer 引入本文件，在 <body> 头部写 <site-nav></site-nav>，
//      并在 <body data-page="页面名"> 标注当前页面（用于高亮导航项）。
// 导航项只在这里维护一份：首页在站点根目录 index.html，其余页面在 pages/ 目录下。

const NAV_ITEMS = [
    { page: 'home',      href: 'index.html',     label: '🏠 首页' },
    { page: 'game',      href: 'game.html',      label: '🎮 游戏下载' },
    { page: 'software',  href: 'software.html',  label: '📦 软件下载' },
    { page: 'tools',     href: 'tools.html',     label: '🛠️ 开发工具下载' },
    { page: 'community', href: 'community.html', label: '💬 交流群与友站' },
    { page: 'milestone', href: 'milestone.html', label: '🏆 里程碑' },
    { page: 'about',     href: 'about.html',     label: '👤 关于我' },
];

class SiteNav extends HTMLElement {
    connectedCallback() {
        // 当前页面位于 pages/ 目录还是站点根目录（首页）
        const inPagesDir = window.location.pathname.indexOf('/pages/') !== -1;

        // 优先读取 <body data-page>，否则按当前文件名推断
        let currentPage = (
            document.body.dataset.page ||
            window.location.pathname.split('/').pop().replace(/\.html$/i, '') ||
            'home'
        ).toLowerCase();
        if (currentPage === 'index') currentPage = 'home';

        const itemsHTML = NAV_ITEMS.map((item) => {
            let href;
            if (inPagesDir) {
                href = item.page === 'home' ? '../' + item.href : item.href;
            } else {
                href = item.page === 'home' ? item.href : 'pages/' + item.href;
            }
            const currentAttr = item.page === currentPage ? ' aria-current="page"' : '';
            return `<li><a href="${href}" role="button" class="outline"${currentAttr}>${item.label}</a></li>`;
        }).join('');

        this.innerHTML = `<nav aria-label="站点导航"><ul>${itemsHTML}</ul></nav>`;
    }
}

customElements.define('site-nav', SiteNav);

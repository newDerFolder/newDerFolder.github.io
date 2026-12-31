// assets/js/site.js —— 全站共享组件：导航 <site-nav>、左侧 About Me 小部件 <about-widget>、设置弹窗
// 用法：各页面在 <head> 中以 defer 引入本文件，在 <body> 头部依次写 <site-nav></site-nav> 和
//      <about-widget></about-widget>，并在 <body data-page="页面名"> 标注当前页面（用于高亮导航项）。
// 导航项只在这里维护一份：首页在站点根目录 index.html，其余页面在 pages/ 目录下。
// 设置弹窗由 <site-nav> 里的齿轮按钮打开（“显示/隐藏左侧 About Me 小部件”，保存在 localStorage）。

// 站点名称（显示在顶部栏左侧）
const SITE_NAME = '文件夹小站';

const NAV_ITEMS = [
    { page: 'home',      href: 'index.html',     label: '🏠 首页' },
    { page: 'articles',  href: 'articles.html',  label: '📝 文章' },
    { page: 'game',      href: 'game.html',      label: '🎮 作品集' },
    { page: 'tools',     href: 'tools.html',     label: '🛠️ 技术栈' },
    { page: 'community', href: 'community.html', label: '💬 友链' },
    { page: 'milestone', href: 'milestone.html', label: '🏆 里程碑' },
    { page: 'about',     href: 'about.html',     label: '👤 关于我' },
];

// 左侧小部件的开关，保存用户选择（默认开启）
const ABOUT_WIDGET_STORAGE_KEY = 'ndf:about-widget';

// 站点路径：首页位于根目录 index.html，其余页面位于 pages/ 目录
function getSitePaths() {
    const inPagesDir = window.location.pathname.indexOf('/pages/') !== -1;
    return {
        inPagesDir,
        home: inPagesDir ? '../index.html' : 'index.html',
        page: (file) => (inPagesDir ? file : 'pages/' + file),
        asset: (path) => (inPagesDir ? '../assets/' + path : 'assets/' + path),
    };
}

function isAboutWidgetEnabled() {
    try {
        return window.localStorage.getItem(ABOUT_WIDGET_STORAGE_KEY) !== 'off';
    } catch (e) {
        return true;
    }
}

function applyAboutWidgetState(enabled) {
    document.body.classList.toggle('aw-on', enabled);
}

/* ===== 左侧 About Me 小部件 ===== */
class AboutWidget extends HTMLElement {
    connectedCallback() {
        const paths = getSitePaths();
        this.innerHTML = `
            <div class="about-widget-card">
                <div class="about-widget-avatar">
                    <img src="${paths.asset('images/avatars/ts-avatar.jpg')}" alt="新建der文件夹的头像">
                </div>
                <p class="about-widget-eyebrow">✨ About Me</p>
                <h2 class="about-widget-name">新建der文件夹</h2>
                <p class="about-widget-bio">每一个文件夹里都藏着一个世界</p>
                <div class="about-widget-tags">
                    <span>游戏开发</span>
                    <span>软件工程</span>
                </div>
                <a class="about-widget-link" href="${paths.page('about.html')}">关于我 →</a>
            </div>`;
        applyAboutWidgetState(isAboutWidgetEnabled());
    }
}

/* ===== 设置弹窗（由导航里的齿轮按钮打开） ===== */
function ensureSettingsDialog() {
    let modal = document.getElementById('siteSettingsModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.className = 'site-settings-modal';
    modal.id = 'siteSettingsModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'siteSettingsTitle');
    modal.innerHTML = `
        <div class="site-settings-card">
            <div class="site-settings-icon">⚙️</div>
            <h2 id="siteSettingsTitle">网站设置</h2>
            <label class="site-settings-row" for="aboutWidgetToggle">
                <span class="site-settings-text">
                    <strong>左侧 About Me 小部件</strong>
                    <small>在较宽的屏幕上显示页面左侧的个人小卡片</small>
                </span>
                <span class="site-switch">
                    <input type="checkbox" id="aboutWidgetToggle">
                    <span class="site-switch-slider" aria-hidden="true"></span>
                </span>
            </label>
            <button type="button" class="site-settings-close">完成</button>
        </div>`;
    document.body.appendChild(modal);
    return modal;
}

let settingsReady = false;

function setupSettings() {
    if (settingsReady) return;
    const gearBtn = document.getElementById('siteSettingsBtn');
    if (!gearBtn) return;
    settingsReady = true;

    const modal = ensureSettingsDialog();
    const toggle = modal.querySelector('#aboutWidgetToggle');
    const closeBtn = modal.querySelector('.site-settings-close');

    toggle.checked = isAboutWidgetEnabled();

    function openSettings() {
        toggle.checked = isAboutWidgetEnabled();
        modal.classList.add('show');
        gearBtn.setAttribute('aria-expanded', 'true');
        closeBtn.focus();
    }

    function closeSettings() {
        modal.classList.remove('show');
        gearBtn.setAttribute('aria-expanded', 'false');
        gearBtn.focus();
    }

    gearBtn.addEventListener('click', openSettings);
    closeBtn.addEventListener('click', closeSettings);
    modal.addEventListener('click', (event) => {
        if (event.target === modal) closeSettings();
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal.classList.contains('show')) closeSettings();
    });
    toggle.addEventListener('change', () => {
        const enabled = toggle.checked;
        try {
            window.localStorage.setItem(ABOUT_WIDGET_STORAGE_KEY, enabled ? 'on' : 'off');
        } catch (e) {}
        applyAboutWidgetState(enabled);
    });
}

/* ===== 顶部导航 ===== */
class SiteNav extends HTMLElement {
    connectedCallback() {
        const paths = getSitePaths();

        // 优先读取 <body data-page>，否则按当前文件名推断
        let currentPage = (
            document.body.dataset.page ||
            window.location.pathname.split('/').pop().replace(/\.html$/i, '') ||
            'home'
        ).toLowerCase();
        if (currentPage === 'index') currentPage = 'home';

        const itemsHTML = NAV_ITEMS.map((item) => {
            const href = item.page === 'home' ? paths.home : paths.page(item.href);
            const currentAttr = item.page === currentPage ? ' aria-current="page"' : '';
            return `<li><a href="${href}" role="button" class="outline"${currentAttr}>${item.label}</a></li>`;
        }).join('');

        this.innerHTML = `
            <nav aria-label="站点导航">
                <a class="nav-brand" href="${paths.home}">
                    <img class="nav-brand-icon" src="${paths.asset('images/favicon.svg')}" alt="">
                    <span class="nav-brand-name">${SITE_NAME}</span>
                </a>
                <ul>
                    ${itemsHTML}
                </ul>
                <button type="button" class="nav-gear" id="siteSettingsBtn" aria-label="打开设置" title="设置" aria-haspopup="dialog" aria-expanded="false" aria-controls="siteSettingsModal">⚙️</button>
            </nav>`;

        setupSettings();
    }
}

customElements.define('about-widget', AboutWidget);
customElements.define('site-nav', SiteNav);

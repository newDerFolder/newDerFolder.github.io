// assets/js/articles.js —— 文章页：渲染文章列表 / 阅读页
// 数据读取在 assets/js/articles-data.js（ArticlesData.loadArticles），正文渲染在 assets/js/markdown.js。
// 路由：列表页为 articles.html，阅读页为 articles.html#<文件名去掉 .md>（也支持 ?post=<slug>）。

(() => {
    const ARTICLES_DIR = '../articles/';
    const SITE_TITLE = '文件夹小站';

    const listView = document.getElementById('articleListView');
    const detailView = document.getElementById('articleDetailView');
    const listEl = document.getElementById('articleList');
    const filterEl = document.getElementById('articleYearFilter');
    const detailBody = document.getElementById('articleDetailBody');
    if (!listView || !detailView || !listEl || !detailBody) return;

    let articles = [];
    let activeYear = 'all';

    // 文章的年份：优先取 front matter 的 date，其次取文件所在年份文件夹
    function articleYear(article) {
        const fromDate = String(article.date || '').match(/^(\d{4})/);
        if (fromDate) return fromDate[1];
        const fromFile = String(article.file || '').match(/^(\d{4})\//);
        return fromFile ? fromFile[1] : '';
    }

    function isMemoir(article) {
        return article.type === 'memoir';
    }

    function filteredArticles() {
        if (activeYear === 'all') return articles;
        return articles.filter((article) => articleYear(article) === activeYear);
    }

    function renderFilter() {
        if (!filterEl) return;
        const years = Array.from(new Set(articles.map(articleYear).filter(Boolean)))
            .sort((a, b) => b.localeCompare(a));
        if (!years.length) {
            filterEl.innerHTML = '';
            filterEl.hidden = true;
            return;
        }
        if (activeYear !== 'all' && years.indexOf(activeYear) === -1) {
            activeYear = 'all';
        }
        const options = ['all'].concat(years);
        filterEl.hidden = false;
        filterEl.innerHTML = options.map((year) => {
            const isAll = year === 'all';
            const yearArticles = isAll ? articles : articles.filter((article) => articleYear(article) === year);
            const memoirYear = !isAll && yearArticles.some(isMemoir);
            const active = year === activeYear;
            const classes = 'article-year-btn' +
                (memoirYear ? ' article-year-btn--memoir' : '') +
                (active ? ' active' : '');
            return (
                '<button type="button" class="' + classes + '" data-year="' + year +
                '" aria-pressed="' + (active ? 'true' : 'false') + '"' +
                (memoirYear ? ' title="回忆录年份"' : '') + '>' +
                (isAll ? '全部' : (memoirYear ? '<span class="article-year-icon" aria-hidden="true">📖</span>' : '') + esc(year)) +
                '<span class="article-year-count">' + yearArticles.length + '</span>' +
                '</button>'
            );
        }).join('');
    }

    function esc(text) {
        return String(text == null ? '' : text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function renderMeta(article) {
        const parts = [];
        if (isMemoir(article)) {
            parts.push('<span class="article-badge article-badge--memoir">📖 回忆录</span>');
        }
        if (article.date) {
            parts.push('<span class="article-date">📅 ' + esc(article.date) + '</span>');
        }
        article.tags.forEach((tag) => {
            parts.push('<span class="article-tag"># ' + esc(tag) + '</span>');
        });
        return parts.join('');
    }

    function renderList() {
        if (!articles.length) {
            listEl.innerHTML =
                '<div class="article-status">📭 还没有文章，去 <code>articles/</code> 文件夹里写第一篇吧～</div>';
            return;
        }
        const items = filteredArticles();
        if (!items.length) {
            listEl.innerHTML =
                '<div class="article-status">📭 ' + esc(activeYear) + ' 年暂时还没有文章～</div>';
            return;
        }
        listEl.innerHTML = items.map((article) => {
            const memoir = isMemoir(article);
            const tags = article.tags
                .map((tag) => '<span class="article-tag"># ' + esc(tag) + '</span>')
                .join('');
            const summary = article.summary
                ? '<p class="article-card-summary">' + esc(article.summary) + '</p>'
                : '';
            const badge = memoir
                ? '<span class="article-badge article-badge--memoir">📖 回忆录</span>'
                : '';
            return (
                '<a class="article-card' + (memoir ? ' article-card--memoir' : '') +
                '" href="#' + encodeURIComponent(article.slug) + '">' +
                '<div class="article-card-head">' +
                badge +
                '<h2 class="article-card-title">' + esc(article.title) + '</h2>' +
                (article.date ? '<span class="article-date">📅 ' + esc(article.date) + '</span>' : '') +
                '</div>' +
                (tags ? '<div class="article-card-tags">' + tags + '</div>' : '') +
                summary +
                '</a>'
            );
        }).join('');
    }

    function showList() {
        detailView.hidden = true;
        listView.hidden = false;
        document.title = '文章 - ' + SITE_TITLE;
    }

    function renderDetail(slug) {
        const article = articles.find((item) => item.slug === slug);
        if (!article) {
            showList();
            return;
        }
        listView.hidden = true;
        detailView.hidden = false;
        detailBody.innerHTML =
            '<div class="article-paper' + (isMemoir(article) ? ' article-paper--memoir' : '') + '">' +
            '<h1 class="article-detail-title">' + esc(article.title) + '</h1>' +
            '<div class="article-detail-meta">' + renderMeta(article) + '</div>' +
            '<div class="article-content">' + article.html + '</div>' +
            '</div>';
        document.title = article.title + ' - 文章 - ' + SITE_TITLE;
        window.scrollTo(0, 0);
    }

    function currentSlug() {
        const hash = window.location.hash.replace(/^#/, '');
        if (hash) {
            try {
                return decodeURIComponent(hash);
            } catch (e) {
                return hash;
            }
        }
        return new URLSearchParams(window.location.search).get('post') || '';
    }

    function route() {
        const slug = currentSlug();
        if (slug) renderDetail(slug);
        else showList();
    }

    async function init() {
        try {
            articles = await window.ArticlesData.loadArticles({
                dir: ARTICLES_DIR,
                useMarkdown: true,
            });
        } catch (err) {
            listEl.innerHTML =
                '<div class="article-status">😢 文章加载失败了：' + esc(err.message) +
                '<br><small>请通过本地服务器或线上地址（http / https）访问；直接双击打开 html 文件时浏览器不允许读取本地文件。</small></div>';
            return;
        }
        renderFilter();
        renderList();
        route();
        window.addEventListener('hashchange', route);

        if (filterEl) {
            filterEl.addEventListener('click', (event) => {
                const btn = event.target.closest('button[data-year]');
                if (!btn) return;
                const year = btn.dataset.year;
                if (!year || year === activeYear) return;
                activeYear = year;
                renderFilter();
                renderList();
            });
        }
    }

    init();
})();

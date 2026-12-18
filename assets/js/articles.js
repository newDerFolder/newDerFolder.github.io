// assets/js/articles.js —— 文章页：渲染文章列表 / 阅读页
// 数据读取在 assets/js/articles-data.js（ArticlesData.loadArticles），正文渲染在 assets/js/markdown.js。
// 路由：列表页为 articles.html，阅读页为 articles.html#<文件名去掉 .md>（也支持 ?post=<slug>）。

(() => {
    const ARTICLES_DIR = '../articles/';
    const SITE_TITLE = '我的作品集';

    const listView = document.getElementById('articleListView');
    const detailView = document.getElementById('articleDetailView');
    const listEl = document.getElementById('articleList');
    const detailBody = document.getElementById('articleDetailBody');
    if (!listView || !detailView || !listEl || !detailBody) return;

    let articles = [];

    function esc(text) {
        return String(text == null ? '' : text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function renderMeta(article) {
        const parts = [];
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
        listEl.innerHTML = articles.map((article) => {
            const tags = article.tags
                .map((tag) => '<span class="article-tag"># ' + esc(tag) + '</span>')
                .join('');
            const summary = article.summary
                ? '<p class="article-card-summary">' + esc(article.summary) + '</p>'
                : '';
            return (
                '<a class="article-card" href="#' + encodeURIComponent(article.slug) + '">' +
                '<div class="article-card-head">' +
                '<h2 class="article-card-title">' + esc(article.title) + '</h2>' +
                (article.date ? '<span class="article-date">📅 ' + esc(article.date) + '</span>' : '') +
                '</div>' +
                (tags ? '<div class="article-card-tags">' + tags + '</div>' : '') +
                summary +
                '<span class="article-card-more">阅读全文 →</span>' +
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
            '<div class="article-paper">' +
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
        renderList();
        route();
        window.addEventListener('hashchange', route);
    }

    init();
})();

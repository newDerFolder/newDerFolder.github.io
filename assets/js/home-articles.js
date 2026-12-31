// assets/js/home-articles.js —— 首页「最近文章」：读取 articles/，展示最新的三篇文章
// 数据读取复用 assets/js/articles-data.js（ArticlesData.loadArticles），卡片链接到 pages/articles.html#<slug>。

(() => {
    const ARTICLES_DIR = 'articles/';
    const ARTICLES_PAGE = 'pages/articles.html';
    const MAX_ARTICLES = 3;

    const listEl = document.getElementById('recentArticleList');
    if (!listEl) return;

    function esc(text) {
        return String(text == null ? '' : text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function renderCards(items) {
        if (!items.length) {
            listEl.innerHTML =
                '<div class="recent-empty">📭 还没有文章，' +
                '<a href="' + ARTICLES_PAGE + '">去文章页看看 →</a></div>';
            return;
        }
        listEl.innerHTML = items.map((article) => {
            const memoir = article.type === 'memoir';
            const tags = article.tags
                .map((tag) => '<span class="recent-tag"># ' + esc(tag) + '</span>')
                .join('');
            const summary = article.summary
                ? '<p class="recent-card-summary">' + esc(article.summary) + '</p>'
                : '';
            const badge = memoir
                ? '<span class="recent-badge recent-badge--memoir">📖 回忆录</span>'
                : '';
            return (
                '<a class="recent-card' + (memoir ? ' recent-card--memoir' : '') +
                '" href="' + ARTICLES_PAGE + '#' + encodeURIComponent(article.slug) + '">' +
                '<div class="recent-card-head">' +
                badge +
                '<h3 class="recent-card-title">' + esc(article.title) + '</h3>' +
                (article.date ? '<span class="recent-date">📅 ' + esc(article.date) + '</span>' : '') +
                '</div>' +
                (tags ? '<div class="recent-card-tags">' + tags + '</div>' : '') +
                summary +
                '</a>'
            );
        }).join('');
    }

    async function init() {
        try {
            const articles = await window.ArticlesData.loadArticles({ dir: ARTICLES_DIR });
            renderCards(articles.slice(0, MAX_ARTICLES));
        } catch (err) {
            listEl.innerHTML =
                '<div class="recent-empty">😢 最近文章加载失败了，' +
                '<a href="' + ARTICLES_PAGE + '">直接去文章页看看 →</a></div>';
        }
    }

    init();
})();

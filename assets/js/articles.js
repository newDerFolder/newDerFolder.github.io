// assets/js/articles.js —— 文章页：读取 articles/ 目录下的 Markdown 文章并渲染
// 约定：articles/index.json 里列出文章文件名（数组，或 { "articles": [...] }）；
//      每个 .md 文件开头可以写 front matter（title / date / tags / summary），
//      正文由 window.renderMarkdown（assets/js/markdown.js）渲染。
// 路由：列表页为 articles.html，阅读页为 articles.html#<文件名去掉 .md>（也支持 ?post=<slug>）。

(() => {
    const ARTICLES_DIR = '../articles/';
    const INDEX_URL = ARTICLES_DIR + 'index.json';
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

    function normalizeIndex(data) {
        if (Array.isArray(data)) return data;
        if (data && Array.isArray(data.articles)) return data.articles;
        return [];
    }

    function slugFromFile(file) {
        return String(file).replace(/^.*\//, '').replace(/\.md$/i, '');
    }

    function splitTags(value) {
        return String(value || '')
            .split(/[,，]/)
            .map((tag) => tag.trim())
            .filter(Boolean);
    }

    // 解析开头的 front matter（--- ... ---），没有则整篇当正文
    function parseFrontMatter(text) {
        const match = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
        if (!match) return { meta: {}, body: text };
        const meta = {};
        match[1].split(/\r?\n/).forEach((line) => {
            const idx = line.indexOf(':');
            if (idx === -1) return;
            const key = line.slice(0, idx).trim().toLowerCase();
            const value = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
            if (key) meta[key] = value;
        });
        return { meta, body: text.replace(/^\uFEFF/, '').slice(match[0].length) };
    }

    async function loadArticles() {
        const indexRes = await fetch(INDEX_URL, { cache: 'no-store' });
        if (!indexRes.ok) {
            throw new Error('无法读取文章列表 index.json（HTTP ' + indexRes.status + '）');
        }
        const entries = normalizeIndex(await indexRes.json());

        const loaded = await Promise.all(entries.map(async (entry) => {
            const file = typeof entry === 'string' ? entry : (entry && entry.file);
            if (!file) return null;
            const slug = (entry && entry.slug) || slugFromFile(file);
            try {
                const res = await fetch(ARTICLES_DIR + file, { cache: 'no-store' });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const parsed = parseFrontMatter(await res.text());
                const meta = parsed.meta;
                return {
                    slug,
                    file,
                    title: meta.title || slug,
                    date: meta.date || '',
                    tags: splitTags(meta.tags),
                    summary: meta.summary || '',
                    html: window.renderMarkdown(parsed.body),
                };
            } catch (err) {
                console.warn('文章加载失败：' + file, err);
                return null;
            }
        }));

        return loaded
            .filter(Boolean)
            .sort((a, b) => String(b.date).localeCompare(String(a.date)));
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
            articles = await loadArticles();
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

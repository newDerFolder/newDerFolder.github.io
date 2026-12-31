// assets/js/articles-data.js —— 读取文章数据的共享模块（文章页与首页「最近文章」共用）
// 用法：引入后调用 ArticlesData.loadArticles({ dir, useMarkdown }) 得到按日期倒序的文章数组。
// 约定：dir 下有一个 index.json 列出文章文件名（数组，或 { "articles": [...] }）；
//      每个 .md 文件开头可以写 front matter（title / date / tags / summary）。
//      useMarkdown 为 true 且已引入 assets/js/markdown.js 时，会额外渲染正文 html 字段。

(function (global) {
    'use strict';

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

    // 文章类型：front matter 的 type 写「回忆录」或 memoir 即为回忆录，其余（含省略）为普通文章
    function normalizeType(value) {
        const text = String(value || '').trim();
        if (/回忆|memoir/i.test(text)) return 'memoir';
        return 'article';
    }

    // 解析开头的 front matter（--- ... ---），没有则整篇当正文
    function parseFrontMatter(text) {
        const clean = String(text || '').replace(/^\uFEFF/, '');
        const match = clean.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
        if (!match) return { meta: {}, body: clean };
        const meta = {};
        match[1].split(/\r?\n/).forEach((line) => {
            const idx = line.indexOf(':');
            if (idx === -1) return;
            const key = line.slice(0, idx).trim().toLowerCase();
            const value = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
            if (key) meta[key] = value;
        });
        return { meta, body: clean.slice(match[0].length) };
    }

    // options: { dir: 'articles/' 或 '../articles/', indexUrl?: 完整清单地址, useMarkdown?: bool }
    async function loadArticles(options) {
        const dir = options.dir;
        const indexUrl = options.indexUrl || dir + 'index.json';
        const useMarkdown = !!options.useMarkdown;

        const indexRes = await fetch(indexUrl, { cache: 'no-store' });
        if (!indexRes.ok) {
            throw new Error('无法读取文章列表 index.json（HTTP ' + indexRes.status + '）');
        }
        const entries = normalizeIndex(await indexRes.json());

        const loaded = await Promise.all(entries.map(async (entry) => {
            const file = typeof entry === 'string' ? entry : (entry && entry.file);
            if (!file) return null;
            const slug = (entry && entry.slug) || slugFromFile(file);
            try {
                const res = await fetch(dir + file, { cache: 'no-store' });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const parsed = parseFrontMatter(await res.text());
                const meta = parsed.meta;
                const article = {
                    slug,
                    file,
                    title: meta.title || slug,
                    date: meta.date || '',
                    type: normalizeType(meta.type),
                    tags: splitTags(meta.tags),
                    summary: meta.summary || '',
                };
                if (useMarkdown && typeof global.renderMarkdown === 'function') {
                    article.html = global.renderMarkdown(parsed.body);
                }
                return article;
            } catch (err) {
                console.warn('文章加载失败：' + file, err);
                return null;
            }
        }));

        return loaded
            .filter(Boolean)
            .sort((a, b) => String(b.date).localeCompare(String(a.date)));
    }

    global.ArticlesData = {
        loadArticles,
        parseFrontMatter,
        slugFromFile,
        splitTags,
        normalizeType,
        normalizeIndex,
    };
})(window);

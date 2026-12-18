// assets/js/markdown.js —— 轻量 Markdown 渲染器（无第三方依赖）
// 用法：引入本文件后调用 window.renderMarkdown(markdownText) 得到 HTML 字符串。
// 支持：标题、段落、粗体/斜体/删除线、行内代码、围栏代码块、引用、有序/无序列表、
//      链接、图片、分隔线。渲染前会转义 HTML，避免 Markdown 里的原始标签被直接执行。

(function (global) {
    'use strict';

    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function sanitizeUrl(url) {
        var u = String(url || '').trim();
        if (/^(javascript|data|vbscript):/i.test(u)) return '#';
        // 文本在进入行内渲染前已经整体转义过，这里直接返回即可，避免二次转义
        return u;
    }

    function isCjk(ch) {
        return /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f]/.test(ch);
    }

    // 合并换行：中文之间直接相连，英文/数字之间补一个空格
    function joinLines(lines) {
        var out = '';
        for (var i = 0; i < lines.length; i++) {
            var part = lines[i].trim();
            if (!part) continue;
            if (!out) {
                out = part;
                continue;
            }
            var prev = out.charAt(out.length - 1);
            var next = part.charAt(0);
            out += (isCjk(prev) || isCjk(next) ? '' : ' ') + part;
        }
        return out;
    }

    function renderInline(text) {
        var codeSpans = [];
        var s = escapeHtml(text);

        // 行内代码先抽出来，避免里面的符号被当成语法
        s = s.replace(/`([^`\n]+)`/g, function (m, code) {
            codeSpans.push('<code>' + code + '</code>');
            return '\uE000C' + (codeSpans.length - 1) + '\uE000';
        });

        // 图片
        s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (m, alt, url) {
            return '<img src="' + sanitizeUrl(url) + '" alt="' + alt + '" loading="lazy">';
        });

        // 链接（外链自动新窗口打开）
        s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, url) {
            var attrs = /^https?:\/\//i.test(url)
                ? ' target="_blank" rel="noopener noreferrer"'
                : '';
            return '<a href="' + sanitizeUrl(url) + '"' + attrs + '>' + label + '</a>';
        });

        // 粗体 / 斜体 / 删除线
        s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>');
        s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
        s = s.replace(/(^|[^_\w])_([^_\n]+)_(?![_\w])/g, '$1<em>$2</em>');
        s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

        // 还原行内代码
        s = s.replace(/\uE000C(\d+)\uE000/g, function (m, i) {
            return codeSpans[Number(i)];
        });

        return s;
    }

    function renderBlocks(lines) {
        var html = [];
        var para = [];
        var i = 0;

        function flushParagraph() {
            if (!para.length) return;
            html.push('<p>' + renderInline(joinLines(para)) + '</p>');
            para = [];
        }

        while (i < lines.length) {
            var line = lines[i];

            // 空行
            if (/^\s*$/.test(line)) {
                flushParagraph();
                i++;
                continue;
            }

            // 围栏代码块
            var fence = line.match(/^\s*```\s*([\w+-]*)\s*$/);
            if (fence) {
                flushParagraph();
                var lang = fence[1] || '';
                var code = [];
                i++;
                while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
                    code.push(lines[i]);
                    i++;
                }
                i++; // 跳过结束的 ```
                html.push(
                    '<pre><code' +
                    (lang ? ' class="language-' + escapeHtml(lang) + '"' : '') +
                    '>' + escapeHtml(code.join('\n')) + '</code></pre>'
                );
                continue;
            }

            // 标题
            var heading = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
            if (heading) {
                flushParagraph();
                var level = heading[1].length;
                html.push('<h' + level + '>' + renderInline(heading[2]) + '</h' + level + '>');
                i++;
                continue;
            }

            // 分隔线
            if (/^\s*([-*_])\s*(\1\s*){2,}$/.test(line)) {
                flushParagraph();
                html.push('<hr>');
                i++;
                continue;
            }

            // 引用
            if (/^\s*>\s?/.test(line)) {
                flushParagraph();
                var quote = [];
                while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
                    quote.push(lines[i].replace(/^\s*>\s?/, ''));
                    i++;
                }
                html.push('<blockquote>' + renderBlocks(quote) + '</blockquote>');
                continue;
            }

            // 列表
            var ulMatch = line.match(/^\s*[-*+]\s+(.*)$/);
            var olMatch = line.match(/^\s*\d+[.)]\s+(.*)$/);
            if (ulMatch || olMatch) {
                flushParagraph();
                var ordered = !!olMatch;
                var itemRe = ordered ? /^\s*\d+[.)]\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
                var items = [];
                while (i < lines.length) {
                    var current = lines[i];
                    var m = current.match(itemRe);
                    if (m) {
                        items.push(m[1]);
                        i++;
                        continue;
                    }
                    // 缩进续行归入上一项
                    if (
                        items.length &&
                        /^\s{2,}\S/.test(current) &&
                        !/^\s*([-*+]|\d+[.)])\s+/.test(current)
                    ) {
                        items[items.length - 1] += '\n' + current.trim();
                        i++;
                        continue;
                    }
                    break;
                }
                var tag = ordered ? 'ol' : 'ul';
                html.push(
                    '<' + tag + '>' +
                    items.map(function (item) {
                        return '<li>' + renderInline(joinLines(item.split('\n'))) + '</li>';
                    }).join('') +
                    '</' + tag + '>'
                );
                continue;
            }

            // 普通段落
            para.push(line);
            i++;
        }

        flushParagraph();
        return html.join('\n');
    }

    function renderMarkdown(text) {
        var normalized = String(text || '')
            .replace(/^\uFEFF/, '')
            .replace(/\r\n?/g, '\n');
        return renderBlocks(normalized.split('\n'));
    }

    global.renderMarkdown = renderMarkdown;
})(window);

# newDerFolder.github.io

「文件夹小站」——新建der文件夹的个人作品集网站。

纯静态站点（HTML + CSS + 原生 JavaScript），没有任何构建工具或第三方前端框架，
通过 GitHub Pages 直接托管，推送 `main` 分支即可上线。

## 目录结构

```
.
├── index.html                  # 首页（站点入口，内容直接放在根目录）
├── 404.html                    # 404 页面 + 旧版 /scene/page/*.html 链接自动跳转
├── .nojekyll                   # 关闭 GitHub Pages 的 Jekyll 处理
├── .gitignore
├── README.md
├── pages/                      # 各个页面（同级目录，互相以文件名链接）
│   ├── home.html               # 旧地址跳转页 → ../index.html
│   ├── game.html               # 游戏作品集（使用 <game-card> 组件）
│   ├── software.html           # 软件下载（施工中）
│   ├── tools.html              # 开发工具下载
│   ├── articles.html           # 文章列表与阅读（读取 articles/ 下的 Markdown）
│   ├── community.html          # 交流群与友站（Q 群 + 工作室官网同排 + 素材站入口 + 社交平台链接）
│   ├── milestone.html          # 个人里程碑
│   ├── links.html              # 旧地址跳转页 → community.html
│   └── about.html              # 关于我
├── articles/                   # 文章内容目录：按年份分文件夹 + 索引
│   ├── index.json              # 文章文件路径清单（相对 articles/，新增文章时在这里登记）
│   └── 2026/                   # 2026 年的文章（按 front matter 的 date 年份归类）
│       ├── welcome.md          # 欢迎来到我的文章小站
│       ├── godot-notes.md      # 在 Godot 里做联机功能的一些小记
│       ├── tower-of-duel-7-online.md   # 对决之塔7联机对战上线（原首页推广）
│       └── subculture-revolution.md    # Subcultural Revolution · 亚文化革命（原首页推广）
└── assets/
    ├── css/
    │   ├── base.css            # 全站公共样式：变量、<site-nav> 导航、footer 等
    │   ├── home.css  about.css  game.css  software.css
    │   ├── tools.css  articles.css  community.css  milestone.css
    │   └── game-card.css       # <game-card> 组件样式
    ├── js/
    │   ├── site.js             # 全站组件：<site-nav> 导航、<about-widget> 左侧小部件、设置弹窗
    │   ├── game-card.js        # 游戏卡片组件 <game-card>
    │   ├── markdown.js         # 轻量 Markdown 渲染器（window.renderMarkdown，无第三方依赖）
    │   ├── articles-data.js    # 文章数据读取（index.json + front matter，文章页与首页共用）
    │   ├── articles.js         # 文章页：渲染文章列表 / 阅读页
    │   ├── home-articles.js    # 首页「最近文章」：展示最新三篇文章
    │   ├── about.js            # about 页滚动显现效果
    │   └── milestone.js        # milestone 页施工提示弹窗
    └── images/
        ├── favicon.svg
        ├── avatars/            # 头像
        ├── backgrounds/        # 背景图
        └── games/              # 游戏截图 / 宣传图
```

站点采用「白 + 黄」可爱风主题（设计变量集中在 `assets/css/base.css` 的 `:root` 中）。
基础样式依赖 CDN 上的 [Pico.css](https://picocss.com/)（v1），字体通过 jsDelivr 上的
Fontsource 加载（正文 Nunito，标题站酷快乐体），离线时自动回退到系统字体。
加载顺序为：字体 CDN → Pico CDN → `base.css` → 本页 CSS → `defer` 脚本。

## 本地预览

在项目根目录启动任意静态文件服务器即可，例如：

```bash
python -m http.server 8000
```

然后访问 <http://localhost:8000/>（直接展示根目录 `index.html` 首页）。

> 注意：`python -m http.server` 不会像 GitHub Pages 那样在找不到页面时返回
> `404.html`，因此旧链接自动跳转需要在部署后验证。

## 页面约定

除首页直接放在根目录 `index.html` 外，其他页面都在 `pages/` 下并遵循相同的结构：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>页面标题</title>
    <meta name="description" content="页面简介">
    <meta name="theme-color" content="#fffdf6">
    <link rel="icon" type="image/svg+xml" href="../assets/images/favicon.svg">
    <!-- 字体：Nunito（正文） + 站酷快乐体（标题） -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/nunito@5/index.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/zcool-kuaile@5/400.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@picocss/pico@1/css/pico.min.css">
    <link rel="stylesheet" href="../assets/css/base.css">
    <link rel="stylesheet" href="../assets/css/<页面>.css">
    <script src="../assets/js/site.js" defer></script>
</head>
<body data-page="<页面名，如 home>">
    <site-nav></site-nav>
    <about-widget></about-widget>

    <main class="container">
        <!-- 页面内容 -->
    </main>
</body>
</html>
```

- 页面里不要写内联 `<style>` / `<script>` / `onclick`，样式和脚本都放到 `assets/` 下。
- 所有页面引用资源一律用相对路径：根目录 `index.html` 用 `assets/...`、`pages/xxx.html`；`pages/` 下的页面用 `../assets/...`，指向根目录首页用 `../index.html`，指向其他页面直接写文件名（如 `game.html`）。
- CSS 文件里的 `url(...)` 相对于 **CSS 文件自身** 解析（如 `about.css` 中为 `url("../images/backgrounds/ts-background.png")`）。
- 外链使用 `target="_blank"` 时一律补 `rel="noopener noreferrer"`。
- `<site-nav>` 和 `<about-widget>` 都放在 `<body>` 开头（导航之后），由 `site.js` 渲染；`pages/about.html` 本身是个人介绍页，不放 `<about-widget>`（不会触发两栏布局）；`pages/home.html` 与 `pages/links.html` 只是旧地址跳转占位页（`noindex`），不需要这两个组件。

## 左侧 About Me 小部件与设置

- 每个页面左侧的 About Me 小卡片由 `<about-widget>` 渲染（`assets/js/site.js` 中维护内容），在宽度 ≥ 1100px 的屏幕上显示为左侧粘性栏（`body.aw-on` 会把页面变成「左栏 + 右栏」网格）；窄屏下自动隐藏，不占布局。「关于我」页本身不放这个小部件。
- 导航最右侧的齿轮按钮打开「网站设置」弹窗，其中的开关控制小部件的显示/隐藏，选择保存在 `localStorage` 的 `ndf:about-widget` 键（`'on'` / `'off'`，默认开启）。
- 设置弹窗的 DOM 由 `site.js` 动态创建并挂到 `<body>`，样式在 `base.css` 的 `.site-settings-*` 中。

## 文章页（Markdown）

文章页面是 `pages/articles.html`，它通过 `fetch()` 读取仓库根目录 `articles/` 文件夹里的 Markdown 文件并渲染：

- `articles/index.json` 是文章清单（`{"articles": ["2026/文件名.md", ...]}`，路径相对 `articles/`，也支持直接写路径数组）——静态网站无法列出目录内容，所以新增文章时需要在清单里登记；
- 文章按 front matter 中 `date` 的年份放在 `articles/<年份>/` 文件夹下（目前全部在 `articles/2026/`），阅读页地址用文件名去掉 `.md` 作为 slug（如 `articles.html#welcome`），跨年份也不变；
- 每个 `.md` 文件开头可写 front matter：

```markdown
---
title: 文章标题
date: 2026-12-18
type: 回忆录
tags: 标签一, 标签二
summary: 列表页展示的一句话简介
---

正文从这里开始……
```

- `type` 可省略（普通文章）；写成 `回忆录`（或 `memoir`）即标记为**回忆录**，用来写 2026 年建站之前的事情。回忆录同样按 `date` 归年份、参与排序和年份筛选，只是在列表卡片、年份选项卡（淡紫色 + 📖 标记）和阅读页上有区分样式。回忆录的日期写当年真实日期即可，文件放到对应年份的 `articles/<年份>/` 文件夹下，例如 `articles/2019/我的第一篇文章.md`；

- 文章列表按 `date` 倒序排列，列表上方可按年份筛选（「全部」+ 有文章的年份，带篇数）；点击卡片进入阅读页（地址形如 `articles.html#文件名去掉.md`，也支持 `?post=slug`），「返回文章列表」按钮回到列表；
- 正文由 `assets/js/markdown.js`（无第三方依赖）渲染，支持标题、段落、粗体/斜体/删除线、行内代码、围栏代码块、引用、有序/无序列表、链接、图片、分隔线；渲染前会转义 HTML；正文里的相对链接（如 `community.html`）相对于 `pages/articles.html` 解析；
- 新增文章两步：在对应年份文件夹（没有就新建 `articles/<年份>/`）下新建 `.md` 文件 → 把相对路径（如 `2026/new-post.md`）加入 `articles/index.json`；
- 首页 `index.html` 的「📝 最近文章」区域会自动展示按 `date` 倒序的最新 **3 篇**文章（`assets/js/home-articles.js`，读取逻辑复用 `articles-data.js`，`MAX_ARTICLES` 可改数量），卡片跳到 `pages/articles.html#<slug>`，右上角「查看全部文章 →」进入文章列表页；
- 读取 Markdown 用的是 `fetch()`，需要通过本地服务器或线上地址（http / https）访问，直接双击打开 html 文件会提示加载失败。

## 导航栏如何维护

所有页面共用 `<site-nav></site-nav>` 组件，导航项只在 `assets/js/site.js` 的 `NAV_ITEMS` 中维护：

```js
const NAV_ITEMS = [
    { page: 'home', href: 'index.html', label: '🏠 首页' },
    // ...
];
```

- 首页 `href` 为根目录的 `index.html`，其余 `href` 是相对 `pages/` 目录的文件名；`site.js` 会根据当前页面在根目录还是 `pages/` 自动拼出正确的相对路径；
- 当前页高亮由 `<body data-page="...">` 判断（`page` 字段与 `data-page` 对应），样式在 `base.css` 的 `site-nav a[aria-current="page"]` 中；
- 新增页面时：在 `pages/` 下新建 HTML、在 `NAV_ITEMS` 添加一项，并同步更新 `404.html` 中的 `PAGES` 列表（仅旧地址跳转用）。

## 如何添加一个游戏卡片

在 `pages/game.html` 的 `<game-card>` 区域追加元素即可。`game.html` 已同时引入
`assets/css/game-card.css` 与 `assets/js/game-card.js`。

属性说明：

| 属性 | 说明 |
|---|---|
| `title` | 游戏名称 |
| `desc` | 游戏简介，文本中的字面量 `\n` 会渲染为换行 |
| `image` | 截图路径（相对 `pages/game.html`，如 `../assets/images/games/xxx.png`） |
| `emoji` | 没有 `image` 时显示的 emoji（默认 🎮） |
| `year` | 年份 / 开发状态 |
| `game-version` | 版本号（会显示为 `v版本号`） |
| `mode` | `web` 表示在线游玩；省略为下载模式 |
| `link` | `mode="web"` 时的游玩链接；下载模式下没有 `<download>` 子元素时作为兜底下载链接 |

下载模式（通过子元素 `<download platform="平台名" url="下载地址">` 声明各平台）：

```html
<game-card
    title="游戏名"
    year="2025"
    game-version="1.0"
    desc="游戏简介"
    image="../assets/images/games/game-name.png">

    <download platform="Windows" url="https://example.com/game.exe"></download>
    <download platform="Android" url="https://example.com/game.apk"></download>

</game-card>
```

在线游玩模式：

```html
<game-card
    title="游戏名"
    year="2024"
    game-version="1.0"
    desc="游戏简介"
    link="https://example.com/play"
    image="../assets/images/games/game-name.png"
    mode="web">
</game-card>
```

## 图片与命名规范

- 所有文件名（页面、样式、脚本、图片）统一使用 **小写英文 + kebab-case**，不使用中文或空格；
- 游戏截图、宣传图放 `assets/images/games/`，头像放 `assets/images/avatars/`，背景图放 `assets/images/backgrounds/`；
- 新增图片后记得同时更新引用路径。

## 部署与旧链接兼容

- 仓库为 GitHub Pages 用户站点（`newDerFolder.github.io`），站点从仓库根目录直接发布；
- `.nojekyll` 为空文件，用来跳过 Jekyll 处理、按原样发布静态文件；
- 首页就是根目录的 `index.html`，不再经过跳转页；
- 旧版页面地址 `/scene/page/<name>.html` 会命中 `404.html`，其中的脚本会自动跳转到
  `/pages/<name>.html`（`home` 直接到 `/index.html`，保留查询参数与 hash）；未知路径则显示 404 提示页和返回首页按钮。
- 旧地址 `/pages/home.html`、`/pages/links.html` 保留为跳转占位页，分别转到 `/index.html` 和 `/pages/community.html`。

### 旧 → 新路径对照

| 旧路径 | 新路径 |
|---|---|
| `/scene/page/home.html` | `/index.html` |
| `/scene/page/game.html` | `/pages/game.html` |
| `/scene/page/software.html` | `/pages/software.html` |
| `/scene/page/tools.html` | `/pages/tools.html` |
| `/scene/page/community.html` | `/pages/community.html` |
| `/scene/page/milestone.html` | `/pages/milestone.html` |
| `/scene/page/about.html` | `/pages/about.html` |
| `/scene/page/links.html` | `/pages/links.html`（旧页自动跳转到 `/pages/community.html`） |
| `/js/GameCard.js` | `/assets/js/game-card.js` |
| `/image/*.png`、`/image/*.jpg` | `/assets/images/{games,avatars,backgrounds}/*.{png,jpg}` |

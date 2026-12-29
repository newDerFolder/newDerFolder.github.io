// assets/js/game-card.js —— <game-card> 自定义元素
// 样式见 assets/css/game-card.css（game.html 需同时引入该样式文件）
class GameCard extends HTMLElement {
    connectedCallback() {
        setTimeout(() => {
            this.render();
        }, 0);
    }

    render() {
        const title = this.getAttribute('title') || '游戏名称';
        const desc = this.getAttribute('desc') || '游戏简介';
        // 把字面量 \n 替换成 <br>
        const descFormatted = desc.replace(/\\n/g, '<br>');

        const emoji = this.getAttribute('emoji') || '🎮';
        const image = this.getAttribute('image') || null;
        const releaseYear = this.getAttribute('year') || '2024';
        const gameVersion = this.getAttribute('game-version') || '1.0.0';
        const mode = this.getAttribute('mode') || 'download';

        let downloadsHTML = '';
        if (mode === 'web') {
            const link = this.getAttribute('link') || '#';
            downloadsHTML = `<a href="${link}" target="_blank" rel="noopener noreferrer" class="download-btn" role="button">🔗 前往游玩</a>`;
        } else {
            const downloadElements = this.querySelectorAll('download');
            if (downloadElements.length > 0) {
                downloadElements.forEach(el => {
                    const platform = el.getAttribute('platform') || '下载';
                    const url = el.getAttribute('url') || '#';
                    // 新标签页打开，避免当前作品集页面被下载链接替换
                    downloadsHTML += `<a href="${url}" target="_blank" rel="noopener noreferrer" class="download-btn" role="button">📥 ${platform}</a> `;
                });
            } else {
                const fallbackLink = this.getAttribute('link') || '#';
                downloadsHTML = `<a href="${fallbackLink}" target="_blank" rel="noopener noreferrer" class="download-btn" role="button">📥 下载软件</a>`;
            }
        }

        let thumbnailContent = '';
        if (image) {
            thumbnailContent = `<img src="${image}" alt="${title} 截图">`;
        } else {
            thumbnailContent = emoji;
        }

        this.innerHTML = `
            <div class="game-card">
                <div class="game-thumbnail">
                    ${thumbnailContent}
                </div>
                <div class="game-info">
                    <h2 class="game-title">${title}</h2>
                    <div class="game-meta">
                        <span>📅 ${releaseYear}</span>
                        <span>📌 v${gameVersion}</span>
                    </div>
                    <p class="game-desc">${descFormatted}</p>
                    <div class="game-actions">
                        ${downloadsHTML}
                    </div>
                </div>
            </div>
        `;
    }
}

customElements.define('game-card', GameCard);

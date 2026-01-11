// ROLEX Dashboard: приветствие, ник, выход
window.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('auth') === 'true') {
                // Вставляем всю страницу (header+main) из main.html
                fetch('main.html')
                        .then(r => r.text())
                        .then(html => {
                                // Извлечь <header>...</header> и <main>...</main>
                                const headerMatch = html.match(/<header[\s\S]*?<\/header>/);
                                const mainMatch = html.match(/<main[\s\S]*?<\/main>/);
                                let headerHtml = headerMatch ? headerMatch[0] : '';
                                // Добавляем кнопку "X" в header
                                headerHtml = headerHtml.replace(/(<header[\s\S]*?>)/, '$1\n<button id="dashboard-close-btn" style="position:absolute;top:16px;right:24px;background:none;border:none;font-size:2.2rem;color:#bfa14b;cursor:pointer;z-index:200;">&times;</button>');
                                document.getElementById('dashboard-root').innerHTML =
                                        headerHtml + (mainMatch ? mainMatch[0] : '<main>Ошибка загрузки карточек</main>');
                                // Подключить JS для карточек
                                const script = document.createElement('script');
                                script.src = '../src/rolex-main.js';
                                document.body.appendChild(script);
                                // Обработчик кнопки "X"
                                setTimeout(() => {
                                    const closeBtn = document.getElementById('dashboard-close-btn');
                                    if (closeBtn) {
                                        closeBtn.addEventListener('click', () => {
                                            window.location.href = 'rolex-index.html';
                                        });
                                    }
                                }, 100);
                        });
    } else {
        window.location.href = 'rolex-index.html';
    }
});
function logout() {
    localStorage.removeItem('rolex_user');
    localStorage.removeItem('auth');
    window.location.href = 'rolex-index.html';
}

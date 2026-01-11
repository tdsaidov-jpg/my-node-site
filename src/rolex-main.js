// ROLEX Main: приветствие, ник, выход, карточки
window.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('rolex_user')||'null');
    if (!user || localStorage.getItem('auth') !== 'true') {
        window.location.href = 'rolex-index.html';
        return;
    }
    document.getElementById('user-nick').textContent = user.nickname;
    // Выход
    document.getElementById('logout-btn').onclick = logout;
});
function logout() {
    localStorage.removeItem('rolex_user');
    localStorage.removeItem('auth');
    window.location.href = 'rolex-index.html';
}

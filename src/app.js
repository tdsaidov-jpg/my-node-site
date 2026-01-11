// Основная логика приложения: авторизация, регистрация, сессия, UI

// Проверка сессии при загрузке
window.addEventListener('DOMContentLoaded', () => {
    const user = getSessionUser();
    if (user) {
        showUserUI(user);
    } else {
        showAuthModal();
    }
});

function getSessionUser() {
    try {
        return JSON.parse(localStorage.getItem('luxauto_user'));
    } catch { return null; }
}
function setSessionUser(user) {
    localStorage.setItem('luxauto_user', JSON.stringify(user));
}
function clearSessionUser() {
    localStorage.removeItem('luxauto_user');
}

// UI: показать ник, кнопку выхода, скрыть модалки
function showUserUI(user) {
    document.getElementById('user-nick').textContent = user.nickname;
    document.getElementById('logout-btn').style.display = 'inline-block';
    document.getElementById('modal-root').innerHTML = '';
}
// UI: выйти
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.onclick = () => {
        clearSessionUser();
        location.reload();
    };
}

// Модальное окно авторизации/регистрации
function showAuthModal() {
    document.getElementById('user-nick').textContent = '';
    document.getElementById('logout-btn').style.display = 'none';
    document.getElementById('modal-root').innerHTML = `
    <div class="modal-bg">
      <div class="modal-box">
        <div class="modal-tabs">
          <button id="tab-login" class="active">Вход</button>
          <button id="tab-register">Регистрация</button>
        </div>
        <form id="login-form" class="modal-form">
          <input type="tel" id="login-phone" placeholder="Телефон" required pattern="[0-9]{9,12}">
          <input type="password" id="login-pass" placeholder="Пароль" required minlength="6">
          <button type="submit">Войти</button>
          <div class="modal-msg" id="login-msg"></div>
        </form>
        <form id="register-form" class="modal-form" style="display:none;">
          <select id="reg-country" required>
            <option value="tj">Таджикистан (+992)</option>
            <option value="uz">Узбекистан (+998)</option>
            <option value="kg">Киргизстан (+996)</option>
          </select>
          <input type="tel" id="reg-phone" placeholder="Телефон" required pattern="[0-9]{9,12}">
          <input type="password" id="reg-pass" placeholder="Пароль" required minlength="6">
          <input type="text" id="reg-nick" readonly style="background:#222;color:#00aaff;font-weight:600;">
          <button type="submit">Зарегистрироваться</button>
          <div class="modal-msg" id="reg-msg"></div>
        </form>
      </div>
    </div>`;
    // Tabs
    document.getElementById('tab-login').onclick = () => switchTab('login');
    document.getElementById('tab-register').onclick = () => switchTab('register');
    // Генерация ника при открытии регистрации
    document.getElementById('tab-register').onclick = () => { switchTab('register'); genNick(); };
    // Login submit
    document.getElementById('login-form').onsubmit = loginSubmit;
    // Register submit
    document.getElementById('register-form').onsubmit = registerSubmit;
    // Ник при открытии
    genNick();
}
function switchTab(tab) {
    document.getElementById('tab-login').classList.toggle('active', tab==='login');
    document.getElementById('tab-register').classList.toggle('active', tab==='register');
    document.getElementById('login-form').style.display = tab==='login' ? '' : 'none';
    document.getElementById('register-form').style.display = tab==='register' ? '' : 'none';
    if(tab==='register') genNick();
}
function genNick() {
    document.getElementById('reg-nick').value = 'luxuser' + Math.floor(Math.random()*1000000);
}
// Регистрация
function registerSubmit(e) {
    e.preventDefault();
    const country = document.getElementById('reg-country').value;
    const phone = document.getElementById('reg-phone').value;
    const password = document.getElementById('reg-pass').value;
    const nickname = document.getElementById('reg-nick').value;
    let users = JSON.parse(localStorage.getItem('luxauto_users')||'[]');
    if(users.some(u=>u.phone===phone)) {
        showMsg('reg-msg','Пользователь с таким номером уже есть!','error');
        return;
    }
    users.push({country,phone,password,nickname});
    localStorage.setItem('luxauto_users',JSON.stringify(users));
    setSessionUser({phone,nickname});
    showUserUI({phone,nickname});
}
// Вход
function loginSubmit(e) {
    e.preventDefault();
    const phone = document.getElementById('login-phone').value;
    const password = document.getElementById('login-pass').value;
    let users = JSON.parse(localStorage.getItem('luxauto_users')||'[]');
    const user = users.find(u=>u.phone===phone && u.password===password);
    if(!user) {
        showMsg('login-msg','Неверный номер или пароль!','error');
        return;
    }
    setSessionUser({phone,nickname:user.nickname});
    showUserUI({phone,nickname:user.nickname});
}
function showMsg(id, msg, type) {
    const el = document.getElementById(id);
    el.textContent = msg;
    el.style.color = type==='error' ? '#ff3b3b' : '#00aaff';
    el.style.fontWeight = '600';
    el.style.marginTop = '8px';
    setTimeout(()=>{el.textContent='';}, 3500);
}

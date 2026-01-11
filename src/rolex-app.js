// ROLEX: Регистрация, вход, сессия, премиальные уведомления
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
        return JSON.parse(localStorage.getItem('rolex_user'));
    } catch { return null; }
}
function setSessionUser(user) {
    localStorage.setItem('rolex_user', JSON.stringify(user));
    localStorage.setItem('auth', 'true');
}
function clearSessionUser() {
    localStorage.removeItem('rolex_user');
    localStorage.removeItem('auth');
}

function showUserUI(user) {
    document.getElementById('user-nick').textContent = user.nickname;
    document.getElementById('logout-btn').style.display = 'inline-block';
    document.getElementById('modal-root').innerHTML = '';
}
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.onclick = () => {
        clearSessionUser();
        location.reload();
    };
}

function showAuthModal(tabInit = 'login') {
        document.getElementById('user-nick').textContent = '';
        document.getElementById('logout-btn').style.display = 'none';
        document.getElementById('modal-root').innerHTML = `
        <div class="modal-bg">
            <div class="modal-box" style="backdrop-filter: blur(18px) saturate(1.2); box-shadow: 0 8px 64px #bfa14b55, 0 2px 24px #1e6b3a33;">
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
                    <input type="text" id="reg-nick" readonly style="background:#222;color:#bfa14b;font-weight:700;">
                    <label style="font-size:0.98rem;margin-bottom:0;display:flex;align-items:center;gap:8px;">
                        <input type="checkbox" id="reg-terms" required style="width:18px;height:18px;"> Я согласен с условиями и мне есть 18 лет
                    </label>
                    <button type="submit">Зарегистрироваться</button>
                    <div class="modal-msg" id="reg-msg"></div>
                </form>
            </div>
        </div>`;
        document.getElementById('tab-login').onclick = () => switchTab('login');
        document.getElementById('tab-register').onclick = () => { switchTab('register'); genNick(); };
        document.getElementById('login-form').onsubmit = loginSubmit;
        document.getElementById('register-form').onsubmit = registerSubmit;
        if(tabInit==='register') { switchTab('register'); genNick(); } else { switchTab('login'); }
}
function switchTab(tab) {
    document.getElementById('tab-login').classList.toggle('active', tab==='login');
    document.getElementById('tab-register').classList.toggle('active', tab==='register');
    document.getElementById('login-form').style.display = tab==='login' ? '' : 'none';
    document.getElementById('register-form').style.display = tab==='register' ? '' : 'none';
    if(tab==='register') genNick();
}
function genNick() {
    document.getElementById('reg-nick').value = 'rolex' + Math.floor(Math.random()*1000000);
}
function registerSubmit(e) {
    e.preventDefault();
    const country = document.getElementById('reg-country').value;
    const phone = document.getElementById('reg-phone').value;
    const password = document.getElementById('reg-pass').value;
    const nickname = document.getElementById('reg-nick').value;
    const terms = document.getElementById('reg-terms');
    if (!terms || !terms.checked) {
        showMsg('reg-msg','Вы должны согласиться с условиями и подтвердить, что вам есть 18 лет!','error');
        return;
    }
    // Проверка: телефон — ровно 9 цифр
    if (!/^\d{9}$/.test(phone)) {
        showMsg('reg-msg','Телефон должен содержать ровно 9 цифр!','error');
        return;
    }
    // Проверка: пароль — минимум 6 символов и хотя бы одна заглавная буква
    if (password.length < 6 || !/[A-ZА-Я]/.test(password)) {
        showMsg('reg-msg','Пароль должен быть не менее 6 символов и содержать хотя бы одну заглавную букву!','error');
        return;
    }
    let users = JSON.parse(localStorage.getItem('rolex_users')||'[]');
    if(users.some(u=>u.phone===phone)) {
        showMsg('reg-msg','Аккаунт с этим номером уже существует! Войдите через свой номер и пароль.','error');
        return;
    }
    // Новый пользователь: стартовые данные
    const newUser = {
        country,
        phone,
        password,
        nickname,
        balance: 0.00, // TJS
        assets: [], // Нет купленных продуктов
        deposits: [], // История пополнений
        transactions: [] // История операций
    };
    // Первая запись: регистрация
    newUser.transactions.push({
        date: new Date().toISOString(),
        type: 'Регистрация',
        amount: 0,
        status: 'завершено'
    });
    users.push(newUser);
    localStorage.setItem('rolex_users',JSON.stringify(users));
    setSessionUser({phone,nickname});
    window.location.href = 'main.html';
}
function loginSubmit(e) {
    e.preventDefault();
    const phone = document.getElementById('login-phone').value;
    const password = document.getElementById('login-pass').value;
    let users = JSON.parse(localStorage.getItem('rolex_users')||'[]');
    const user = users.find(u=>u.phone===phone);
    if(!user) {
        showMsg('login-msg','Аккаунт с этим номером не найден!','error');
        return;
    }
    if(user.password !== password) {
        showMsg('login-msg','Неверный пароль!','error');
        return;
    }
    setSessionUser({phone,nickname:user.nickname});
    window.location.href = 'main.html';
}
function showMsg(id, msg, type) {
    const el = document.getElementById(id);
    el.textContent = msg;
    el.style.color = type==='error' ? '#bfa14b' : '#1e6b3a';
    el.style.fontWeight = '700';
    el.style.marginTop = '8px';
    setTimeout(()=>{el.textContent='';}, 3500);
}

// Функция для подтверждения пополнения админом
function adminApproveDeposit(userPhone, depositIndex) {
    let users = JSON.parse(localStorage.getItem('rolex_users')||'[]');
    let user = users.find(u=>u.phone===userPhone);
    if(!user || !user.deposits || !user.deposits[depositIndex]) return false;
    let deposit = user.deposits[depositIndex];
    if(deposit.status !== 'ожидание') return false;
    deposit.status = 'завершено';
    user.balance = (parseFloat(user.balance)||0) + parseFloat(deposit.amount);
    // Записать завершённую операцию в историю
    if(!user.transactions) user.transactions = [];
    user.transactions.push({
        date: new Date().toISOString(),
        type: 'Пополнение баланса',
        amount: deposit.amount,
        status: 'завершено'
    });
    localStorage.setItem('rolex_users', JSON.stringify(users));
    return true;
}
// Логика записи операции при выводе средств
function recordWithdrawTransaction(userPhone, amount) {
    let users = JSON.parse(localStorage.getItem('rolex_users')||'[]');
    let user = users.find(u=>u.phone===userPhone);
    if(!user) return false;
    if(!user.transactions) user.transactions = [];
    user.transactions.push({
        date: new Date().toISOString(),
        type: 'Вывод средств',
        amount: -Math.abs(amount),
        status: 'завершено'
    });
    user.balance = (parseFloat(user.balance)||0) - Math.abs(amount);
    localStorage.setItem('rolex_users', JSON.stringify(users));
    return true;
}

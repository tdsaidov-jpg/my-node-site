// Логика покупки товаров для страницы main.html
// Подключать после rolex-main.js

const PRODUCTS = [
  { id: 1, name: "ROLEX-1", price: 1000, dailyIncome: 10, totalIncome: 1000, bought: false },
  { id: 2, name: "ROLEX-2", price: 2500, dailyIncome: 28, totalIncome: 2800, bought: false },
  { id: 3, name: "ROLEX-3", price: 5000, dailyIncome: 60, totalIncome: 6000, bought: false },
  { id: 4, name: "ROLEX-4", price: 10000, dailyIncome: 130, totalIncome: 13000, bought: false },
  { id: 5, name: "ROLEX-5", price: 25000, dailyIncome: 350, totalIncome: 35000, bought: false }
];

function getCurrentUser() {
  const session = JSON.parse(localStorage.getItem('rolex_user')||'null');
  if (!session) return null;
  const users = JSON.parse(localStorage.getItem('rolex_users')||'[]');
  return users.find(u => u.phone === session.phone) || null;
}

function saveUser(user) {
  let users = JSON.parse(localStorage.getItem('rolex_users')||'[]');
  const idx = users.findIndex(u => u.phone === user.phone);
  if (idx !== -1) {
    users[idx] = user;
    localStorage.setItem('rolex_users', JSON.stringify(users));
  }
}

function updateBalanceUI() {
  const user = getCurrentUser();
  if (!user) return;
  const balEl = document.querySelector('.balance-item span#profile-balance');
  if (balEl) balEl.textContent = user.balance.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2}) + ' TJS';
}

function showModal(html) {
  let modal = document.getElementById('modal-root');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-root';
    document.body.appendChild(modal);
  }
  modal.innerHTML = html;
  modal.style.display = 'flex';
}

function closeModal() {
  let modal = document.getElementById('modal-root');
  if (modal) modal.innerHTML = '', modal.style.display = 'none';
}

function handleBuyClick(productIdx) {
  const user = getCurrentUser();
  if (!user) return;
  const product = PRODUCTS[productIdx];
  if (user.assets && user.assets.some(a => a.id === product.id)) return;
  if (user.balance < product.price) {
    showModal(`<div class='modal-bg'><div class='modal-box'><div style='margin-bottom:18px;'>Недостаточно денег</div><button class='lux-btn' id='modal-ok'>OK</button></div></div>`);
    document.getElementById('modal-ok').onclick = closeModal;
    return;
  }
  showModal(`<div class='modal-bg'><div class='modal-box'><div style='margin-bottom:18px;'>Купить товар за $${product.price}?</div><button class='lux-btn' id='modal-yes'>Да</button> <button class='lux-btn' id='modal-no'>Нет</button></div></div>`);
  document.getElementById('modal-yes').onclick = function() {
    user.balance -= product.price;
    if (!user.assets) user.assets = [];
    user.assets.push({...product, bought: true});
    saveUser(user);
    localStorage.setItem('rolex_user', JSON.stringify({phone: user.phone, nickname: user.nickname}));
    updateBalanceUI();
    updateBuyButtons();
    closeModal();
  };
  document.getElementById('modal-no').onclick = closeModal;
}

function updateBuyButtons() {
  const user = getCurrentUser();
  document.querySelectorAll('.rolex-product-card').forEach((card, idx) => {
    const btn = card.querySelector('.buy-btn');
    if (!btn) return;
    const product = PRODUCTS[idx];
    const bought = user && user.assets && user.assets.some(a => a.id === product.id);
    btn.disabled = bought;
    btn.textContent = bought ? 'Куплено' : 'КУПИТЬ';
    btn.classList.toggle('bought', bought);
    if (!bought && user && user.balance < product.price) {
      btn.classList.add('disabled');
    } else {
      btn.classList.remove('disabled');
    }
  });
}

document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.rolex-product-card .buy-btn').forEach((btn, idx) => {
    btn.disabled = false;
    btn.onclick = () => handleBuyClick(idx);
  });
  updateBuyButtons();
  updateBalanceUI();
});

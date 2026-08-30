const form = document.getElementById('sale-form');
const tarja = document.getElementById('tarja');
const receita = document.getElementById('receita');
const estoque = document.getElementById('estoque');
const prescriptionField = document.getElementById('prescription-field');
const resultEmpty = document.getElementById('result-empty');
const resultContent = document.getElementById('result-content');
const resultBanner = document.getElementById('result-banner');
const toast = document.getElementById('toast');
const themeToggle = document.getElementById('theme-toggle');
const cartMonitor = document.getElementById('cart-monitor');
const checkoutLayout = document.getElementById('checkout-layout');
const quantityInput = document.getElementById('quantidade');
let processingTimer;
let cartTotal = 0;
let cartItems = 0;
let cartEntries = [];
let cpfKnown = false;
let cpfEligible = false;
const medicines = { venvanse: 48, mounjaro: 34, dipirona: 89 };

function normalizedMedicineName(value) { return value.trim().toLocaleLowerCase('pt-BR'); }
function updateMedicineState() {
  const name = normalizedMedicineName(document.getElementById('nome').value);
  const quantity = medicines[name] || 0;
  const message = document.getElementById('stock-message');
  const medicineMessage = document.getElementById('medicine-message');
  document.getElementById('estoque').value = quantity;
  message.textContent = medicines[name] ? `● ${quantity} unidade(s) disponível(is)` : '● Informe um medicamento cadastrado';
  message.classList.toggle('stock-ok', Boolean(medicines[name]));
  medicineMessage.textContent = medicines[name] ? 'Medicamento cadastrado e estoque localizado.' : 'Medicamentos cadastrados: Venvanse, Mounjaro e Dipirona.';
  medicineMessage.style.color = medicines[name] ? '#3c8053' : '';
  return Boolean(medicines[name]);
}

function updatePrescriptionState() {
  const enabled = tarja.value === 'S';
  prescriptionField.style.opacity = enabled ? '1' : '.55';
  receita.disabled = !enabled;
  if (!enabled) receita.value = 'S';
}

function money(value) { return Number(value.replace(',', '.')) || 0; }

function updateCpfOption() {
  document.getElementById('cpf-yes-option').textContent = cpfKnown ? 'Sim' : 'Sim — aplicar 10% de desconto';
}

function updateCartMonitor() {
  const currentName = document.getElementById('nome').value.trim();
  const subtotal = cartTotal.toFixed(2).replace('.', ',');
  const discountValue = cpfEligible ? cartTotal * .1 : 0;
  const liveTotal = (cartTotal - discountValue).toFixed(2).replace('.', ',');
  const discountBullet = cpfEligible
    ? '<div class="discount-bullet applied">● 10% OFF APLICADO</div>'
    : '<div class="discount-bullet">○ 10% OFF pendente até finalizar</div>';
  const items = cartEntries.length
    ? cartEntries.map((item, index) => `<div class="cart-item"><span>${index + 1}. ${item.name}</span><b>R$ ${item.price.toFixed(2).replace('.', ',')}</b></div>`).join('')
    : '<div class="cart-empty">Nenhum item adicionado</div>';
  const next = currentName && medicines[normalizedMedicineName(currentName)]
    ? `<div class="next-item">Próximo item: <b>${currentName}</b> × ${Math.max(1, Number(quantityInput.value) || 1)}</div>` : '';
  cartMonitor.innerHTML = `<div class="cart-items">${items}</div>${next}<div class="live-summary"><span>Subtotal</span><strong>R$ ${subtotal}</strong></div>${cpfEligible ? `<div class="live-summary discounted-total"><span>Total com desconto</span><strong>R$ ${liveTotal}</strong></div>` : ''}${discountBullet}`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function setTheme(theme) {
  const dark = theme === 'dark';
  document.body.classList.toggle('dark-theme', dark);
  themeToggle.textContent = dark ? '☀ Tema claro' : '☾ Tema escuro';
  themeToggle.setAttribute('aria-label', dark ? 'Ativar tema claro' : 'Ativar tema escuro');
  try { localStorage.setItem('farmacia-theme', dark ? 'dark' : 'light'); } catch (error) { /* armazenamento local indisponível */ }
}

themeToggle.addEventListener('click', () => setTheme(document.body.classList.contains('dark-theme') ? 'light' : 'dark'));
try { setTheme(localStorage.getItem('farmacia-theme') || 'light'); } catch (error) { setTheme('light'); }

function showProcessing() {
  resultContent.setAttribute('hidden', '');
  resultEmpty.removeAttribute('hidden');
  resultEmpty.classList.add('processing');
  resultEmpty.classList.remove('final-result');
  resultEmpty.innerHTML = '<div class="spinner" aria-hidden="true"></div><h3>Conferindo venda...</h3><p>Verificando estoque, receita e condições de desconto.</p>';
}

function showCartStage() {
  checkoutLayout.classList.add('cart-stage-open');
  checkoutLayout.style.display = 'block';
  form.setAttribute('hidden', '');
  document.querySelector('.side-column').style.display = 'flex';
}

function showFormStage() {
  checkoutLayout.classList.remove('cart-stage-open');
  checkoutLayout.style.display = 'block';
  form.removeAttribute('hidden');
  document.querySelector('.side-column').style.display = 'none';
}

function showWaiting() {
  showFormStage();
  resultContent.setAttribute('hidden', '');
  resultEmpty.removeAttribute('hidden');
  resultEmpty.classList.remove('processing');
  resultEmpty.classList.remove('final-result');
  resultEmpty.innerHTML = '<div class="empty-icon">✓</div><h3>Aguardando conferência</h3><p>O resultado da venda aparecerá aqui depois que você clicar no botão de finalização.</p>';
  updateCartMonitor();
}

function showCartStatus() {
  resultContent.setAttribute('hidden', '');
  resultEmpty.removeAttribute('hidden');
  resultEmpty.classList.remove('processing');
  resultEmpty.classList.add('final-result');
  const subtotal = cartTotal.toFixed(2).replace('.', ',');
  resultEmpty.innerHTML = `<div class="empty-icon">✓</div><h3>Item adicionado à compra</h3><p>${cartItems} item(ns) no carrinho. Subtotal: R$ ${subtotal}</p><div class="final-total"><span>O que deseja fazer?</span><strong></strong></div><button type="button" class="new-sale" id="continue-shopping">＋ Continuar comprando</button><button type="button" class="new-sale" id="finish-shopping">Finalizar compra →</button>`;
}

function finishPurchase() {
  const discount = cpfEligible ? cartTotal * .1 : 0;
  const total = cartTotal - discount;
  showResult(false, `${cartItems} item(ns)`, cartTotal, discount, total, discount ? 'CPF cadastrado — desconto de 10% aplicado no total.' : 'Compra finalizada sem desconto de CPF.');
}

function showResult(blocked, name, original, discount, total, detail) {
  showCartStage();
  resultContent.setAttribute('hidden', '');
  resultEmpty.removeAttribute('hidden');
  resultEmpty.classList.remove('processing');
  resultEmpty.classList.toggle('final-result', true);
  resultEmpty.innerHTML = `<div class="empty-icon ${blocked ? 'blocked-icon' : ''}">${blocked ? '!' : '✓'}</div><h3>${blocked ? 'Venda bloqueada' : 'Venda autorizada'}</h3><p>${detail}</p><div class="final-total"><span>Valor final</span><strong>R$ ${total.toFixed(2).replace('.', ',')}</strong></div><button type="button" class="new-sale" id="inline-new-sale">＋ Iniciar nova venda</button>`;
}

tarja.addEventListener('change', updatePrescriptionState);
document.getElementById('nome').addEventListener('input', updateMedicineState);
document.getElementById('nome').addEventListener('change', updateMedicineState);

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('nome').value.trim();
  const registered = updateMedicineState();
  const original = money(document.getElementById('preco').value);
  const quantity = Math.max(1, Number(quantityInput.value) || 1);
  if (!name) { showToast('Informe o nome do remédio.'); document.getElementById('nome').focus(); return; }
  if (!registered) { showResult(true, name, original, 0, original, 'Medicamento não registrado no sistema.'); return; }
    if (Number(estoque.value) <= 0 || quantity > Number(estoque.value)) { showResult(true, name, original, 0, original, 'A quantidade informada excede o estoque disponível.'); return; }

  showCartStage();
  showProcessing();
  document.querySelector('.primary').disabled = true;
  clearTimeout(processingTimer);
  processingTimer = setTimeout(() => {
    // Saída equivalente ao bloco Parar do Flowgorithm: não passa por CPF nem finaliza a venda.
    if (tarja.value === 'S' && receita.value !== 'S') {
      showResult(true, name, original, 0, original, 'Medicamento de tarja preta sem receita.');
      document.querySelector('.primary').disabled = false;
      return;
    }
    if (!cpfKnown && document.getElementById('cpf').value === 'S') {
      cpfKnown = true;
      cpfEligible = true;
      updateCpfOption();
    }
    cartTotal += original * quantity;
    cartItems += quantity;
    cartEntries.push({ name: `${name} (${quantity} un.)`, price: original * quantity });
    updateCartMonitor();
    showCartStage();
    showCartStatus();
    document.querySelector('.primary').disabled = false;
  }, 1100);
});

document.getElementById('clear-btn').addEventListener('click', () => {
  clearTimeout(processingTimer);
  form.reset();
  quantityInput.value = 1;
  cartTotal = 0;
  cartItems = 0;
  cartEntries = [];
  cpfKnown = false;
  cpfEligible = false;
  updateCpfOption();
  updatePrescriptionState();
  updateMedicineState();
  showWaiting();
  resultEmpty.classList.remove('final-result');
  document.querySelector('.primary').disabled = false;
  showToast('Campos limpos.');
});
document.getElementById('new-sale-btn').addEventListener('click', () => document.getElementById('clear-btn').click());
resultEmpty.addEventListener('click', event => {
  if (event.target.id === 'inline-new-sale') document.getElementById('clear-btn').click();
  if (event.target.id === 'continue-shopping') {
    showFormStage();
    document.getElementById('nome').value = '';
    document.getElementById('preco').value = '50,00';
    tarja.value = 'N';
    receita.value = 'S';
    updatePrescriptionState();
    updateMedicineState();
    updateCartMonitor();
    showWaiting();
    document.getElementById('nome').focus();
  }
  if (event.target.id === 'finish-shopping') finishPurchase();
});
document.getElementById('nome').addEventListener('input', updateCartMonitor);
quantityInput.addEventListener('input', updateCartMonitor);
document.getElementById('preco').addEventListener('input', updateCartMonitor);
document.getElementById('cpf').addEventListener('change', updateCartMonitor);
function updateClock() { document.getElementById('clock').textContent = new Date().toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'}); }
updatePrescriptionState(); updateMedicineState(); updateCpfOption(); updateCartMonitor(); updateClock(); setInterval(updateClock, 30000);
showFormStage();

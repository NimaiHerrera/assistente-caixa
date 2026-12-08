// --- UTILITÁRIOS GLOBAIS ---
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

function copyToClipboard(text, successMsg = 'Copiado com sucesso!') {
  if (!text || text.trim() === '') {
    showToast('⚠️ O campo está vazio!');
    return;
  }
  navigator.clipboard.writeText(text).then(() => {
    showToast(successMsg);
  });
}

function parseValorBR(valorStr) {
  if (!valorStr) return 0;
  let texto = String(valorStr).trim();

  if (texto.includes('.') && texto.includes(',')) {
    texto = texto.replace(/\./g, '').replace(',', '.');
  } else if (texto.includes(',')) {
    texto = texto.replace(',', '.');
  } else if (texto.includes('.')) {
    const partes = texto.split('.');
    if (partes[partes.length - 1].length === 3) {
      texto = texto.replace(/\./g, '');
    }
  }
  return parseFloat(texto) || 0;
}

function formatarMoedaBR(valor) {
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

document.addEventListener('DOMContentLoaded', () => {
  // Navegação Abas Principais
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(targetTab).classList.add('active');
    });
  });

  // Navegação Sub-abas Internas
  const subTabBtns = document.querySelectorAll('.sub-tab-btn');
  subTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const parentTab = btn.closest('.tab-content');
      const targetSub = btn.getAttribute('data-subtab');

      parentTab.querySelectorAll('.sub-tab-btn').forEach(b => b.classList.remove('active'));
      parentTab.querySelectorAll('.sub-tab-content').forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(targetSub).classList.add('active');
    });
  });

  // Controle de Operador
  const welcomeText = document.getElementById('welcomeText');
  const btnChangeName = document.getElementById('btnChangeName');

  function initOperator() {
    let name = localStorage.getItem('shoebiz_operator_name');
    if (!name) {
      name = prompt('Bem-vindo(a) à Shoebiz! Digite seu nome:') || 'Operador';
      localStorage.setItem('shoebiz_operator_name', name.trim());
    }
    if (welcomeText) welcomeText.textContent = `Olá, ${name}!`;
  }

  if (btnChangeName) {
    btnChangeName.addEventListener('click', () => {
      const newName = prompt('Digite o nome do novo operador:');
      if (newName && newName.trim() !== '') {
        localStorage.setItem('shoebiz_operator_name', newName.trim());
        welcomeText.textContent = `Olá, ${newName.trim()}!`;
        showToast(`Turno iniciado por ${newName.trim()}`);
      }
    });
  }

  initOperator();
});
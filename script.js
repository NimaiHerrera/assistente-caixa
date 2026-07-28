document.addEventListener('DOMContentLoaded', () => {
  // --- NAVEGAÇÃO DE ABAS ---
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

  // --- NOME DO OPERADOR & SAUDAÇÃO ---
  const welcomeText = document.getElementById('welcomeText');
  const btnChangeName = document.getElementById('btnChangeName');

  function initOperator() {
    let name = localStorage.getItem('shoebiz_operator_name');
    if (!name) {
      name = prompt('Bem-vindo(a) à Shoebiz! Digite seu nome:') || 'Operador';
      localStorage.setItem('shoebiz_operator_name', name.trim());
    }
    welcomeText.textContent = `Olá, ${name}!`;
  }

  btnChangeName.addEventListener('click', () => {
    const newName = prompt('Digite o nome do novo operador:');
    if (newName && newName.trim() !== '') {
      localStorage.setItem('shoebiz_operator_name', newName.trim());
      welcomeText.textContent = `Olá, ${newName.trim()}!`;
      showToast(`Turno iniciado por ${newName.trim()}`);
    }
  });

  initOperator();

  // --- ELEMENTOS DO DOM (CAMPOS E BOTÕES) ---
  const inputCpf = document.getElementById('cpf');
  const inputTelefone = document.getElementById('telefone');
  const inputNome = document.getElementById('nome');
  const inputNascimento = document.getElementById('nascimento');
  const inputCartaoObs = document.getElementById('cartaoObs');
  const inputSacola = document.getElementById('sacola');
  const inputQtdItens = document.getElementById('qtdItens');

  const btnClearData = document.getElementById('btnClearData');
  const btnCopyCpf = document.getElementById('btnCopyCpf');
  const btnCopyNum = document.getElementById('btnCopyNum');
  const btnCopyPhoneFull = document.getElementById('btnCopyPhoneFull');
  const btnCopyNome = document.getElementById('btnCopyNome');
  const btnCopyNascimento = document.getElementById('btnCopyNascimento');
  const btnCopyCartao = document.getElementById('btnCopyCartao');
  const btnCopySacola = document.getElementById('btnCopySacola');

  const toast = document.getElementById('toast');

  // --- FUNÇÃO LIMPAR DADOS (PRÓXIMO CLIENTE) ---
  btnClearData.addEventListener('click', () => {
    const campos = [inputCpf, inputTelefone, inputNome, inputNascimento, inputCartaoObs, inputSacola, inputQtdItens];
    campos.forEach(campo => campo.value = '');
    inputCpf.focus();
    showToast('✨ Campos limpos para o próximo cliente!');
  });

  // --- MÁSCARAS AUTOMÁTICAS ---
  inputCpf.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    e.target.value = v;
  });

  inputTelefone.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '');
    v = v.replace(/^(\d{2})(\d)/g, '($1) $2');
    v = v.replace(/(\d{5})(\d)/, '$1-$2');
    e.target.value = v;
  });

  inputNascimento.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '');
    v = v.replace(/(\d{2})(\d)/, '$1/$2');
    v = v.replace(/(\d{2})(\d)/, '$1/$2');
    e.target.value = v;
  });

  // --- ÁREA DE TRANSFERÊNCIA & TOAST ---
  function showToast(message) {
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

  btnCopyCpf.addEventListener('click', () => copyToClipboard(inputCpf.value.replace(/\D/g, ''), '✅ CPF limpo copiado!'));
  btnCopyNum.addEventListener('click', () => copyToClipboard(inputTelefone.value.replace(/\D/g, '').substring(2), '✅ Número copiado!'));
  btnCopyPhoneFull.addEventListener('click', () => copyToClipboard(inputTelefone.value, '✅ Telefone copiado!'));
  btnCopyNome.addEventListener('click', () => copyToClipboard(inputNome.value, '✅ Nome copiado!'));
  btnCopyNascimento.addEventListener('click', () => copyToClipboard(inputNascimento.value, '✅ Data copiada!'));
  btnCopyCartao.addEventListener('click', () => copyToClipboard(inputCartaoObs.value.replace(/\s+/g, ''), '✅ Cartão copiado sem espaços!'));
  
  btnCopySacola.addEventListener('click', () => {
    if (!inputSacola.value && inputSacola.value !== '0') {
      showToast('⚠️ Digite o número da sacola!');
      return;
    }
    const sacolaFormatada = String(inputSacola.value).padStart(6, '0');
    copyToClipboard(sacolaFormatada, `🛍️ Sacola ${sacolaFormatada} copiada!`);
  });

  // --- PLACAR DO TURNO ---
  const scoreAceitasEl = document.getElementById('scoreAceitas');
  const scoreRecusadasEl = document.getElementById('scoreRecusadas');
  let scoreAceitas = parseInt(localStorage.getItem('shoebiz_aceitas')) || 0;
  let scoreRecusadas = parseInt(localStorage.getItem('shoebiz_recusadas')) || 0;

  function updateScore() {
    scoreAceitasEl.textContent = scoreAceitas;
    scoreRecusadasEl.textContent = scoreRecusadas;
    localStorage.setItem('shoebiz_aceitas', scoreAceitas);
    localStorage.setItem('shoebiz_recusadas', scoreRecusadas);
  }

  document.getElementById('btnAceitaPlus').addEventListener('click', () => { scoreAceitas++; updateScore(); });
  document.getElementById('btnAceitaMinus').addEventListener('click', () => { if (scoreAceitas > 0) scoreAceitas--; updateScore(); });
  document.getElementById('btnRecusadaPlus').addEventListener('click', () => { scoreRecusadas++; updateScore(); });
  document.getElementById('btnRecusadaMinus').addEventListener('click', () => { if (scoreRecusadas > 0) scoreRecusadas--; updateScore(); });

  document.getElementById('btnResetScore').addEventListener('click', () => {
    if (confirm('Tem certeza que deseja zerar o placar deste turno?')) {
      scoreAceitas = 0;
      scoreRecusadas = 0;
      updateScore();
      showToast('🔄 Placar zerado com sucesso!');
    }
  });

  updateScore();

  // --- CALCULADORA DE METAS & ENGAJAMENTO INTERATIVA ---
  const inputAtendidos = document.getElementById('totalAtendidos');
  const inputJaTem = document.getElementById('jaTemCartao');
  const inputProposta = document.getElementById('fizeramProposta');
  const valElegiveis = document.getElementById('valElegiveis');
  const conversionRate = document.getElementById('conversionRate');
  const statusMessage = document.getElementById('statusMessage');
  const progressBar = document.getElementById('progressBar');

  function calculateMetas() {
    const atendidos = parseInt(inputAtendidos.value) || 0;
    const jaTem = parseInt(inputJaTem.value) || 0;
    const propostas = parseInt(inputProposta.value) || 0;

    const elegiveis = Math.max(0, atendidos - jaTem);
    valElegiveis.textContent = elegiveis;

    if (elegiveis === 0) {
      conversionRate.textContent = '0%';
      progressBar.style.width = '0%';
      progressBar.style.background = 'var(--text-muted)';
      statusMessage.textContent = 'Aguardando clientes elegíveis...';
      statusMessage.style.color = 'var(--text-muted)';
      return;
    }

    let taxa = (propostas / elegiveis) * 100;
    let taxaExibicao = Math.min(100, taxa).toFixed(1);
    
    conversionRate.textContent = `${taxaExibicao}%`;
    progressBar.style.width = `${Math.min(100, taxa)}%`;

    // Resposta Visual e Interativa da Meta
    if (taxa >= 60) {
      progressBar.style.background = 'linear-gradient(90deg, #38A169, #48BB78)';
      statusMessage.textContent = '🚀 Meta Atingida! Desempenho Excelente!';
      statusMessage.style.color = 'var(--success)';
    } else if (taxa >= 40) {
      progressBar.style.background = 'linear-gradient(90deg, #DD6B20, #ECC94B)';
      statusMessage.textContent = '⚠️ Quase lá! Foco no oferecimento!';
      statusMessage.style.color = 'var(--warning)';
    } else {
      progressBar.style.background = 'linear-gradient(90deg, #E53E3E, #FC8181)';
      statusMessage.textContent = '🔴 Atenção: Ofereça as vantagens do cartão!';
      statusMessage.style.color = 'var(--danger)';
    }
  }

  inputAtendidos.addEventListener('input', calculateMetas);
  inputJaTem.addEventListener('input', calculateMetas);
  inputProposta.addEventListener('input', calculateMetas);
});
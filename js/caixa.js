document.addEventListener('DOMContentLoaded', () => {
  const inputCpf = document.getElementById('cpf');
  const inputTelefone = document.getElementById('telefone');
  const inputNome = document.getElementById('nome');
  const inputNascimento = document.getElementById('nascimento');
  const inputCartaoObs = document.getElementById('cartaoObs');
  const inputSacola = document.getElementById('sacola');
  const inputQtdItens = document.getElementById('qtdItens');

  function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    return resto === parseInt(cpf.substring(10, 11));
  }

  document.getElementById('btnClearData').addEventListener('click', () => {
    [inputCpf, inputTelefone, inputNome, inputNascimento, inputCartaoObs, inputSacola, inputQtdItens].forEach(c => c.value = '');
    inputCpf.classList.remove('valid', 'invalid');
    inputCpf.focus();
    showToast('✨ Campos limpos para o próximo cliente!');
  });

  inputCpf.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '');
    v = v.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    e.target.value = v;
    const rawCpf = v.replace(/\D/g, '');
    if (rawCpf.length === 11) {
      if (validarCPF(rawCpf)) {
        inputCpf.classList.add('valid'); inputCpf.classList.remove('invalid');
      } else {
        inputCpf.classList.add('invalid'); inputCpf.classList.remove('valid');
        showToast('⚠️ CPF Inválido!');
      }
    } else {
      inputCpf.classList.remove('valid', 'invalid');
    }
  });

  inputTelefone.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '');
    e.target.value = v.replace(/^(\d{2})(\d)/g, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
  });

  inputNascimento.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '');
    e.target.value = v.replace(/(\d{2})(\d)/, '$1/$2').replace(/(\d{2})(\d)/, '$1/$2');
  });

  document.getElementById('btnCopyCpf').addEventListener('click', () => {
    const rawCpf = inputCpf.value.replace(/\D/g, '');
    if (!rawCpf) return showToast('⚠️ O campo de CPF está vazio!');
    if (rawCpf.length === 11 && !validarCPF(rawCpf)) return showToast('❌ CPF inválido!');
    copyToClipboard(rawCpf, '✅ CPF limpo copiado!');
  });

  document.getElementById('btnCopyNum').addEventListener('click', () => copyToClipboard(inputTelefone.value.replace(/\D/g, '').substring(2), '✅ Número copiado!'));
  document.getElementById('btnCopyPhoneFull').addEventListener('click', () => copyToClipboard(inputTelefone.value, '✅ Telefone copiado!'));
  document.getElementById('btnCopyNome').addEventListener('click', () => copyToClipboard(inputNome.value, '✅ Nome copiado!'));
  document.getElementById('btnCopyNascimento').addEventListener('click', () => copyToClipboard(inputNascimento.value, '✅ Data copiada!'));
  document.getElementById('btnCopyCartao').addEventListener('click', () => copyToClipboard(inputCartaoObs.value.replace(/\s+/g, ''), '✅ Cartão copiado sem espaços!'));
  document.getElementById('btnCopySacola').addEventListener('click', () => {
    if (!inputSacola.value && inputSacola.value !== '0') return showToast('⚠️ Digite o número da sacola!');
    const sacolaFormatada = String(inputSacola.value).padStart(6, '0');
    copyToClipboard(sacolaFormatada, `🛍️ Sacola ${sacolaFormatada} copiada!`);
  });

  // Placar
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
      scoreAceitas = 0; scoreRecusadas = 0; updateScore();
      showToast('🔄 Placar zerado com sucesso!');
    }
  });
  updateScore();

  // Metas
  const inputAtendidos = document.getElementById('totalAtendidos');
  const inputJaTem = document.getElementById('jaTemCartao');
  const inputProposta = document.getElementById('fizeramProposta');
  const valElegiveis = document.getElementById('valElegiveis');
  const conversionRate = document.getElementById('conversionRate');
  const statusMessage = document.getElementById('statusMessage');
  const progressBar = document.getElementById('progressBar');

  function calculateMetas() {
    const elegiveis = Math.max(0, (parseInt(inputAtendidos.value) || 0) - (parseInt(inputJaTem.value) || 0));
    const propostas = parseInt(inputProposta.value) || 0;
    valElegiveis.textContent = elegiveis;

    if (elegiveis === 0) {
      conversionRate.textContent = '0%';
      progressBar.style.width = '0%';
      progressBar.style.background = 'var(--text-muted)';
      statusMessage.textContent = 'Aguardando clientes elegíveis...';
      statusMessage.style.color = 'var(--text-muted)';
      return;
    }

    const taxa = (propostas / elegiveis) * 100;
    conversionRate.textContent = `${Math.min(100, taxa).toFixed(1)}%`;
    progressBar.style.width = `${Math.min(100, taxa)}%`;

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

  document.getElementById('btnResetMetas').addEventListener('click', () => {
    inputAtendidos.value = ''; inputJaTem.value = ''; inputProposta.value = '';
    calculateMetas();
    showToast('🧹 Calculadora de metas zerada!');
  });

  [inputAtendidos, inputJaTem, inputProposta].forEach(el => el.addEventListener('input', calculateMetas));
});
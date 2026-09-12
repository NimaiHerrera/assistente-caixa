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
      calcularSangria(); // Atualiza nome se a sangria estiver aberta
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

// --- ABA 3: CALCULADORA DE SANGRIA ---
  const inputSangriaShoe = document.getElementById('sangriaShoe');
  const inputSangriaCred = document.getElementById('sangriaCred');
  const btnConfirmSangria = document.getElementById('btnConfirmSangria');

  const sangriaValEnvelope = document.getElementById('sangriaValEnvelope');
  const txtEnvelope = document.getElementById('txtEnvelope');
  const txtCadernoLinha1 = document.getElementById('txtCadernoLinha1');
  const txtCadernoLinha2 = document.getElementById('txtCadernoLinha2');
  const sangriaSomaReal = document.getElementById('sangriaSomaReal');
  const sangriaTrocoSobrando = document.getElementById('sangriaTrocoSobrando');

  function calcularSangria() {
    const shoe = parseFloat(inputSangriaShoe.value) || 0;
    const cred = parseFloat(inputSangriaCred.value) || 0;

    const somaReal = shoe + cred;
    const valorEnvelope = Math.floor(somaReal);

    let shoeCaderno = Math.round(shoe);
    let credCaderno = valorEnvelope - shoeCaderno;

    if (credCaderno < 0) {
      credCaderno = 0;
      shoeCaderno = valorEnvelope;
    }

    const troco = (somaReal - valorEnvelope).toFixed(2);

    const nomeOperador = localStorage.getItem('shoebiz_operator_name') || 'Operador';
    const agora = new Date();
    const horaFormatada = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    sangriaValEnvelope.textContent = valorEnvelope;
    txtEnvelope.textContent = `${valorEnvelope} (shoe/cred)`;

    txtCadernoLinha1.textContent = `R$ ${shoeCaderno} - Shoe - ${nomeOperador} - ${horaFormatada}`;
    txtCadernoLinha2.textContent = `R$ ${credCaderno} - Cred - ${nomeOperador} - ${horaFormatada}`;

    sangriaSomaReal.textContent = somaReal.toFixed(2);
    sangriaTrocoSobrando.textContent = troco;
  }

  // Aciona o cálculo e exibe o aviso somente ao clicar no botão Confirmar
  btnConfirmSangria.addEventListener('click', () => {
    calcularSangria();
    showToast('✅ Sangria calculada com sucesso!');
  });

  // --- ABA 4: CHECKLIST DO OPERADOR ---
  const inputNovaTarefa = document.getElementById('inputNovaTarefa');
  const btnAddTarefa = document.getElementById('btnAddTarefa');
  const listaTarefas = document.getElementById('listaTarefas');
  const btnLimparConcluidas = document.getElementById('btnLimparConcluidas');
  const btnLimparTudoChecklist = document.getElementById('btnLimparTudoChecklist');

  let tarefas = JSON.parse(localStorage.getItem('shoebiz_checklist')) || [];

  function salvarERenderizarChecklist() {
    localStorage.setItem('shoebiz_checklist', JSON.stringify(tarefas));
    renderizarTarefas();
  }

  function renderizarTarefas() {
    listaTarefas.innerHTML = '';

    if (tarefas.length === 0) {
      listaTarefas.innerHTML = `<li style="justify-content: center; color: var(--text-muted); background: none; border: 1px dashed var(--border-color); padding: 15px;">Nenhuma tarefa pendente no momento.</li>`;
      return;
    }

    // Ordena para que as não concluídas (false) fiquem antes das concluídas (true)
    const tarefasOrdenadas = tarefas
      .map((tarefa, indexOriginal) => ({ ...tarefa, indexOriginal }))
      .sort((a, b) => Number(a.concluida) - Number(b.concluida));

    tarefasOrdenadas.forEach((tarefa) => {
      const li = document.createElement('li');
      li.className = `checklist-item ${tarefa.concluida ? 'completed' : ''}`;
      
      li.innerHTML = `
        <label style="display: flex; align-items: center; gap: 10px; cursor: pointer; flex: 1;">
          <input type="checkbox" ${tarefa.concluida ? 'checked' : ''} onchange="toggleTarefa(${tarefa.indexOriginal})">
          <span>${tarefa.texto}</span>
        </label>
        <button type="button" onclick="removerTarefa(${tarefa.indexOriginal})" title="Excluir" style="background: none; color: var(--danger); font-size: 1.1rem; padding: 2px 6px;">🗑️</button>
      `;

      listaTarefas.appendChild(li);
    });
  }

  window.toggleTarefa = (index) => {
    tarefas[index].concluida = !tarefas[index].concluida;
    salvarERenderizarChecklist();
  };

  window.removerTarefa = (index) => {
    tarefas.splice(index, 1);
    salvarERenderizarChecklist();
    showToast('🗑️ Tarefa removida!');
  };

  btnAddTarefa.addEventListener('click', () => {
    const texto = inputNovaTarefa.value.trim();
    if (texto === '') {
      showToast('⚠️ Digite o nome da tarefa!');
      return;
    }
    tarefas.push({ texto, concluida: false });
    inputNovaTarefa.value = '';
    salvarERenderizarChecklist();
    showToast('✅ Tarefa adicionada!');
  });

  inputNovaTarefa.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') btnAddTarefa.click();
  });

  btnLimparConcluidas.addEventListener('click', () => {
    tarefas = tarefas.filter(t => !t.concluida);
    salvarERenderizarChecklist();
    showToast('🧹 Concluídas removidas!');
  });

  btnLimparTudoChecklist.addEventListener('click', () => {
    if (confirm('Deseja apagar TODAS as tarefas do checklist?')) {
      tarefas = [];
      salvarERenderizarChecklist();
      showToast('🔄 Checklist zerado!');
    }
  });

  renderizarTarefas();
});
document.addEventListener('DOMContentLoaded', () => {

  // --- UTILITÁRIOS GERAIS ---
  function showToast(message) {
    const toast = document.getElementById('toast');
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

  // Trata corretamente o padrão brasileiro (1.000,50 ou 1000,50 ou 1000.50 ou 12.200)
  function parseValorBR(valorStr) {
    if (!valorStr) return 0;
    let texto = String(valorStr).trim();

    // Se tiver ponto E vírgula (ex: 1.540,50), remove pontos e troca vírgula por ponto
    if (texto.includes('.') && texto.includes(',')) {
      texto = texto.replace(/\./g, '').replace(',', '.');
    } 
    // Se tiver apenas vírgula (ex: 1540,50), troca vírgula por ponto
    else if (texto.includes(',')) {
      texto = texto.replace(',', '.');
    }
    // Se tiver apenas ponto e terminar com 3 dígitos (ex: 12.200 ou 1.540), trata como milhar
    else if (texto.includes('.')) {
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

  // --- MÓDULO 1: NAVEGAÇÃO DE ABAS ---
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

  // --- MÓDULO 2: NOME DO OPERADOR ---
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

  // --- MÓDULO 3: OPERAÇÃO DE CAIXA & VALIDAÇÕES ---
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

  function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

    let soma = 0;
    let resto;

    for (let i = 1; i <= 9; i++) {
      soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.substring(9, 10))) return false;

    soma = 0;
    for (let i = 1; i <= 10; i++) {
      soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.substring(10, 11))) return false;

    return true;
  }

  btnClearData.addEventListener('click', () => {
    const campos = [inputCpf, inputTelefone, inputNome, inputNascimento, inputCartaoObs, inputSacola, inputQtdItens];
    campos.forEach(campo => campo.value = '');
    inputCpf.classList.remove('valid', 'invalid');
    inputCpf.focus();
    showToast('✨ Campos limpos para o próximo cliente!');
  });

  inputCpf.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    e.target.value = v;

    const rawCpf = v.replace(/\D/g, '');
    if (rawCpf.length === 11) {
      if (validarCPF(rawCpf)) {
        inputCpf.classList.add('valid');
        inputCpf.classList.remove('invalid');
      } else {
        inputCpf.classList.add('invalid');
        inputCpf.classList.remove('valid');
        showToast('⚠️ CPF Inválido!');
      }
    } else {
      inputCpf.classList.remove('valid', 'invalid');
    }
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

  btnCopyCpf.addEventListener('click', () => {
    const rawCpf = inputCpf.value.replace(/\D/g, '');
    if (!rawCpf) { showToast('⚠️ O campo de CPF está vazio!'); return; }
    if (rawCpf.length === 11 && !validarCPF(rawCpf)) { showToast('❌ CPF inválido!'); return; }
    copyToClipboard(rawCpf, '✅ CPF limpo copiado!');
  });

  btnCopyNum.addEventListener('click', () => copyToClipboard(inputTelefone.value.replace(/\D/g, '').substring(2), '✅ Número copiado!'));
  btnCopyPhoneFull.addEventListener('click', () => copyToClipboard(inputTelefone.value, '✅ Telefone copiado!'));
  btnCopyNome.addEventListener('click', () => copyToClipboard(inputNome.value, '✅ Nome copiado!'));
  btnCopyNascimento.addEventListener('click', () => copyToClipboard(inputNascimento.value, '✅ Data copiada!'));
  btnCopyCartao.addEventListener('click', () => copyToClipboard(inputCartaoObs.value.replace(/\s+/g, ''), '✅ Cartão copiado sem espaços!'));
  
  btnCopySacola.addEventListener('click', () => {
    if (!inputSacola.value && inputSacola.value !== '0') { showToast('⚠️ Digite o número da sacola!'); return; }
    const sacolaFormatada = String(inputSacola.value).padStart(6, '0');
    copyToClipboard(sacolaFormatada, `🛍️ Sacola ${sacolaFormatada} copiada!`);
  });

  // --- MÓDULO 4: PLACAR DO TURNO ---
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

  // --- MÓDULO 5: CALCULADORA DE METAS ---
  const inputAtendidos = document.getElementById('totalAtendidos');
  const inputJaTem = document.getElementById('jaTemCartao');
  const inputProposta = document.getElementById('fizeramProposta');
  const btnResetMetas = document.getElementById('btnResetMetas');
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

  // Lógica do botão Limpar Metas (NOVO)
  if (btnResetMetas) {
    btnResetMetas.addEventListener('click', () => {
      inputAtendidos.value = '';
      inputJaTem.value = '';
      inputProposta.value = '';
      calculateMetas();
      showToast('🧹 Calculadora de metas zerada!');
    });
  }

  inputAtendidos.addEventListener('input', calculateMetas);
  inputJaTem.addEventListener('input', calculateMetas);
  inputProposta.addEventListener('input', calculateMetas);

  // --- MÓDULO 6: CALCULADORA DE SANGRIA ---
  const inputSangriaShoe = document.getElementById('sangriaShoe');
  const inputSangriaCred = document.getElementById('sangriaCred');
  const btnConfirmSangria = document.getElementById('btnConfirmSangria');
  const btnLimparSangria = document.getElementById('btnLimparSangria');

  const sangriaValEnvelope = document.getElementById('sangriaValEnvelope');
  const txtEnvelope = document.getElementById('txtEnvelope');
  const txtCadernoLinha1 = document.getElementById('txtCadernoLinha1');
  const txtCadernoLinha2 = document.getElementById('txtCadernoLinha2');
  const sangriaSomaReal = document.getElementById('sangriaSomaReal');
  const sangriaTrocoSobrando = document.getElementById('sangriaTrocoSobrando');

  function calcularSangria() {
    const shoe = parseValorBR(inputSangriaShoe.value);
    const cred = parseValorBR(inputSangriaCred.value);

    const somaReal = shoe + cred;
    const valorEnvelope = Math.floor(somaReal);

    let shoeCaderno = Math.round(shoe);
    let credCaderno = valorEnvelope - shoeCaderno;

    if (credCaderno < 0) {
      credCaderno = 0;
      shoeCaderno = valorEnvelope;
    }

    const troco = formatarMoedaBR(somaReal - valorEnvelope);

    const nomeOperador = localStorage.getItem('shoebiz_operator_name') || 'Operador';
    const agora = new Date();
    const horaFormatada = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    if (sangriaValEnvelope) sangriaValEnvelope.textContent = valorEnvelope;
    if (txtEnvelope) txtEnvelope.textContent = `${valorEnvelope} (shoe/cred)`;

    if (txtCadernoLinha1) txtCadernoLinha1.textContent = `R$ ${shoeCaderno} - Shoe - ${nomeOperador} - ${horaFormatada}`;
    if (txtCadernoLinha2) txtCadernoLinha2.textContent = `R$ ${credCaderno} - Cred - ${nomeOperador} - ${horaFormatada}`;

    if (sangriaSomaReal) sangriaSomaReal.textContent = formatarMoedaBR(somaReal);
    if (sangriaTrocoSobrando) sangriaTrocoSobrando.textContent = troco;
  }

  if (btnConfirmSangria) {
    btnConfirmSangria.addEventListener('click', () => {
      calcularSangria();
      showToast('✅ Sangria calculada com sucesso!');
    });
  }

  if (btnLimparSangria) {
    btnLimparSangria.addEventListener('click', () => {
      inputSangriaShoe.value = ''; inputSangriaCred.value = '';
      sangriaValEnvelope.textContent = '0';
      txtEnvelope.textContent = '0 (shoe/cred)';
      txtCadernoLinha1.textContent = 'R$ 0 - Shoe - Operador - --:--';
      txtCadernoLinha2.textContent = 'R$ 0 - Cred - Operador - --:--';
      sangriaSomaReal.textContent = '0,00';
      sangriaTrocoSobrando.textContent = '0,00';
      showToast('🧹 Dados da sangria limpos!');
    });
  }

  // --- MÓDULO 7: FECHAMENTO DE CARRO FORTE ---
  const cfDataInicio = document.getElementById('cfDataInicio');
  const cfDataFim = document.getElementById('cfDataFim');
  const cfDataDia = document.getElementById('cfDataDia');
  const cfValShoe = document.getElementById('cfValShoe');
  const cfValCred = document.getElementById('cfValCred');
  const btnAddDiaCF = document.getElementById('btnAddDiaCF');
  const btnLimparCarroForte = document.getElementById('btnLimparCarroForte');
  const cfTbodyList = document.getElementById('cfTbodyList');

  const cfTotalShoeDisplay = document.getElementById('cfTotalShoeDisplay');
  const cfTotalCredDisplay = document.getElementById('cfTotalCredDisplay');
  const cfTotalGeralDisplay = document.getElementById('cfTotalGeralDisplay');

  const cfSisShoe = document.getElementById('cfSisShoe');
  const cfSisCred = document.getElementById('cfSisCred');
  const cfDiffStatus = document.getElementById('cfDiffStatus');
  const btnCopiarRelatorioCF = document.getElementById('btnCopiarRelatorioCF');

  let cfDiasList = JSON.parse(localStorage.getItem('shoebiz_carroforte_dias')) || [];
  let cfPeriodo = JSON.parse(localStorage.getItem('shoebiz_carroforte_periodo')) || { inicio: '', fim: '' };

  if (cfDataInicio) cfDataInicio.value = cfPeriodo.inicio || '';
  if (cfDataFim) cfDataFim.value = cfPeriodo.fim || '';

  function salvarCFData() {
    localStorage.setItem('shoebiz_carroforte_dias', JSON.stringify(cfDiasList));
    localStorage.setItem('shoebiz_carroforte_periodo', JSON.stringify({
      inicio: cfDataInicio ? cfDataInicio.value.trim() : '',
      fim: cfDataFim ? cfDataFim.value.trim() : ''
    }));
  }

  function renderizarCarroForte() {
    if (!cfTbodyList) return;
    cfTbodyList.innerHTML = '';

    if (cfDiasList.length === 0) {
      cfTbodyList.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 15px;">Nenhum dia acumulado.</td></tr>`;
    } else {
      cfDiasList.forEach((item, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${item.data}</strong></td>
          <td>R$ ${formatarMoedaBR(item.shoe)}</td>
          <td>R$ ${formatarMoedaBR(item.cred)}</td>
          <td><button type="button" onclick="removerDiaCF(${index})" style="background:none; color:var(--danger); cursor:pointer;">🗑️</button></td>
        `;
        cfTbodyList.appendChild(tr);
      });
    }

    let totShoe = cfDiasList.reduce((acc, curr) => acc + curr.shoe, 0);
    let totCred = cfDiasList.reduce((acc, curr) => acc + curr.cred, 0);
    let totGeral = totShoe + totCred;

    if (cfTotalShoeDisplay) cfTotalShoeDisplay.textContent = `R$ ${formatarMoedaBR(totShoe)}`;
    if (cfTotalCredDisplay) cfTotalCredDisplay.textContent = `R$ ${formatarMoedaBR(totCred)}`;
    if (cfTotalGeralDisplay) cfTotalGeralDisplay.textContent = `R$ ${formatarMoedaBR(totGeral)}`;

    // Comparativo com Sistema
    const sisShoe = parseValorBR(cfSisShoe ? cfSisShoe.value : 0);
    const sisCred = parseValorBR(cfSisCred ? cfSisCred.value : 0);

    if (cfDiffStatus) {
      if (sisShoe > 0 || sisCred > 0) {
        const diffShoe = totShoe - sisShoe;
        const diffCred = totCred - sisCred;
        cfDiffStatus.innerHTML = `Status: <strong>Diferença Shoe: R$ ${formatarMoedaBR(diffShoe)} | Diferença Cred: R$ ${formatarMoedaBR(diffCred)}</strong>`;
      } else {
        cfDiffStatus.innerHTML = `Diferença / Status: <strong>Aguardando conferência...</strong>`;
      }
    }

    salvarCFData();
  }

  window.removerDiaCF = (index) => {
    cfDiasList.splice(index, 1);
    renderizarCarroForte();
    showToast('🗑️ Dia removido do extrato!');
  };

  if (btnAddDiaCF) {
    btnAddDiaCF.addEventListener('click', () => {
      const dataAtual = cfDataDia.value.trim();
      const shoe = parseValorBR(cfValShoe.value);
      const cred = parseValorBR(cfValCred.value);

      if (!dataAtual) { showToast('⚠️ Digite a data do lançamento!'); return; }
      if (shoe === 0 && cred === 0) { showToast('⚠️ Insira o valor de Shoe ou Cred!'); return; }

      cfDiasList.push({ data: dataAtual, shoe, cred });

      // Incrementar data automaticamente (+1 dia)
      const partes = dataAtual.split('/');
      if (partes.length === 2) {
        let dia = parseInt(partes[0], 10);
        let mes = parseInt(partes[1], 10);

        if (!isNaN(dia) && !isNaN(mes)) {
          const anoAtual = new Date().getFullYear();
          let dataObj = new Date(anoAtual, mes - 1, dia);
          dataObj.setDate(dataObj.getDate() + 1);

          const proximoDia = String(dataObj.getDate()).padStart(2, '0');
          const proximoMes = String(dataObj.getMonth() + 1).padStart(2, '0');
          cfDataDia.value = `${proximoDia}/${proximoMes}`;
        }
      }

      cfValShoe.value = ''; 
      cfValCred.value = '';
      renderizarCarroForte();
      showToast('✅ Dia adicionado ao Carro Forte!');
      cfValShoe.focus();
    });
  }

  [cfDataInicio, cfDataFim, cfSisShoe, cfSisCred].forEach(el => {
    if (el) el.addEventListener('input', renderizarCarroForte);
  });

  if (btnLimparCarroForte) {
    btnLimparCarroForte.addEventListener('click', () => {
      if (confirm('Deseja zerar todo o período acumulado do Carro Forte?')) {
        cfDiasList = [];
        if (cfDataInicio) cfDataInicio.value = '';
        if (cfDataFim) cfDataFim.value = '';
        if (cfSisShoe) cfSisShoe.value = '';
        if (cfSisCred) cfSisCred.value = '';
        renderizarCarroForte();
        showToast('🧹 Carro Forte zerado com sucesso!');
      }
    });
  }

  if (btnCopiarRelatorioCF) {
    btnCopiarRelatorioCF.addEventListener('click', () => {
      let totShoe = cfDiasList.reduce((acc, curr) => acc + curr.shoe, 0);
      let totCred = cfDiasList.reduce((acc, curr) => acc + curr.cred, 0);
      let totGeral = totShoe + totCred;

      const pInicio = cfDataInicio ? cfDataInicio.value : 'N/I';
      const pFim = cfDataFim ? cfDataFim.value : 'N/I';

      const relatorio = `🏦 FECHAMENTO DE CARRO FORTE
Período: ${pInicio} até ${pFim}

Total Shoebiz: R$ ${formatarMoedaBR(totShoe)}
Total Credsystem: R$ ${formatarMoedaBR(totCred)}
---------------------------
VALOR TOTAL RECOLHIDO: R$ ${formatarMoedaBR(totGeral)}`;

      copyToClipboard(relatorio, '📋 Relatório do Carro Forte copiado!');
    });
  }

  renderizarCarroForte();

  // --- MÓDULO 8: CHECKLIST DO OPERADOR ---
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
    if (!listaTarefas) return;
    listaTarefas.innerHTML = '';

    if (tarefas.length === 0) {
      listaTarefas.innerHTML = `<li style="justify-content: center; color: var(--text-muted); background: none; border: 1px dashed var(--border-color); padding: 15px;">Nenhuma tarefa pendente no momento.</li>`;
      return;
    }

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

  if (btnAddTarefa) {
    btnAddTarefa.addEventListener('click', () => {
      const texto = inputNovaTarefa.value.trim();
      if (texto === '') { showToast('⚠️ Digite o nome da tarefa!'); return; }
      tarefas.push({ texto, concluida: false });
      inputNovaTarefa.value = '';
      salvarERenderizarChecklist();
      showToast('✅ Tarefa adicionada!');
    });
  }

  if (inputNovaTarefa) {
    inputNovaTarefa.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') btnAddTarefa.click();
    });
  }

  if (btnLimparConcluidas) {
    btnLimparConcluidas.addEventListener('click', () => {
      tarefas = tarefas.filter(t => !t.concluida);
      salvarERenderizarChecklist();
      showToast('🧹 Concluídas removidas!');
    });
  }

  if (btnLimparTudoChecklist) {
    btnLimparTudoChecklist.addEventListener('click', () => {
      if (confirm('Deseja apagar TODAS as tarefas do checklist?')) {
        tarefas = [];
        salvarERenderizarChecklist();
        showToast('🔄 Checklist zerado!');
      }
    });
  }

  renderizarTarefas();
});
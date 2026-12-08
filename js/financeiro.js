document.addEventListener('DOMContentLoaded', () => {
// --- SANGRIA ---
  const inputSangriaShoe = document.getElementById('sangriaShoe');
  const inputSangriaCred = document.getElementById('sangriaCred');
  const inputSangriaEnvelope = document.getElementById('sangriaDinheiroEnvelope');
  const sangriaValEnvelope = document.getElementById('sangriaValEnvelope');
  const txtEnvelope = document.getElementById('txtEnvelope');
  const txtCadernoLinha1 = document.getElementById('txtCadernoLinha1');
  const txtCadernoLinha2 = document.getElementById('txtCadernoLinha2');
  const sangriaSomaReal = document.getElementById('sangriaSomaReal');
  const sangriaResumoEnvelope = document.getElementById('sangriaResumoEnvelope');
  const sangriaLabelDiferenca = document.getElementById('sangriaLabelDiferenca');

  function calcularSangria() {
    const shoe = parseValorBR(inputSangriaShoe.value);
    const cred = parseValorBR(inputSangriaCred.value);
    const somaReal = shoe + cred;

    // Verifica se o operador informou um valor específico em notas para o envelope
    const valorInformadoEnvelope = parseValorBR(inputSangriaEnvelope.value);
    const usarValorManual = inputSangriaEnvelope.value.trim() !== '' && valorInformadoEnvelope > 0;
    const valorEnvelope = usarValorManual ? Math.round(valorInformadoEnvelope) : Math.floor(somaReal);

    let shoeCaderno = 0;
    let credCaderno = 0;

    if (somaReal > 0) {
      if (usarValorManual) {
        // Distribui proporcionalmente entre Shoe e Cred para bater o valor exato das notas
        shoeCaderno = Math.round((shoe / somaReal) * valorEnvelope);
        credCaderno = valorEnvelope - shoeCaderno;
      } else {
        shoeCaderno = Math.round(shoe);
        credCaderno = valorEnvelope - shoeCaderno;
      }

      if (credCaderno < 0) {
        credCaderno = 0;
        shoeCaderno = valorEnvelope;
      }
    }

    const diferenca = somaReal - valorEnvelope;
    const nomeOperador = localStorage.getItem('shoebiz_operator_name') || 'Operador';
    const horaFormatada = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    sangriaValEnvelope.textContent = valorEnvelope;
    txtEnvelope.textContent = `${valorEnvelope} (shoe/cred)`;
    txtCadernoLinha1.textContent = `R$ ${shoeCaderno} - Shoe - ${nomeOperador} - ${horaFormatada}`;
    txtCadernoLinha2.textContent = `R$ ${credCaderno} - Cred - ${nomeOperador} - ${horaFormatada}`;

    sangriaSomaReal.textContent = formatarMoedaBR(somaReal);
    sangriaResumoEnvelope.textContent = formatarMoedaBR(valorEnvelope);

    if (diferenca >= 0) {
      sangriaLabelDiferenca.innerHTML = `Troco no caixa: <strong>R$ ${formatarMoedaBR(diferenca)}</strong>`;
    } else {
      sangriaLabelDiferenca.innerHTML = `Adiantado p/ fechar nota: <strong style="color: var(--brand-magenta);">+ R$ ${formatarMoedaBR(Math.abs(diferenca))}</strong>`;
    }
  }

  document.getElementById('btnConfirmSangria').addEventListener('click', () => {
    calcularSangria();
    showToast('✅ Sangria calculada com sucesso!');
  });

  // Fluxo rápido com Enter entre os campos
  inputSangriaShoe.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (inputSangriaCred.value.trim() === '') {
        inputSangriaCred.focus();
      } else {
        calcularSangria();
        showToast('✅ Sangria calculada!');
      }
    }
  });

  inputSangriaCred.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      calcularSangria();
      showToast('✅ Sangria calculada!');
    }
  });

  inputSangriaEnvelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      calcularSangria();
      showToast('✅ Sangria recalculada para o valor em notas!');
    }
  });

  document.getElementById('btnLimparSangria').addEventListener('click', () => {
    inputSangriaShoe.value = '';
    inputSangriaCred.value = '';
    inputSangriaEnvelope.value = '';
    sangriaValEnvelope.textContent = '0';
    txtEnvelope.textContent = '0 (shoe/cred)';
    txtCadernoLinha1.textContent = 'R$ 0 - Shoe - Operador - --:--';
    txtCadernoLinha2.textContent = 'R$ 0 - Cred - Operador - --:--';
    sangriaSomaReal.textContent = '0,00';
    sangriaResumoEnvelope.textContent = '0,00';
    sangriaLabelDiferenca.innerHTML = `Troco no caixa: <strong>R$ 0,00</strong>`;
    inputSangriaShoe.focus();
    showToast('🧹 Dados da sangria limpos!');
  });

  // --- CARRO FORTE ---
  const cfDataInicio = document.getElementById('cfDataInicio');
  const cfDataFim = document.getElementById('cfDataFim');
  const cfDataDia = document.getElementById('cfDataDia');
  const cfValShoe = document.getElementById('cfValShoe');
  const cfValCred = document.getElementById('cfValCred');
  const cfTbodyList = document.getElementById('cfTbodyList');
  const cfTotalShoeDisplay = document.getElementById('cfTotalShoeDisplay');
  const cfTotalCredDisplay = document.getElementById('cfTotalCredDisplay');
  const cfTotalGeralDisplay = document.getElementById('cfTotalGeralDisplay');
  const cfSisShoe = document.getElementById('cfSisShoe');
  const cfSisCred = document.getElementById('cfSisCred');
  const cfDiffStatus = document.getElementById('cfDiffStatus');

  let cfDiasList = JSON.parse(localStorage.getItem('shoebiz_carroforte_dias')) || [];
  let cfPeriodo = JSON.parse(localStorage.getItem('shoebiz_carroforte_periodo')) || { inicio: '', fim: '' };

  cfDataInicio.value = cfPeriodo.inicio || '';
  cfDataFim.value = cfPeriodo.fim || '';

  function salvarCFData() {
    localStorage.setItem('shoebiz_carroforte_dias', JSON.stringify(cfDiasList));
    localStorage.setItem('shoebiz_carroforte_periodo', JSON.stringify({
      inicio: cfDataInicio.value.trim(),
      fim: cfDataFim.value.trim()
    }));
  }

  function renderizarCarroForte() {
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

    const totShoe = cfDiasList.reduce((acc, curr) => acc + curr.shoe, 0);
    const totCred = cfDiasList.reduce((acc, curr) => acc + curr.cred, 0);
    const totGeral = totShoe + totCred;

    cfTotalShoeDisplay.textContent = `R$ ${formatarMoedaBR(totShoe)}`;
    cfTotalCredDisplay.textContent = `R$ ${formatarMoedaBR(totCred)}`;
    cfTotalGeralDisplay.textContent = `R$ ${formatarMoedaBR(totGeral)}`;

    const sisShoe = parseValorBR(cfSisShoe.value);
    const sisCred = parseValorBR(cfSisCred.value);

    if (sisShoe > 0 || sisCred > 0) {
      const diffShoe = totShoe - sisShoe;
      const diffCred = totCred - sisCred;
      cfDiffStatus.innerHTML = `Status: <strong>Diferença Shoe: R$ ${formatarMoedaBR(diffShoe)} | Diferença Cred: R$ ${formatarMoedaBR(diffCred)}</strong>`;
    } else {
      cfDiffStatus.innerHTML = `Diferença / Status: <strong>Aguardando conferência...</strong>`;
    }

    salvarCFData();
  }

  window.removerDiaCF = (index) => {
    cfDiasList.splice(index, 1);
    renderizarCarroForte();
    showToast('🗑️ Dia removido do extrato!');
  };

  document.getElementById('btnAddDiaCF').addEventListener('click', () => {
    const dataAtual = cfDataDia.value.trim();
    const shoe = parseValorBR(cfValShoe.value);
    const cred = parseValorBR(cfValCred.value);

    if (!dataAtual) return showToast('⚠️ Digite a data do lançamento!');
    if (shoe === 0 && cred === 0) return showToast('⚠️ Insira o valor de Shoe ou Cred!');

    cfDiasList.push({ data: dataAtual, shoe, cred });

    const partes = dataAtual.split('/');
    if (partes.length === 2) {
      const dia = parseInt(partes[0], 10);
      const mes = parseInt(partes[1], 10);
      if (!isNaN(dia) && !isNaN(mes)) {
        const dataObj = new Date(new Date().getFullYear(), mes - 1, dia);
        dataObj.setDate(dataObj.getDate() + 1);
        cfDataDia.value = `${String(dataObj.getDate()).padStart(2, '0')}/${String(dataObj.getMonth() + 1).padStart(2, '0')}`;
      }
    }

    cfValShoe.value = '';
    cfValCred.value = '';
    renderizarCarroForte();
    showToast('✅ Dia adicionado ao Carro Forte!');
    cfValShoe.focus();
  });

  [cfDataInicio, cfDataFim, cfSisShoe, cfSisCred].forEach(el => el.addEventListener('input', renderizarCarroForte));

  document.getElementById('btnLimparCarroForte').addEventListener('click', () => {
    if (confirm('Deseja zerar todo o período acumulado do Carro Forte?')) {
      cfDiasList = [];
      cfDataInicio.value = '';
      cfDataFim.value = '';
      cfSisShoe.value = '';
      cfSisCred.value = '';
      renderizarCarroForte();
      showToast('🧹 Carro Forte zerado com sucesso!');
    }
  });

  document.getElementById('btnCopiarRelatorioCF').addEventListener('click', () => {
    const totShoe = cfDiasList.reduce((acc, curr) => acc + curr.shoe, 0);
    const totCred = cfDiasList.reduce((acc, curr) => acc + curr.cred, 0);
    const totGeral = totShoe + totCred;
    const relatorio = `🏦 FECHAMENTO DE CARRO FORTE\nPeríodo: ${cfDataInicio.value || 'N/I'} até ${cfDataFim.value || 'N/I'}\n\nTotal Shoebiz: R$ ${formatarMoedaBR(totShoe)}\nTotal Credsystem: R$ ${formatarMoedaBR(totCred)}\n---------------------------\nVALOR TOTAL RECOLHIDO: R$ ${formatarMoedaBR(totGeral)}`;
    copyToClipboard(relatorio, '📋 Relatório do Carro Forte copiado!');
  });

  renderizarCarroForte();
});
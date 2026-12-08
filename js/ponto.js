document.addEventListener('DOMContentLoaded', () => {
  const inputKairos = document.getElementById('input-kairos');
  const btnExportarExcel = document.getElementById('btn-exportar-excel');
  const btnLimparPonto = document.getElementById('btn-limpar-ponto');
  const resumoPonto = document.getElementById('resumo-ponto');
  const filtrosPonto = document.getElementById('filtros-ponto');
  const buscaColaborador = document.getElementById('busca-colaborador');
  const filtroOcorrencia = document.getElementById('filtro-ocorrencia');
  const ocultarResolvidos = document.getElementById('ocultar-resolvidos');
  const listaPendencias = document.getElementById('lista-pendencias');

  let dadosPonto = JSON.parse(localStorage.getItem('shoebiz_ponto_kairos')) || {};
  let acordeoesAbertos = JSON.parse(localStorage.getItem('shoebiz_ponto_abertos')) || {};

  const OPCOES_MOTIVO = [
    '',
    'Falta',
    'Atestado',
    'Declaração de Horas',
    'Curso',
    'Banco de Horas',
    'Folga'
  ];

  function salvarDadosPonto() {
    localStorage.setItem('shoebiz_ponto_kairos', JSON.stringify(dadosPonto));
    localStorage.setItem('shoebiz_ponto_abertos', JSON.stringify(acordeoesAbertos));
  }

  function processarHtmlKairos(htmlString) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');
    const tables = doc.querySelectorAll('table');

    const pendenciasPorFunc = {};
    let funcionarioAtual = 'Desconhecido';
    const termosIgnorar = ['folga', 'férias', 'licença', 'afastamento', 'descanso semanal'];

    tables.forEach((table) => {
      const textoTabela = table.textContent || '';

      if (textoTabela.includes('Nome:')) {
        const matchNome = textoTabela.match(/Nome:\s*([^\n\r]+)/);
        if (matchNome) funcionarioAtual = matchNome[1].trim();
        return;
      }

      const rows = table.querySelectorAll('tr');
      if (rows.length === 0) return;

      const headers = Array.from(rows[0].querySelectorAll('td, th')).map(c => c.textContent.trim());

      if (headers.includes('Data Marcação') || headers.includes('Marcações')) {
        for (let i = 1; i < rows.length; i++) {
          const cols = Array.from(rows[i].querySelectorAll('td, th')).map(c => c.textContent.trim());

          if (cols.length < 3 || ['H.Trab', 'Data Marcação', 'Totais:', ''].includes(cols[0])) {
            continue;
          }

          const dataMarcacao = cols[0];
          const horarioPrevisto = cols[1];
          const marcacoes = cols[2];
          const justificativa = cols.length > 11 ? cols[11] : '';

          const batidasArray = marcacoes ? marcacoes.replace(/-/g, ' ').trim().split(/\s+/).filter(Boolean) : [];
          const numBatidas = batidasArray.length;

          // Verifica se é feriado (no Kairos costuma aparecer em Horário Previsto ou Justificativa)
          const isFeriado =
            horarioPrevisto.toLowerCase().includes('feriado') ||
            justificativa.toLowerCase().includes('feriado');

          if (isFeriado) {
            // Se não teve batida no feriado, o sistema já contabiliza automático -> ignora
            if (numBatidas === 0) continue;

            // Se teve batida no feriado, precisa conferir/lançar horário de almoço
            if (!pendenciasPorFunc[funcionarioAtual]) pendenciasPorFunc[funcionarioAtual] = [];
            pendenciasPorFunc[funcionarioAtual].push({
              data: dataMarcacao,
              horarioPrevisto,
              ocorrencia: `Feriado Trabalhado (${numBatidas} batida${numBatidas > 1 ? 's' : ''})`,
              tipoBadge: 'badge-feriado',
              acaoRecomendada: 'Adicionar / Conferir Horário de Almoço',
              marcacoesFeitas: marcacoes,
              motivo: '',
              observacao: '',
              resolvido: false
            });
            continue;
          }

          // Ignora folgas, férias, licenças ou dias já justificados
          const deveIgnorar =
            justificativa !== '' ||
            termosIgnorar.some(t => horarioPrevisto.toLowerCase().includes(t));

          if (deveIgnorar) continue;

          const isDomingo = dataMarcacao.toLowerCase().includes('dom');
          let item = null;

          if (isDomingo && numBatidas === 0) {
            item = {
              data: dataMarcacao,
              horarioPrevisto,
              ocorrencia: 'Sem Registro no Domingo',
              tipoBadge: 'badge-domingo',
              acaoRecomendada: 'Lançar Folga / DSR',
              marcacoesFeitas: '-',
              motivo: '',
              observacao: '',
              resolvido: false
            };
          } else if (!isDomingo && numBatidas === 0) {
            item = {
              data: dataMarcacao,
              horarioPrevisto,
              ocorrencia: 'Dia Útil sem Ponto',
              tipoBadge: 'badge-falta',
              acaoRecomendada: 'Ajustar Ponto ou Justificar',
              marcacoesFeitas: '-',
              motivo: '',
              observacao: '',
              resolvido: false
            };
          } else if (numBatidas % 2 !== 0) {
            item = {
              data: dataMarcacao,
              horarioPrevisto,
              ocorrencia: `Marcação Incompleta (${numBatidas} batida${numBatidas > 1 ? 's' : ''})`,
              tipoBadge: 'badge-impar',
              acaoRecomendada: 'Inserir batida faltante',
              marcacoesFeitas: marcacoes,
              motivo: '',
              observacao: '',
              resolvido: false
            };
          }

          if (item) {
            if (!pendenciasPorFunc[funcionarioAtual]) {
              pendenciasPorFunc[funcionarioAtual] = [];
            }
            pendenciasPorFunc[funcionarioAtual].push(item);
          }
        }
      }
    });

    return pendenciasPorFunc;
  }

  function atualizarKPIs() {
    const colaboradores = Object.keys(dadosPonto);
    let totalGeral = 0;
    let totalAindaPendentes = 0;

    colaboradores.forEach((func) => {
      totalGeral += dadosPonto[func].length;
      totalAindaPendentes += dadosPonto[func].filter(p => !p.resolvido).length;
    });

    document.getElementById('kpi-colaboradores').textContent = colaboradores.length;
    document.getElementById('kpi-total').textContent = totalGeral;
    document.getElementById('kpi-pendentes').textContent = totalAindaPendentes;
  }

  function renderizarPonto() {
    const colaboradores = Object.keys(dadosPonto);

    if (colaboradores.length === 0) {
      resumoPonto.style.display = 'none';
      filtrosPonto.style.display = 'none';
      btnLimparPonto.style.display = 'none';
      btnExportarExcel.disabled = true;
      listaPendencias.innerHTML = `<div class="estado-vazio-ponto">Nenhum relatório carregado. Clique em <strong>"Importar Relatório (.xls)"</strong> acima para começar.</div>`;
      return;
    }

    resumoPonto.style.display = 'grid';
    filtrosPonto.style.display = 'flex';
    btnLimparPonto.style.display = 'inline-block';
    btnExportarExcel.disabled = false;

    const termoBusca = buscaColaborador.value.toLowerCase();
    const filtroTipo = filtroOcorrencia.value;
    const esconderFeitos = ocultarResolvidos.checked;

    listaPendencias.innerHTML = '';

    colaboradores.forEach((func) => {
      const todosDoFunc = dadosPonto[func];
      const pendentesDoFunc = todosDoFunc.filter(p => !p.resolvido).length;
      const tudoConcluido = pendentesDoFunc === 0;

      const filtrados = todosDoFunc
        .map((p, idxOriginal) => ({ ...p, idxOriginal }))
        .filter((p) => {
          const bateNome = func.toLowerCase().includes(termoBusca);
          const bateTipo = filtroTipo === 'TODAS' || p.ocorrencia.includes(filtroTipo);
          const bateStatus = !esconderFeitos || !p.resolvido;
          return bateNome && bateTipo && bateStatus;
        });

      if (filtrados.length === 0) return;

      const funcSafe = func.replace(/'/g, "\\'");
      const estaAberto = Boolean(acordeoesAbertos[func]);

      const linhasHtml = filtrados.map((p) => {
        const optionsHtml = OPCOES_MOTIVO.map(op => `
          <option value="${op}" ${p.motivo === op ? 'selected' : ''}>${op || 'Selecione...'}</option>
        `).join('');

        return `
          <tr class="${p.resolvido ? 'linha-resolvida' : ''}">
            <td style="text-align: center; width: 48px;">
              <input type="checkbox" ${p.resolvido ? 'checked' : ''} onchange="togglePendenciaPonto('${funcSafe}', ${p.idxOriginal})">
            </td>
            <td style="white-space: nowrap;"><strong>${p.data}</strong></td>
            <td style="white-space: nowrap;">${p.horarioPrevisto}</td>
            <td><span class="badge-ocorrencia ${p.tipoBadge}">${p.ocorrencia}</span></td>
            <td>${p.acaoRecomendada}</td>
            <td><code>${p.marcacoesFeitas}</code></td>
            <td>
              <select class="select-motivo" onchange="atualizarMotivoPonto('${funcSafe}', ${p.idxOriginal}, this.value)">
                ${optionsHtml}
              </select>
            </td>
            <td>
              <input type="text" class="input-obs" placeholder="Breve observação..." value="${(p.observacao || '').replace(/"/g, '"')}" oninput="atualizarObsPonto('${funcSafe}', ${p.idxOriginal}, this.value)">
            </td>
          </tr>
        `;
      }).join('');

      const acordeao = document.createElement('div');
      acordeao.className = `acordeao-colaborador ${estaAberto ? 'aberto' : ''}`;
      acordeao.innerHTML = `
        <div class="acordeao-header ${tudoConcluido ? 'tudo-concluido' : ''}" onclick="toggleAcordeaoPonto('${funcSafe}')">
          <div class="acordeao-titulo">
            <span class="acordeao-seta">▶</span>
            <span>👤 <strong>${func}</strong></span>
          </div>
          <div class="acordeao-badges">
            <span class="badge-count">${tudoConcluido ? '✅ Tudo concluído' : `${pendentesDoFunc} pendente(s) de ${todosDoFunc.length}`}</span>
          </div>
        </div>
        <div class="acordeao-body">
          <table class="tabela-ponto">
            <thead>
              <tr>
                <th style="text-align: center;">Feito</th>
                <th>Data</th>
                <th>Horário Previsto</th>
                <th>Ocorrência</th>
                <th>Ação Recomendada</th>
                <th>Marcações</th>
                <th>Motivo</th>
                <th>Observação</th>
              </tr>
            </thead>
            <tbody>${linhasHtml}</tbody>
          </table>
        </div>
      `;
      listaPendencias.appendChild(acordeao);
    });

    if (listaPendencias.innerHTML === '') {
      listaPendencias.innerHTML = `<div class="estado-vazio-ponto">Nenhuma pendência encontrada para os filtros selecionados.</div>`;
    }

    atualizarKPIs();
  }

  // Funções Globais dos Eventos na Tabela e Acordeão
  window.toggleAcordeaoPonto = (func) => {
    acordeoesAbertos[func] = !acordeoesAbertos[func];
    salvarDadosPonto();
    renderizarPonto();
  };

  window.togglePendenciaPonto = (func, idx) => {
    if (dadosPonto[func] && dadosPonto[func][idx]) {
      dadosPonto[func][idx].resolvido = !dadosPonto[func][idx].resolvido;
      salvarDadosPonto();
      renderizarPonto();
    }
  };

  window.atualizarMotivoPonto = (func, idx, valor) => {
    if (dadosPonto[func] && dadosPonto[func][idx]) {
      dadosPonto[func][idx].motivo = valor;
      salvarDadosPonto();
    }
  };

  window.atualizarObsPonto = (func, idx, valor) => {
    if (dadosPonto[func] && dadosPonto[func][idx]) {
      dadosPonto[func][idx].observacao = valor;
      salvarDadosPonto();
    }
  };

  // Botões Abrir Todos / Fechar Todos
  document.getElementById('btn-expandir-todos').addEventListener('click', () => {
    Object.keys(dadosPonto).forEach(func => acordeoesAbertos[func] = true);
    salvarDadosPonto();
    renderizarPonto();
  });

  document.getElementById('btn-recolher-todos').addEventListener('click', () => {
    Object.keys(dadosPonto).forEach(func => acordeoesAbertos[func] = false);
    salvarDadosPonto();
    renderizarPonto();
  });

  // Upload do arquivo Kairos
  inputKairos.addEventListener('change', (e) => {
    const arquivo = e.target.files[0];
    if (!arquivo) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const resultado = processarHtmlKairos(event.target.result);
      const nomes = Object.keys(resultado);

      if (nomes.length === 0) {
        showToast('⚠️ Nenhuma pendência encontrada neste arquivo.');
        return;
      }

      dadosPonto = resultado;
      // Abre o primeiro acordeão automaticamente para facilitar a visualização
      acordeoesAbertos = {};
      acordeoesAbertos[nomes[0]] = true;

      salvarDadosPonto();
      renderizarPonto();
      showToast(`✅ Relatório importado! ${nomes.length} colaborador(es) com pendências.`);
    };
    reader.readAsText(arquivo, 'ISO-8859-1');
    inputKairos.value = '';
  });

  [buscaColaborador, filtroOcorrencia, ocultarResolvidos].forEach(el => {
    el.addEventListener('input', renderizarPonto);
    el.addEventListener('change', renderizarPonto);
  });

  btnLimparPonto.addEventListener('click', () => {
    if (confirm('Deseja limpar todos os dados importados do ponto?')) {
      dadosPonto = {};
      acordeoesAbertos = {};
      salvarDadosPonto();
      renderizarPonto();
      showToast('🗑️ Dados do ponto limpos!');
    }
  });

  // Exportação da Planilha Visual com Motivos, Observações e Status
  btnExportarExcel.addEventListener('click', () => {
    if (typeof XLSX === 'undefined') {
      return showToast('❌ Biblioteca Excel não carregada. Verifique a internet.');
    }

    const linhasExcel = [];
    const merges = [];
    let linhaAtual = 0;

    // Cabeçalho Geral do Relatório
    const dataHoje = new Date().toLocaleDateString('pt-BR');
    linhasExcel.push([`RELATÓRIO DE PENDÊNCIAS E AJUSTES DE PONTO - KAIROS (${dataHoje})`]);
    merges.push({ s: { r: linhaAtual, c: 0 }, e: { r: linhaAtual, c: 7 } });
    linhaAtual++;

    linhasExcel.push([]);
    linhaAtual++;

    Object.entries(dadosPonto).forEach(([func, lista]) => {
      const concluidas = lista.filter(p => p.resolvido).length;

      // Título do Colaborador (mesclado nas 8 colunas)
      linhasExcel.push([`👤 COLABORADOR: ${func.toUpperCase()}  |  Total: ${lista.length}  |  Concluídas: ${concluidas}  |  Pendentes: ${lista.length - concluidas}`]);
      merges.push({ s: { r: linhaAtual, c: 0 }, e: { r: linhaAtual, c: 7 } });
      linhaAtual++;

      // Cabeçalho das colunas do colaborador
      linhasExcel.push([
        'Data',
        'Horário Previsto',
        'Ocorrência Detectada',
        'Ação Recomendada',
        'Marcações Feitas',
        'Motivo Selecionado',
        'Observação',
        'Status'
      ]);
      linhaAtual++;

      // Linhas de ocorrências com todas as alterações feitas
      lista.forEach((p) => {
        linhasExcel.push([
          p.data,
          p.horarioPrevisto,
          p.ocorrencia,
          p.acaoRecomendada,
          p.marcacoesFeitas,
          p.motivo || '-',
          p.observacao || '-',
          p.resolvido ? '✅ Concluído' : '⏳ Pendente'
        ]);
        linhaAtual++;
      });

      // Linha em branco separando o próximo colaborador
      linhasExcel.push([]);
      linhaAtual++;
    });

    const ws = XLSX.utils.aoa_to_sheet(linhasExcel);
    ws['!merges'] = merges;
    ws['!cols'] = [
      { wch: 16 }, // Data
      { wch: 28 }, // Horário Previsto
      { wch: 30 }, // Ocorrência
      { wch: 34 }, // Ação Recomendada
      { wch: 22 }, // Marcações
      { wch: 22 }, // Motivo
      { wch: 34 }, // Observação
      { wch: 15 }  // Status
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Pendências Ponto');
    XLSX.writeFile(wb, `pendencias_ponto_shoebiz_${dataHoje.replace(/\//g, '-')}.xlsx`);
    showToast('📥 Planilha gerada com motivos e observações!');
  });

  renderizarPonto();
});
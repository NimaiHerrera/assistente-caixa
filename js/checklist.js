document.addEventListener('DOMContentLoaded', () => {
  const inputNovaTarefa = document.getElementById('inputNovaTarefa');
  const btnAddTarefa = document.getElementById('btnAddTarefa');
  const listaTarefas = document.getElementById('listaTarefas');
  let tarefas = JSON.parse(localStorage.getItem('shoebiz_checklist')) || [];

  function salvarERenderizarChecklist() {
    localStorage.setItem('shoebiz_checklist', JSON.stringify(tarefas));
    renderizarTarefas();
  }

  function renderizarTarefas() {
    if (!listaTarefas) return;
    listaTarefas.innerHTML = '';

    if (tarefas.length === 0) {
      listaTarefas.innerHTML = `<li style="justify-content: center; color: var(--text-muted); background: none; border: 1px dashed var(--border-color); padding: 15px; list-style: none; border-radius: 8px;">Nenhuma tarefa pendente no momento.</li>`;
      return;
    }

    const ordenadas = tarefas
      .map((t, idx) => ({ ...t, indexOriginal: idx }))
      .sort((a, b) => Number(a.concluida) - Number(b.concluida));

    ordenadas.forEach((tarefa) => {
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
    if (!texto) return showToast('⚠️ Digite o nome da tarefa!');
    tarefas.push({ texto, concluida: false });
    inputNovaTarefa.value = '';
    salvarERenderizarChecklist();
    showToast('✅ Tarefa adicionada!');
  });

  inputNovaTarefa.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') btnAddTarefa.click();
  });

  document.getElementById('btnLimparConcluidas').addEventListener('click', () => {
    tarefas = tarefas.filter(t => !t.concluida);
    salvarERenderizarChecklist();
    showToast('🧹 Concluídas removidas!');
  });

  document.getElementById('btnLimparTudoChecklist').addEventListener('click', () => {
    if (confirm('Deseja apagar TODAS as tarefas do checklist?')) {
      tarefas = [];
      salvarERenderizarChecklist();
      showToast('🔄 Checklist zerado!');
    }
  });

  renderizarTarefas();
});
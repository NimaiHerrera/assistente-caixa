// --- NAVEGAÇÃO POR ABAS ---
function mudarAba(abaId, botaoClicado) {
    document.querySelectorAll('.tab-content').forEach(aba => aba.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    document.getElementById('aba-' + abaId).classList.add('active');
    botaoClicado.classList.add('active');

    if (abaId === 'calculadora') {
        calcularEngajamento();
    }
}

// --- MÁSCARAS EM TEMPO REAL ---
document.getElementById('cpf').addEventListener('input', function(e) {
    let v = e.target.value.replace(/\D/g, '');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    e.target.value = v;
});

document.getElementById('telefone').addEventListener('input', function(e) {
    let v = e.target.value.replace(/\D/g, '');
    v = v.replace(/^(\d{2})(\d)/g, '($1) $2');
    v = v.replace(/(\d{5})(\d)/, '$1-$2');
    e.target.value = v;
});

document.getElementById('cartao').addEventListener('input', function(e) {
    let v = e.target.value.replace(/\D/g, '');
    v = v.replace(/(\d{4})(?=\d)/g, '$1 ');
    e.target.value = v;
});

// --- FUNÇÕES DE CÓPIA PARA TELEFONE ---
function copiarDDD(idCampo, botao) {
    const input = document.getElementById(idCampo);
    const apenasNumeros = input.value.replace(/\D/g, '');
    const ddd = apenasNumeros.substring(0, 2);
    executarCopia(ddd, botao);
}

function copiarNumeroTel(idCampo, botao) {
    const input = document.getElementById(idCampo);
    const apenasNumeros = input.value.replace(/\D/g, '');
    const numero = apenasNumeros.substring(2); 
    executarCopia(numero, botao);
}

// --- FUNÇÕES GERAIS DE CÓPIA ---
function copiarLimpo(idCampo, botao) {
    const input = document.getElementById(idCampo);
    const valorLimpo = input.value.replace(/\D/g, ''); 
    executarCopia(valorLimpo, botao);
}

function copiarTexto(idCampo, botao) {
    const input = document.getElementById(idCampo);
    executarCopia(input.value, botao);
}

function executarCopia(texto, botao) {
    if (!texto) return;
    
    navigator.clipboard.writeText(texto).then(() => {
        const textoOriginal = botao.innerText;
        botao.innerText = 'Copiado!';
        botao.classList.add('copied');
        
        setTimeout(() => {
            botao.innerText = textoOriginal;
            botao.classList.remove('copied');
        }, 1200);
    }).catch(err => {
        console.error('Erro ao copiar: ', err);
    });
}

// --- CONTADOR DE PROPOSTAS (SALVO NO BROWSER) ---
let aceitas = 0;
let recusadas = 0;

function carregarContador() {
    aceitas = parseInt(localStorage.getItem('shoebiz_aceitas')) || 0;
    recusadas = parseInt(localStorage.getItem('shoebiz_recusadas')) || 0;
    atualizarTelaContador();
}

function registrarProposta(tipo, valor = 1) {
    if (tipo === 'aceita') {
        aceitas = Math.max(0, aceitas + valor);
        localStorage.setItem('shoebiz_aceitas', aceitas);
    } else if (tipo === 'recusada') {
        recusadas = Math.max(0, recusadas + valor);
        localStorage.setItem('shoebiz_recusadas', recusadas);
    }
    atualizarTelaContador();
}

function atualizarTelaContador() {
    document.getElementById('countAceitas').innerText = aceitas;
    document.getElementById('countRecusadas').innerText = recusadas;
}

function zerarContador() {
    if(confirm("Deseja zerar a contagem de propostas de cartão desse turno?")) {
        aceitas = 0;
        recusadas = 0;
        localStorage.setItem('shoebiz_aceitas', 0);
        localStorage.setItem('shoebiz_recusadas', 0);
        atualizarTelaContador();
    }
}

// --- LIMPAR TELA DE CAIXA ---
function limparFormulario() {
    document.getElementById('caixaForm').reset();
    document.getElementById('nome').focus();
}

// ==========================================
// --- LÓGICA DA CALCULADORA DE ENGAJAMENTO ---
// ==========================================

function calcularEngajamento() {
    const totais = parseInt(document.getElementById('calcTotais').value) || 0;
    const comCartao = parseInt(document.getElementById('calcComCartao').value) || 0;
    const propostas = parseInt(document.getElementById('calcPropostas').value) || 0;

    // Fórmula 1: Clientes sem cartão (Público Elegível)
    const elegiveis = Math.max(0, totais - comCartao);
    document.getElementById('resElegiveis').innerText = `${elegiveis} cliente${elegiveis !== 1 ? 's' : ''}`;

    // Fórmula 2: Porcentagem de Engajamento
    let porcentagem = 0;
    if (elegiveis > 0) {
        porcentagem = Math.round((propostas / elegiveis) * 100);
    }

    if (porcentagem > 100) porcentagem = 100;

    const resPorcentagem = document.getElementById('resPorcentagem');
    const resBarra = document.getElementById('resBarra');
    const resFeedback = document.getElementById('resFeedback');
    const boxResultado = document.getElementById('boxResultado');

    resPorcentagem.innerText = `${porcentagem}%`;
    resBarra.style.width = `${porcentagem}%`;

    // Atualizado: Verde a partir de 60%!
    if (totais === 0) {
        resPorcentagem.style.color = 'var(--text-muted)';
        resBarra.style.backgroundColor = 'var(--text-muted)';
        boxResultado.style.borderColor = 'var(--border-color)';
        resFeedback.innerText = 'Preencha os dados acima para calcular sua performance.';
    } else if (porcentagem >= 60) {
        resPorcentagem.style.color = 'var(--success-color)';
        resBarra.style.backgroundColor = 'var(--success-color)';
        boxResultado.style.borderColor = 'var(--success-color)';
        resFeedback.innerText = '🔥 Excelente! Você aproveitou quase todas as oportunidades de venda!';
    } else if (porcentagem >= 40) {
        resPorcentagem.style.color = 'var(--warning-color)';
        resBarra.style.backgroundColor = 'var(--warning-color)';
        boxResultado.style.borderColor = 'var(--warning-color)';
        resFeedback.innerText = '👍 Bom engajamento, mas ainda dá para oferecer para mais clientes!';
    } else {
        resPorcentagem.style.color = 'var(--danger-color)';
        resBarra.style.backgroundColor = 'var(--danger-color)';
        boxResultado.style.borderColor = 'var(--danger-color)';
        resFeedback.innerText = '⚠️ Atenção! Muitos clientes saindo da loja sem receber a proposta do cartão.';
    }
}

document.getElementById('calcTotais').addEventListener('input', calcularEngajamento);
document.getElementById('calcComCartao').addEventListener('input', calcularEngajamento);
document.getElementById('calcPropostas').addEventListener('input', calcularEngajamento);

window.onload = function() {
    carregarContador();
};
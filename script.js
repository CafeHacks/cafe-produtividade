/* ========= Utilidades ========= */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function show(el){ el.classList.remove('hidden'); }
function hide(el){ el.classList.add('hidden'); }
function format2(n){ return (Math.round(n*100)/100).toFixed(2); }

/* ========= Lógica da Calculadora ========= */
const variedadeSel = $('#variedade');
const outraWrap = $('#outra-wrap');
const outraNome = $('#outra-nome');
const fatorOutra = $('#fator-outra');

const faseRadios = $$('input[name="fase"]');
const preColheita = $('#pre-colheita');
const posColheita = $('#pos-colheita');

const modoAvancado = $('#modo-avancado');
const avancadoWrap = $('#avancado');
const umidade = $('#umidade');
const processamento = $('#processamento');

const espLinha = $('#esp-linha');
const espPlanta = $('#esp-planta');
const litrosPlanta = $('#litros-planta');
const numPlantas = $('#num-plantas');

const sacasTotal = $('#sacas-total');
const area = $('#area');

const btnCalcular = $('#btn-calcular');
const btnExportar = $('#btn-exportar');
const resultadoBox = $('#resultado');
const dicasBox = $('#dicas');

function getFatorBase(){
  const v = variedadeSel.value;
  if (v === 'arabica') return 480;
  if (v === 'conilon') return 370;
  // outra
  const fo = parseFloat(fatorOutra.value);
  return isFinite(fo) && fo>0 ? fo : 480;
}

function adjustFatorByAdvanced(base){
  if (!modoAvancado.checked) return base;
  const um = parseFloat(umidade.value);
  const proc = parseFloat(processamento.value);
  if (!isFinite(um) || !isFinite(proc) || um<0 || um>100 || proc<0 || proc>100) return base;
  // Ajuste: fator *= (1 + (umidade - 12)/100) * (proc/50)
  return base * (1 + (um - 12)/100) * (proc/50);
}

function calcPre(){
  const eL = parseFloat(espLinha.value);
  const eP = parseFloat(espPlanta.value);
  const lp = parseFloat(litrosPlanta.value);
  const np = parseInt(numPlantas.value,10);

  if (!(isFinite(eL) && eL>0) || !(isFinite(eP) && eP>0)){
    throw new Error('Informe espaçamentos válidos (m).');
  }
  if (!(isFinite(lp) && lp>=0)){
    throw new Error('Informe os litros por planta (amostra).');
  }
  const nPlants = isFinite(np)&&np>0 ? np : 1;

  const plantasHa = 10000 / (eL * eP);
  const litrosHa = (lp) * plantasHa; // se lp já é média por planta
  let fator = getFatorBase();
  fator = adjustFatorByAdvanced(fator);
  const sacasHa = litrosHa / fator;

  return { plantasHa, litrosHa, sacasHa, fatorAjustado: fator };
}

function calcPos(){
  const st = parseFloat(sacasTotal.value);
  const ar = parseFloat(area.value);
  if (!(isFinite(st) && st>=0)) throw new Error('Informe o total de sacas processadas.');
  if (!(isFinite(ar) && ar>0)) throw new Error('Informe a área plantada (ha).');
  const sacasHa = st / ar;
  return { sacasHa };
}

function tipsByResult(sacasHa){
  const v = variedadeSel.value;
  let msg='';
  if (v==='arabica'){
    if (sacasHa < 25) msg = 'Produtividade baixa — verifique nutrição, irrigação e controle de pragas (Embrapa).';
    else if (sacasHa <= 45) msg = 'Na média para Arábica. Avalie práticas para incremento (poda, irrigação suplementar, adubação).';
    else msg = 'Acima da média — mantenha boas práticas e monitore bianualidade.';
  }else if (v==='conilon'){
    if (sacasHa < 40) msg = 'Produtividade baixa para Conilon — revise manejo hídrico e nutricional.';
    else if (sacasHa <= 120) msg = 'Na faixa típica de Conilon/Robusta (40–120 sc/ha).';
    else msg = 'Produtividade muito alta — registre o manejo e padrões de clima para replicar.';
  }else{
    if (sacasHa < 30) msg = 'Produtividade aparentemente baixa — avalie irrigação, nutrição e sanidade.';
    else msg = 'Resultado dentro ou acima do esperado para muitas cultivares.';
  }
  return msg;
}

// Alterna variedade "Outra"
variedadeSel.addEventListener('change', ()=>{
  if (variedadeSel.value==='outra') show(outraWrap); else hide(outraWrap);
});

// Alterna fase
faseRadios.forEach(r=>r.addEventListener('change', ()=>{
  const fase = document.querySelector('input[name="fase"]:checked').value;
  if (fase==='pre'){ show(preColheita); hide(posColheita); }
  else { hide(preColheita); show(posColheita); }
}));

// Modo avançado
modoAvancado.addEventListener('change', ()=>{
  if (modoAvancado.checked) show(avancadoWrap); else hide(avancadoWrap);
});

$('#btn-calcular').addEventListener('click', ()=>{
  try{
    const fase = document.querySelector('input[name="fase"]:checked').value;
    let out = null;
    if (fase==='pre'){
      out = calcPre();
      resultadoBox.innerHTML = `
        <p><strong>Resultado:</strong> ${out.sacasHa.toFixed(2)} sacas por hectare</p>
        <p><strong>Detalhamento:</strong></p>
        <p>Plantas/ha: ${out.plantasHa.toFixed(2)}</p>
        <p>Litros/ha: ${out.litrosHa.toFixed(2)}</p>
        <p>Fator de rendimento (ajustado): ${out.fatorAjustado.toFixed(2)} L/saca</p>
      `;
      const tip = tipsByResult(out.sacasHa);
      $('#dicas').innerHTML = `<p>${tip}</p>`;
    }else{
      out = calcPos();
      resultadoBox.innerHTML = `
        <p><strong>Resultado:</strong> ${out.sacasHa.toFixed(2)} sacas por hectare</p>
        <p><strong>Detalhamento:</strong></p>
        <p>Sacas totais: ${parseFloat(sacasTotal.value||0).toFixed(2)}</p>
        <p>Área (ha): ${parseFloat(area.value||0).toFixed(2)}</p>
      `;
      const tip = tipsByResult(out.sacasHa);
      $('#dicas').innerHTML = `<p>${tip}</p>`;
    }
  }catch(err){
    alert(err.message||'Erro ao calcular. Verifique os campos.');
  }
});

// Exportar PDF
$('#btn-exportar').addEventListener('click', async ()=>{
  try{
    const { jsPDF } = window.jspdf || {};
    if (!jsPDF){
      alert('Biblioteca jsPDF não carregada.');
      return;
    }
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 40;
    let y = margin;

    const title = 'Calculadora de Produtividade do Café — Relatório';
    doc.setFont('helvetica','bold'); doc.setFontSize(14);
    doc.text(title, margin, y); y+=20;

    const dt = new Date().toLocaleString('pt-BR');
    doc.setFont('helvetica','normal'); doc.setFontSize(11);
    doc.text('Data: ' + dt, margin, y); y+=16;

    // Entradas
    const fase = document.querySelector('input[name="fase"]:checked').value;
    const varLabel = (function(v){
      if (v==='arabica') return 'Arábica';
      if (v==='conilon') return 'Conilon/Robusta';
      if (v==='outra') return 'Outra: ' + (document.querySelector('#outra-nome').value||'-');
      return v;
    })(document.querySelector('#variedade').value);

    doc.setFont('helvetica','bold'); doc.text('Entradas:', margin, y); y+=16;
    doc.setFont('helvetica','normal');
    if (fase==='pre'){
      const base = [
        `Fase: Pré-colheita (Estimativa)`,
        `Variedade: ${varLabel}`,
        `Espaçamento linhas (m): ${document.querySelector('#esp-linha').value}`,
        `Espaçamento plantas (m): ${document.querySelector('#esp-planta').value}`,
        `Litros/planta (amostra): ${document.querySelector('#litros-planta').value}`,
        `Plantas amostradas: ${document.querySelector('#num-plantas').value}`,
        `Avançado: ${document.querySelector('#modo-avancado').checked ? 'Sim' : 'Não'}`,
      ];
      if (document.querySelector('#modo-avancado').checked){
        base.push(`% umidade: ${document.querySelector('#umidade').value}`);
        base.push(`% rendimento processamento: ${document.querySelector('#processamento').value}`);
      }
      const lines = doc.splitTextToSize(base.join('\n'), 515);
      doc.text(lines, margin, y); y+= lines.length*14 + 6;
    }else{
      const base = [
        `Fase: Pós-colheita (Cálculo exato)`,
        `Variedade: ${varLabel}`,
        `Sacas processadas (total): ${document.querySelector('#sacas-total').value}`,
        `Área (ha): ${document.querySelector('#area').value}`
      ];
      const lines = doc.splitTextToSize(base.join('\n'), 515);
      doc.text(lines, margin, y); y+= lines.length*14 + 6;
    }

    // Resultado (recalcula para garantir consistência)
    doc.setFont('helvetica','bold'); doc.text('Resultado:', margin, y); y+=16;
    doc.setFont('helvetica','normal');
    let resultText = '';
    try{
      if (fase==='pre'){
        const out = calcPre();
        resultText = [
          `Sacas por hectare: ${out.sacasHa.toFixed(2)}`,
          `Plantas/ha: ${out.plantasHa.toFixed(2)}`,
          `Litros/ha: ${out.litrosHa.toFixed(2)}`,
          `Fator de rendimento (ajustado) L/saca: ${out.fatorAjustado.toFixed(2)}`
        ].join('\\n');
      }else{
        const out = calcPos();
        resultText = [
          `Sacas por hectare: ${out.sacasHa.toFixed(2)}`,
          `Sacas totais: ${parseFloat(document.querySelector('#sacas-total').value||0).toFixed(2)}`,
          `Área (ha): ${parseFloat(document.querySelector('#area').value||0).toFixed(2)}`
        ].join('\\n');
      }
    }catch(err){
      resultText = 'Não foi possível calcular — verifique os campos.';
    }
    const resLines = doc.splitTextToSize(resultText, 515);
    doc.text(resLines, margin, y); y+= resLines.length*14 + 6;

    // Dicas
    doc.setFont('helvetica','bold'); doc.text('Dicas:', margin, y); y+=16;
    doc.setFont('helvetica','normal');
    let dicaTxt = '';
    try{
      const sac = (fase==='pre' ? calcPre().sacasHa : calcPos().sacasHa);
      dicaTxt = tipsByResult(sac);
    }catch(e){dicaTxt='';}
    const tipLines = doc.splitTextToSize(dicaTxt||'—', 515);
    doc.text(tipLines, margin, y); y+= tipLines.length*14 + 6;

    // Rodapé
    doc.setFontSize(10);
    doc.setTextColor(80);
    doc.text('Desenvolvido por Felipe Silva - www.hackcafe.com.br', margin, 812);

    const filename = 'relatorio-cafe-produtivo.pdf';
    doc.save(filename);
  }catch(err){
    console.error(err);
    alert('Erro ao exportar o PDF.');
  }
});

/* ===== Instalação PWA (A2HS) ===== */
let _deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  _deferredPrompt = e;
  const btn = document.querySelector('#btn-instalar');
  if (btn) btn.disabled = false;
});

document.querySelector('#btn-instalar').addEventListener('click', async ()=>{
  if (!_deferredPrompt) { alert('Se o botão estiver desabilitado, use "Adicionar à Tela Inicial" no navegador.'); return; }
  _deferredPrompt.prompt();
  const { outcome } = await _deferredPrompt.userChoice;
  _deferredPrompt = null;
});


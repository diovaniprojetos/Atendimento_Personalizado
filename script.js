'use strict';
const $=id=>document.getElementById(id);
const form=$('contactForm'), nome=$('nome'), turma=$('turma'), assunto=$('assunto'), detalhes=$('detalhes');
const phone=String(window.FORMADOR_CONFIG?.whatsapp||'').replace(/\D/g,'');
const configured=/^55[1-9]\d\d{8,9}$/.test(phone);
const WAYGROUND='Não consigo acessar o wayground';
const printNotice='Vou anexar um print do problema encontrado no Wayground à conversa pelo WhatsApp.';
const defaults={
 [WAYGROUND]:'Ex.: em qual etapa aparece o erro? Descreva o problema encontrado.',
 'Preciso de orientação sobre portfólio':'Ex.: qual atividade, evidência ou etapa do portfólio precisa de orientação?',
 'Sobre a metodologia a ser usada na prática':'Ex.: qual metodologia pretende utilizar e qual é sua dúvida?',
 'Sobre o conteúdo a ser usado na prática':'Ex.: qual componente curricular, conteúdo ou tema pretende trabalhar?',
 'Já entreguei meu portfólio':'Ex.: informe o encontro ou atividade a que se refere a entrega, se desejar.',
 'Quero agendar horário de mentoria':'Ex.: quais dias e horários você tem disponíveis?',
 'Preciso de remanejamento':'Ex.: para qual turma gostaria de mudar e por quê?',
 'Outro assunto':'Descreva brevemente o assunto.'
};
const clean=s=>s.trim().replace(/[\r\n]+/g,' ').replace(/[*_~`]/g,'');
function fields(){return [['Nome do cursista',clean(nome.value)],['Turma',turma.value],['Assunto',assunto.value],['Informações complementares',clean(detalhes.value)],['Print do problema',assunto.value===WAYGROUND?printNotice:'']].filter(([,v])=>v)}
function message(){return ['Olá, professor Diovani! Gostaria de solicitar orientação.',...fields().map(([k,v])=>`*${k}:* ${v}`)].join('\n\n')}
function update(){const n=[clean(nome.value),turma.value,assunto.value].filter(Boolean).length;const complete=n===3;$('progressText').textContent=`${n} de 3`;$('progressFill').style.width=`${n/3*100}%`;document.querySelector('.progress').setAttribute('aria-valuenow',n);$('sendBtn').disabled=!complete||!configured;$('copyBtn').disabled=!complete;$('charCount').textContent=`${detalhes.value.length}/600`;$('waygroundNotice').hidden=assunto.value!==WAYGROUND;detalhes.placeholder=defaults[assunto.value]||'Se desejar, descreva brevemente sua dúvida ou necessidade.';$('contactStatus').textContent=configured?'':'Contato do professor ainda não configurado. Você pode copiar a mensagem.';const p=$('messagePreview');p.replaceChildren();const intro=document.createElement('p');intro.textContent='Olá, professor Diovani! Gostaria de solicitar orientação.';p.append(intro);for(const [k,v] of fields()){const line=document.createElement('p'), label=document.createElement('strong');label.textContent=k+': ';line.append(label,document.createTextNode(v));p.append(line)}if(!n){const tip=document.createElement('p');tip.textContent='As informações aparecerão aqui conforme você preencher.';p.append(tip)}}
form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('reset',()=>setTimeout(()=>{$('preview').open=false;update()},0));
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity()||!clean(nome.value)||!configured)return;window.location.href=`https://wa.me/${phone}?text=${encodeURIComponent(message())}`});
$('copyBtn').addEventListener('click',async()=>{if(!form.reportValidity()||!clean(nome.value))return;try{if(!navigator.clipboard?.writeText)throw new Error();await navigator.clipboard.writeText(message());$('contactStatus').textContent='Mensagem copiada. Você pode colá-la no WhatsApp.'}catch{const t=document.createElement('textarea');t.value=message();t.setAttribute('readonly','');t.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();$('contactStatus').textContent=ok?'Mensagem copiada. Você pode colá-la no WhatsApp.':'Não foi possível copiar automaticamente. Abra a prévia e copie o texto.';$('preview').open=true}});
update();
